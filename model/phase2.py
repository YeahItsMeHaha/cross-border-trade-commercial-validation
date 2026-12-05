"""Apply public freight, catalog and tariff inputs to P6 and export P3 cash events."""
import csv
from dataclasses import asdict, replace

from trade import ROOT, TARGET_MARGIN, cases, evaluate, write_csv


def public_cases():
    with (ROOT / "data/phase2_benchmarks.csv").open(newline="", encoding="utf-8") as source:
        rates = {row["benchmark_id"]: (float(row["low"]), float(row["high"]))
                 for row in csv.DictReader(source)}
    base = {case.case_id: case for case in cases()}

    def import_case(source_case, estimate_id, label, freight, private_entry_estimate):
        value = source_case.customs_value_usd
        mpf = min(rates["MPF-MAX"][0], max(rates["MPF-MIN"][0], value * rates["MPF-RATE"][0]))
        hmf = value * rates["HMF"][0]
        return replace(
            source_case, case_id=estimate_id, label=label, freight_usd=freight,
            duty_rate=rates["HTS-MFN"][0] + rates["VN-301"][0],
            entry_fees_usd=private_entry_estimate + mpf + hmf,
        )

    return [
        replace(base["domestic"], case_id="us_catalog", label="US catalog · 10k",
                exw_usd_normalized=rates["ULINE-BULK"][0]),
        import_case(base["lcl"], "vn_lcl", "Vietnam LCL · 10k", rates["FLEX-LCL"][0], 235),
        import_case(base["fcl"], "vn_20gp", "Vietnam 20GP · 50k", rates["NAVO-20GP"][1], 385),
        import_case(base["fcl"], "vn_40hc", "Vietnam 40HC · 50k", rates["NAVO-40HC"][1], 385),
    ]


def cash_events(case, result):
    goods = result["goods_usd"]
    deposit = goods * case.deposit_pct
    to_departure = goods + case.origin_usd + case.freight_usd + case.insurance_usd
    departure = case.production_days
    arrival = departure + case.transit_and_clearance_days
    collection = arrival + case.sell_through_days + case.ar_days
    for day, category, amount in [
        (0, "Supplier deposit", -deposit),
        (departure, "Balance, origin, freight and insurance", -(to_departure - deposit)),
        (arrival, "Arrival, duties and fulfillment allocation",
         -(result["cash_envelope_usd"] - to_departure)),
        (collection, "Batch revenue received", result["total_revenue_usd"]),
    ]:
        yield {"case_id": case.case_id, "day": day, "event": category,
               "cash_flow_usd": amount, "annual_capital_rate": case.annual_capital_rate}


def freight_ceiling(case):
    no_freight = evaluate(replace(case, freight_usd=0))
    return max(0.0, (no_freight["total_revenue_usd"] * (1 - TARGET_MARGIN) - no_freight["tco_usd"])
               / (1 + case.annual_capital_rate * (
                   case.transit_and_clearance_days + case.sell_through_days + case.ar_days
               ) / 365))


def main():
    output = ROOT / "build"
    output.mkdir(exist_ok=True)
    inputs = public_cases()
    results = [{**evaluate(case), "freight_ceiling_15pct_usd": freight_ceiling(case)} for case in inputs]
    write_csv(output / "phase2_inputs.csv", [asdict(case) for case in inputs])
    write_csv(output / "phase2_results.csv", results)
    write_csv(output / "p3_cash_events.csv", [
        event for case, result in zip(inputs, results) for event in cash_events(case, result)
    ])
    for result in results:
        print(f"{result['label']}: contribution ${result['contribution_usd']:,.0f}, "
              f"margin {result['contribution_pct']:.1%}, cash ${result['cash_envelope_usd']:,.0f}")


if __name__ == "__main__":
    main()
