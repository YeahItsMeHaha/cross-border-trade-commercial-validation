"""Refresh the private commercial worklist and decision evidence from CSV records."""
import argparse
import csv
from datetime import date
import json
from pathlib import Path
import sqlite3

from trade import ROOT, write_csv

TABLES = ("buyers", "suppliers", "buyer_events", "quotes", "supplier_reviews")
DATE_FIELDS = {"checked_on", "event_date", "received_date", "expires_date", "review_date"}


def load(connection, table, path, as_of):
    columns = [row[1] for row in connection.execute(f"PRAGMA table_info({table})")]
    with path.open(newline="", encoding="utf-8-sig") as source:
        reader = csv.DictReader(source)
        if reader.fieldnames != columns:
            raise ValueError(f"{path}: expected headers {columns}")
        placeholders = ", ".join("?" for _ in columns)
        for row in reader:
            for column in DATE_FIELDS.intersection(columns):
                if row[column]:
                    value = date.fromisoformat(row[column])
                    if column != "expires_date" and value > as_of:
                        raise ValueError(f"{path}:{reader.line_num} has future {column}")
            try:
                connection.execute(
                    f"INSERT INTO {table} VALUES ({placeholders})",
                    [row[column] or None for column in columns],
                )
            except sqlite3.IntegrityError as error:
                raise ValueError(f"{path}:{reader.line_num} {error}") from error


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ledger", type=Path, default=ROOT / "ops")
    parser.add_argument("--as-of", type=date.fromisoformat, default=date.today())
    parser.add_argument("--out", type=Path, default=ROOT / "build")
    args = parser.parse_args()
    conn = sqlite3.connect(":memory:")
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    conn.executescript((ROOT / "model/pipeline.sql").read_text())
    with conn:
        conn.execute("PRAGMA defer_foreign_keys = ON")
        for table in TABLES:
            directory = ROOT / "data" if table in ("buyers", "suppliers") else args.ledger
            load(conn, table, directory / f"{table}.csv", args.as_of)
        invalid = conn.execute("""
            SELECT new.quote_id FROM quotes new JOIN quotes old
            ON old.quote_id=new.supersedes_quote_id
            WHERE new.quote_id=old.quote_id OR new.supplier_id<>old.supplier_id
               OR new.units IS NOT old.units
        """).fetchall()
        if invalid:
            raise ValueError("Quote revisions must refer to a different quote at the same supplier and tier")

    metrics = dict(conn.execute("""
        SELECT COUNT(*) AS buyer_research, COUNT(cohort_date) AS contacted,
               COALESCE(SUM(replied),0) AS replied, COUNT(interview_date) AS interviews,
               COUNT(concept_date) AS concept_reviews, COALESCE(SUM(sample_requested),0) AS samples_requested,
               COALESCE(SUM(written_interest),0) AS written_price_interest
        FROM buyer_progress
    """).fetchone())
    metrics["supplier_research"] = conn.execute("SELECT COUNT(*) FROM suppliers").fetchone()[0]
    metrics["suppliers_with_current_comparable_quote"] = conn.execute(
        "SELECT COUNT(DISTINCT supplier_id) FROM comparable_quotes WHERE expires_date>=?",
        (args.as_of.isoformat(),),
    ).fetchone()[0]
    metrics["shortlisted_suppliers"] = conn.execute(
        "SELECT COUNT(*) FROM scorecard WHERE decision='SHORTLIST'"
    ).fetchone()[0]
    args.out.mkdir(parents=True, exist_ok=True)
    for name in ("buyer_progress", "scorecard"):
        cursor = conn.execute(f"SELECT * FROM {name} ORDER BY 1")
        with (args.out / f"{name}.csv").open("w", newline="", encoding="utf-8") as output:
            writer = csv.writer(output)
            writer.writerow([column[0] for column in cursor.description])
            writer.writerows(cursor)
    write_csv(args.out / "evidence_metrics.csv", [{"as_of": str(args.as_of), **metrics}])
    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()
