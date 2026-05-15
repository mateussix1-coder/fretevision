import argparse
import json
import os
import sys
from decimal import Decimal
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
LEGACY = ROOT / "legacy" / "fretevision-current"
sys.path.insert(0, str(LEGACY))


def cents(value):
    if value is None:
        return None
    if not isinstance(value, Decimal):
        value = Decimal(str(value))
    return int((value * Decimal("100")).to_integral_value())


def map_status(status):
    return {
        "OK": "OK",
        "OK por arredondamento": "OK_ROUNDING",
        "Divergente": "DIVERGENT",
        "Faltante no A": "MISSING_IN_A",
        "Faltante no B": "MISSING_IN_B",
    }.get(status, "WARNING")


def clean(value):
    if isinstance(value, Decimal):
        return str(value)
    if isinstance(value, dict):
        return {key: clean(item) for key, item in value.items()}
    if isinstance(value, list):
        return [clean(item) for item in value]
    return value


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--audit-id", required=True)
    parser.add_argument("--tenant-id", required=True)
    parser.add_argument("--report-a", required=True)
    parser.add_argument("--report-b", required=True)
    parser.add_argument("--tolerance-cents", type=int, default=50)
    args = parser.parse_args()

    os.chdir(ROOT)
    from auditoria_engine import auditar

    tolerance = (Decimal(args.tolerance_cents) / Decimal("100")).quantize(Decimal("0.01"))
    result = auditar(args.report_a, args.report_b, tolerance)

    items = []
    for line in result["linhas"]:
        company_diff = cents(line.get("Dif Empresa"))
        driver_diff = cents(line.get("Dif Motorista"))
        status = map_status(line.get("Status"))
        note = None
        if status == "OK_ROUNDING":
            note = "Diferenca dentro da tolerancia configurada."
        items.append(
            {
                "cte": str(line.get("CTE")),
                "status": status,
                "companyAValueCents": cents(line.get("Empresa A")),
                "driverAValueCents": cents(line.get("Motorista A")),
                "companyBValueCents": cents(line.get("Empresa B")),
                "driverBValueCents": cents(line.get("Motorista B")),
                "companyDifferenceCents": company_diff,
                "driverDifferenceCents": driver_diff,
                "sourceA": {"page": line.get("Pagina A") or line.get("Página A")},
                "sourceB": {"page": line.get("Pagina B") or line.get("Página B"), "margin": line.get("Margem B")},
                "notes": note,
            }
        )

    summary = result["resumo"]
    payload = {
        "summary": {
            "totalItems": int(summary["total_analisado"]),
            "matchedItems": int(summary["cruzados"]),
            "okItems": int(summary["ok"]),
            "okRoundingItems": int(summary["ok_arredondamento"]),
            "divergentItems": int(summary["divergentes"]),
            "missingInAItems": int(summary["faltante_a"]),
            "missingInBItems": int(summary["faltante_b"]),
            "warningItems": 0,
            "errorItems": 0,
            "totalDifferenceCents": cents(summary["impacto_absoluto"]) or 0,
        },
        "items": items,
        "warnings": [],
        "metadata": {
            "engine": "legacy-python",
            "legacySummary": clean(summary),
            "debug": clean(result.get("debug", {})),
        },
    }
    print(json.dumps(payload, ensure_ascii=False))


if __name__ == "__main__":
    main()
