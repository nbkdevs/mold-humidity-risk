"""Core dew point, mold risk band, and dehumidifier sizing formulas."""

from __future__ import annotations

import math
from typing import Any

MAGNUS_A = 17.625
MAGNUS_B = 243.04

BASE_PER_500 = {
    "moderately_damp": 10,
    "very_damp": 14,
    "wet": 18,
    "extremely_wet": 22,
}


def f_to_c(temp_f: float) -> float:
    return (temp_f - 32.0) * 5.0 / 9.0


def c_to_f(temp_c: float) -> float:
    return temp_c * 9.0 / 5.0 + 32.0


def calculate_dew_point(temp_f: float, relative_humidity: float) -> dict[str, float]:
    """Calculate dew point (Alduchov-Eskridge Magnus formula) and absolute humidity."""
    if not (-40.0 <= temp_f <= 140.0):
        raise ValueError("temp_f must be between -40 and 140")
    if not (1.0 <= relative_humidity <= 100.0):
        raise ValueError("relative_humidity must be between 1 and 100")

    temp_c = f_to_c(temp_f)
    rh_frac = relative_humidity / 100.0
    alpha = math.log(rh_frac) + (MAGNUS_A * temp_c) / (MAGNUS_B + temp_c)
    dew_point_c = (MAGNUS_B * alpha) / (MAGNUS_A - alpha)
    dew_point_f = c_to_f(dew_point_c)

    es = 6.1094 * math.exp((MAGNUS_A * temp_c) / (MAGNUS_B + temp_c))
    ea = es * rh_frac
    abs_humidity = (216.7 * ea) / (temp_c + 273.15)

    return {
        "dew_point_f": round(dew_point_f, 1),
        "dew_point_c": round(dew_point_c, 1),
        "absolute_humidity_gm3": round(abs_humidity, 1),
    }


def size_dehumidifier(
    area_sqft: float,
    dampness: str = "very_damp",
    ceiling_height_ft: float = 8.0,
) -> dict[str, Any]:
    """Estimate dehumidifier capacity in pints/day (AHAM / Energy Star baseline)."""
    if area_sqft <= 0:
        raise ValueError("area_sqft must be positive")
    if not (6.0 <= ceiling_height_ft <= 30.0):
        raise ValueError("ceiling_height_ft must be between 6 and 30")
    if dampness not in BASE_PER_500:
        raise ValueError(f"dampness must be one of {sorted(BASE_PER_500)}")

    height_factor = ceiling_height_ft / 8.0
    raw_pints = (10.0 + (area_sqft / 500.0) * BASE_PER_500[dampness]) * height_factor
    recommended = max(20, int(math.ceil(raw_pints / 5.0) * 5))

    if recommended <= 25:
        unit_class = "22-25 pint portable unit"
    elif recommended <= 35:
        unit_class = "35 pint portable unit"
    elif recommended <= 50:
        unit_class = "50 pint portable unit"
    elif recommended <= 70:
        unit_class = "70 pint commercial or dual portable units"
    else:
        unit_class = "Whole-home ducted dehumidifier (70+ pint/day capacity)"

    return {
        "estimated": True,
        "area_sqft": area_sqft,
        "ceiling_height_ft": ceiling_height_ft,
        "dampness": dampness,
        "recommended_pints_per_day": recommended,
        "unit_class": unit_class,
        "target_humidity_range": "45% - 50% RH",
    }


def assess_mold_risk(
    temp_f: float,
    relative_humidity: float,
    surface_temp_f: float | None = None,
    area_sqft: float = 500.0,
    ceiling_height_ft: float = 8.0,
    poor_ventilation: bool = False,
) -> dict[str, Any]:
    """Assess indoor mold risk band, condensation margin, and dehumidifier size."""
    surf_f = temp_f - 4.0 if surface_temp_f is None else surface_temp_f
    dp = calculate_dew_point(temp_f, relative_humidity)
    margin_f = round(surf_f - dp["dew_point_f"], 1)
    condensation_risk = margin_f <= 3.0

    if relative_humidity < 50:
        score = round((relative_humidity / 50.0) * 20)
    elif relative_humidity < 60:
        score = 20 + round(((relative_humidity - 50.0) / 10.0) * 20)
    elif relative_humidity < 70:
        score = 40 + round(((relative_humidity - 60.0) / 10.0) * 25)
    elif relative_humidity < 80:
        score = 65 + round(((relative_humidity - 70.0) / 10.0) * 20)
    else:
        score = 85 + min(15, round(((relative_humidity - 80.0) / 20.0) * 15))

    if 68.0 <= temp_f <= 86.0 and relative_humidity >= 55.0:
        score += 6
    if margin_f <= 0.0:
        score += 14
    elif margin_f <= 3.0:
        score += 7
    if poor_ventilation:
        score += 6

    score = max(0, min(100, int(score)))
    if score < 30:
        risk_band = "Low"
    elif score < 55:
        risk_band = "Moderate"
    elif score < 75:
        risk_band = "Elevated"
    else:
        risk_band = "High"

    if relative_humidity >= 75 or margin_f <= 0:
        dampness = "extremely_wet"
    elif relative_humidity >= 65:
        dampness = "wet"
    elif relative_humidity >= 55:
        dampness = "very_damp"
    else:
        dampness = "moderately_damp"

    dehum = size_dehumidifier(area_sqft, dampness, ceiling_height_ft)

    recs: list[str] = []
    if relative_humidity >= 60:
        recs.append("Lower indoor relative humidity below 60% (ideally 45-50% per EPA guidance).")
    elif relative_humidity >= 50:
        recs.append("Monitor humidity with a hygrometer; aim to hold indoor RH between 30% and 50%.")
    else:
        recs.append("Indoor humidity is within the EPA recommended 30-50% range.")

    if margin_f <= 0:
        recs.append("Surface temperature is at or below dew point: active condensation is likely.")
    elif margin_f <= 3:
        recs.append("Surface temperature is within 3°F of dew point: insulate cold ducts and boost airflow.")

    if poor_ventilation:
        recs.append("Run exhaust fans vented outdoors and check AC condensate drain lines.")
    if risk_band in ("Elevated", "High"):
        recs.append("Inspect hidden moisture zones (AC closet, under sinks, behind drywall) and fix leaks promptly.")

    return {
        "estimated": True,
        "dew_point_f": dp["dew_point_f"],
        "dew_point_c": dp["dew_point_c"],
        "absolute_humidity_gm3": dp["absolute_humidity_gm3"],
        "condensation_margin_f": margin_f,
        "condensation_risk": condensation_risk,
        "risk_score": score,
        "risk_band": risk_band,
        "dehumidifier": dehum,
        "recommendations": recs,
        "disclaimer": (
            "General moisture guidance based on EPA, ASHRAE, and Energy Star sizing estimates. "
            "Not a substitute for a professional inspection."
        ),
    }
