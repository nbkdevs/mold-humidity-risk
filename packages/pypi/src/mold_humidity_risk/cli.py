"""Command-line interface for mold-humidity-risk."""

from __future__ import annotations

import argparse
import json

from .calculator import assess_mold_risk


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="mold-humidity-risk",
        description="Calculate indoor dew point, mold risk band, and dehumidifier sizing.",
    )
    parser.add_argument("--temp", type=float, required=True, help="Indoor temperature (°F)")
    parser.add_argument("--rh", type=float, required=True, help="Relative humidity (1-100%%)")
    parser.add_argument("--surface", type=float, default=None, help="Coolest surface temp (°F)")
    parser.add_argument("--area", type=float, default=500.0, help="Zone area in sq ft")
    parser.add_argument("--ceiling", type=float, default=8.0, help="Ceiling height in ft")
    parser.add_argument("--poor-ventilation", action="store_true", help="Flag limited airflow")
    parser.add_argument("--json", action="store_true", dest="as_json", help="Output JSON")
    args = parser.parse_args(argv)

    result = assess_mold_risk(
        temp_f=args.temp,
        relative_humidity=args.rh,
        surface_temp_f=args.surface,
        area_sqft=args.area,
        ceiling_height_ft=args.ceiling,
        poor_ventilation=args.poor_ventilation,
    )

    if args.as_json:
        print(json.dumps(result, indent=2))
    else:
        print(f"Mold Risk Band    : {result['risk_band']} ({result['risk_score']}/100)")
        print(f"Dew Point         : {result['dew_point_f']}°F ({result['dew_point_c']}°C)")
        print(f"Absolute Humidity : {result['absolute_humidity_gm3']} g/m³")
        print(f"Surface Margin    : {result['condensation_margin_f']}°F")
        print(
            f"Dehumidifier Size : {result['dehumidifier']['recommended_pints_per_day']} pints/day "
            f"({result['dehumidifier']['unit_class']})"
        )
        print("Recommendations:")
        for rec in result["recommendations"]:
            print(f"  - {rec}")
        print(f"Note: {result['disclaimer']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
