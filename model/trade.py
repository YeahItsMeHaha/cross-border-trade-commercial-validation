"""Reproduce the three commercial cases and one-way import sensitivities."""

import argparse
import csv
from dataclasses import dataclass, fields, replace
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TARGET_MARGIN = 0.15


@dataclass(frozen=True)
class Case:
    case_id: str
    label: str
    units: int
    exw_usd_normalized: float
    origin_usd: float
    freight_usd: float
    insurance_usd: float
    customs_value_usd: float
    duty_rate: float
    entry_fees_usd: float
    destination_usd: float
    qa_usd: float
    fulfillment_per_sale_usd: float
    defect_rate: float
    sell_through: float
    liquidation_per_remaining_usd: float
    sell_price_usd: float
    deposit_pct: float
    production_days: float
    transit_and_clearance_days: float
    sell_through_days: float
    ar_days: float
    annual_capital_rate: float


def cases(path=ROOT / "data/scenarios.csv"):
    with open(path, newline="", encoding="utf-8") as source:
        for row in csv.DictReader(source):
            yield Case(
                **{field.name: field.type(row[field.name]) for field in fields(Case)}
            )


def evaluate(case):
    for field in fields(Case):
        value = getattr(case, field.name)
        if field.type in (float, int) and (not math.isfinite(value) or value < 0):
            raise ValueError(f"{field.name} must be finite and nonnegative")
    if case.units < 1 or case.sell_price_usd <= 0:
        raise ValueError("Units and selling price must be positive")
    if not 0 <= case.defect_rate < 1 or not 0 < case.sell_through <= 1:
        raise ValueError("Defects must be below 100% and sell-through must be positive")
    if case.deposit_pct > 1:
        raise ValueError("Deposit cannot exceed 100%")

    goods = case.units * case.exw_usd_normalized
    duty = case.customs_value_usd * case.duty_rate
    landed = sum((goods, case.origin_usd, case.freight_usd, case.insurance_usd,
                  duty, case.entry_fees_usd, case.destination_usd, case.qa_usd))
    usable = case.units * (1 - case.defect_rate)
    sold = usable * case.sell_through
    liquidation = (usable - sold) * case.liquidation_per_remaining_usd
    revenue = sold * case.sell_price_usd + liquidation
    fulfillment = sold * case.fulfillment_per_sale_usd
    pre_arrival_dollar_days = (
        goods * case.deposit_pct * case.production_days
        + (goods + case.origin_usd + case.freight_usd + case.insurance_usd)
        * case.transit_and_clearance_days
    )
    collection_days = case.sell_through_days + case.ar_days
    financing = (pre_arrival_dollar_days + (landed + fulfillment) * collection_days
                 ) * case.annual_capital_rate / 365
    tco = landed + fulfillment + financing
    contribution = revenue - tco
    return {
        "case_id": case.case_id, "label": case.label,
        "ordered_units": case.units, "saleable_units": usable, "normal_sale_units": sold,
        "goods_usd": goods, "duty_usd": duty, "landed_usd": landed,
        "landed_per_saleable_usd": landed / usable, "total_revenue_usd": revenue,
        "fulfillment_usd": fulfillment, "financing_usd": financing,
        "tco_usd": tco, "contribution_usd": contribution,
        "contribution_pct": contribution / revenue, "cash_envelope_usd": landed + fulfillment,
        "break_even_price_usd": max(0, (tco - liquidation) / sold),
        "price_for_15pct_margin_usd": max(0, (tco / (1 - TARGET_MARGIN) - liquidation) / sold),
        "cash_cycle_days": case.production_days + case.transit_and_clearance_days + collection_days,
    }


def sensitivities(case):
    changes = {
        "Base": {},
        "Ocean freight +40%": {"freight_usd": case.freight_usd * 1.40},
        "Duty +15 percentage points": {"duty_rate": case.duty_rate + 0.15},
        "Sell-through −20 percentage points": {"sell_through": case.sell_through - 0.20},
        "Selling price −10%": {"sell_price_usd": case.sell_price_usd * 0.90},
        "Transit +14 days": {"transit_and_clearance_days": case.transit_and_clearance_days + 14},
        "Combined downside": {
            "freight_usd": case.freight_usd * 1.40,
            "sell_through": case.sell_through - 0.20,
            "sell_price_usd": min(case.sell_price_usd, 0.43),
        },
    }
    for stress, overrides in changes.items():
        yield {"stress": stress, **evaluate(replace(case, **overrides))}


def write_csv(path, rows):
    with path.open("w", newline="", encoding="utf-8") as output:
        writer = csv.DictWriter(output, fieldnames=rows[0].keys())
        writer.writeheader()
        writer.writerows(rows)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inputs", type=Path, default=ROOT / "data/scenarios.csv")
    parser.add_argument("--out", type=Path, default=ROOT / "build")
    args = parser.parse_args()
    inputs = list(cases(args.inputs))
    if len({case.case_id for case in inputs}) != len(inputs) or not inputs:
        parser.error("Use distinct case IDs and at least one case")
    results = [evaluate(case) for case in inputs]
    stress = [row for case in inputs if case.case_id in {"lcl", "fcl"} for row in sensitivities(case)]
    args.out.mkdir(parents=True, exist_ok=True)
    write_csv(args.out / "cases.csv", results)
    if stress:
        write_csv(args.out / "sensitivity.csv", stress)
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
