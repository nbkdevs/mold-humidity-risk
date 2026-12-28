/**
 * Mold Risk & Humidity Calculator
 *
 * Computes indoor dew point (Magnus-Tetens / Alduchov-Eskridge formula),
 * absolute humidity, surface condensation margin, mold growth risk band
 * (EPA / ASHRAE 60% RH guidance), and Energy Star / AHAM dehumidifier sizing.
 *
 * Estimates are for general informational guidance only and are not a
 * substitute for a professional inspection.
 */

const MAGNUS_A = 17.625;
const MAGNUS_B = 243.04;

function fToC(tempF) {
  return ((tempF - 32) * 5) / 9;
}

function cToF(tempC) {
  return (tempC * 9) / 5 + 32;
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

/**
 * Calculate dew point using the Alduchov-Eskridge Magnus approximation.
 * @param {number} tempF - Indoor air temperature in Fahrenheit
 * @param {number} relativeHumidity - Relative humidity percentage (1..100)
 * @returns {{ dewPointF: number, dewPointC: number, absoluteHumidityGm3: number }}
 */
function calculateDewPoint(tempF, relativeHumidity) {
  if (!Number.isFinite(tempF) || tempF < -40 || tempF > 140) {
    throw new RangeError("tempF must be a finite number between -40 and 140");
  }
  if (!Number.isFinite(relativeHumidity) || relativeHumidity < 1 || relativeHumidity > 100) {
    throw new RangeError("relativeHumidity must be between 1 and 100");
  }

  const tempC = fToC(tempF);
  const rhFrac = relativeHumidity / 100;
  const alpha = Math.log(rhFrac) + (MAGNUS_A * tempC) / (MAGNUS_B + tempC);
  const dewPointC = (MAGNUS_B * alpha) / (MAGNUS_A - alpha);
  const dewPointF = cToF(dewPointC);

  // Saturation vapor pressure (hPa) and absolute humidity (g/m^3)
  const es = 6.1094 * Math.exp((MAGNUS_A * tempC) / (MAGNUS_B + tempC));
  const ea = es * rhFrac;
  const absoluteHumidityGm3 = (216.7 * ea) / (tempC + 273.15);

  return {
    dewPointF: round1(dewPointF),
    dewPointC: round1(dewPointC),
    absoluteHumidityGm3: round1(absoluteHumidityGm3),
  };
}

/**
 * Energy Star / AHAM dehumidifier capacity sizing (pints/day at 65°F, 60% RH standard).
 * @param {object} opts
 * @param {number} opts.areaSqFt - Room or zone floor area in square feet
 * @param {"moderately_damp"|"very_damp"|"wet"|"extremely_wet"} [opts.dampness="very_damp"]
 * @param {number} [opts.ceilingHeightFt=8]
 */
function sizeDehumidifier({ areaSqFt, dampness = "very_damp", ceilingHeightFt = 8 }) {
  if (!Number.isFinite(areaSqFt) || areaSqFt <= 0) {
    throw new RangeError("areaSqFt must be a positive number");
  }
  if (!Number.isFinite(ceilingHeightFt) || ceilingHeightFt < 6 || ceilingHeightFt > 30) {
    throw new RangeError("ceilingHeightFt must be between 6 and 30");
  }

  // Baseline pints/day per 500 sq ft tiers (AHAM / Energy Star 2019+ standard)
  const basePer500 = {
    moderately_damp: 10,
    very_damp: 14,
    wet: 18,
    extremely_wet: 22,
  };

  if (!(dampness in basePer500)) {
    throw new RangeError("dampness must be moderately_damp, very_damp, wet, or extremely_wet");
  }

  const baseRate = basePer500[dampness];
  // Base 10 pints + proportional scaling by area, adjusted for ceiling height
  const heightFactor = ceilingHeightFt / 8;
  const rawPints = (10 + (areaSqFt / 500) * baseRate) * heightFactor;
  const recommendedPintsPerDay = Math.max(20, Math.ceil(rawPints / 5) * 5);

  let unitClass;
  if (recommendedPintsPerDay <= 25) unitClass = "22-25 pint portable unit";
  else if (recommendedPintsPerDay <= 35) unitClass = "35 pint portable unit";
  else if (recommendedPintsPerDay <= 50) unitClass = "50 pint portable unit";
  else if (recommendedPintsPerDay <= 70) unitClass = "70 pint commercial or dual portable units";
  else unitClass = "Whole-home ducted dehumidifier (70+ pint/day capacity)";

  return {
    estimated: true,
    areaSqFt,
    ceilingHeightFt,
    dampness,
    recommendedPintsPerDay,
    unitClass,
    targetHumidityRange: "45% - 50% RH",
  };
}

/**
 * Assess indoor mold growth risk from temperature, relative humidity, surface temperature,
 * and optional room sizing for dehumidifier recommendation.
 * @param {object} input
 * @param {number} input.tempF - Indoor air temperature (°F)
 * @param {number} input.relativeHumidity - Indoor relative humidity (%)
 * @param {number} [input.surfaceTempF] - Coolest surface temp (°F), e.g., AC register, exterior wall
 * @param {number} [input.areaSqFt=500] - Zone area for dehumidifier sizing
 * @param {number} [input.ceilingHeightFt=8]
 * @param {boolean} [input.poorVentilation=false]
 */
function assessMoldRisk(input) {
  const {
    tempF,
    relativeHumidity,
    surfaceTempF = tempF - 4,
    areaSqFt = 500,
    ceilingHeightFt = 8,
    poorVentilation = false,
  } = input;

  const dp = calculateDewPoint(tempF, relativeHumidity);
  const condensationMarginF = round1(surfaceTempF - dp.dewPointF);
  const condensationRisk = condensationMarginF <= 3;

  // Score 0-100 grounded in EPA (keep RH < 60%, ideally 30-50%) and ASHRAE moisture guidelines
  let score = 0;
  if (relativeHumidity < 50) {
    score = Math.round((relativeHumidity / 50) * 20);
  } else if (relativeHumidity < 60) {
    score = 20 + Math.round(((relativeHumidity - 50) / 10) * 20);
  } else if (relativeHumidity < 70) {
    score = 40 + Math.round(((relativeHumidity - 60) / 10) * 25);
  } else if (relativeHumidity < 80) {
    score = 65 + Math.round(((relativeHumidity - 70) / 10) * 20);
  } else {
    score = 85 + Math.min(15, Math.round(((relativeHumidity - 80) / 20) * 15));
  }

  // Optimal mold growth temperature band (60°F - 90°F)
  if (tempF >= 68 && tempF <= 86 && relativeHumidity >= 55) {
    score += 6;
  }
  if (condensationMarginF <= 0) {
    score += 14;
  } else if (condensationMarginF <= 3) {
    score += 7;
  }
  if (poorVentilation) {
    score += 6;
  }

  score = Math.max(0, Math.min(100, score));

  let riskBand;
  if (score < 30) riskBand = "Low";
  else if (score < 55) riskBand = "Moderate";
  else if (score < 75) riskBand = "Elevated";
  else riskBand = "High";

  // Infer dampness tier from RH for dehumidifier sizing
  let dampness = "moderately_damp";
  if (relativeHumidity >= 75 || condensationMarginF <= 0) dampness = "extremely_wet";
  else if (relativeHumidity >= 65) dampness = "wet";
  else if (relativeHumidity >= 55) dampness = "very_damp";

  const dehumidifier = sizeDehumidifier({ areaSqFt, dampness, ceilingHeightFt });

  const recommendations = [];
  if (relativeHumidity >= 60) {
    recommendations.push("Lower indoor relative humidity below 60% (ideally 45-50% per EPA guidance).");
  } else if (relativeHumidity >= 50) {
    recommendations.push("Monitor humidity with a hygrometer; aim to hold indoor RH between 30% and 50%.");
  } else {
    recommendations.push("Indoor humidity is within the EPA recommended 30-50% range.");
  }

  if (condensationMarginF <= 0) {
    recommendations.push("Surface temperature is at or below dew point: active condensation is likely on cool walls, ducts, or glass.");
  } else if (condensationMarginF <= 3) {
    recommendations.push("Surface temperature is within 3°F of dew point: insulate cold ducts/pipes and improve air circulation.");
  }

  if (poorVentilation) {
    recommendations.push("Run bathroom and kitchen exhaust fans vented outdoors, and check AC condensate drain lines.");
  }

  if (riskBand === "Elevated" || riskBand === "High") {
    recommendations.push("Inspect hidden moisture zones (AC closet, under sinks, behind drywall) and address leaks promptly.");
  }

  return {
    estimated: true,
    inputs: { tempF, relativeHumidity, surfaceTempF, areaSqFt, ceilingHeightFt, poorVentilation },
    dewPointF: dp.dewPointF,
    dewPointC: dp.dewPointC,
    absoluteHumidityGm3: dp.absoluteHumidityGm3,
    condensationMarginF,
    condensationRisk,
    riskScore: score,
    riskBand,
    dehumidifier,
    recommendations,
    disclaimer:
      "General moisture guidance based on EPA, ASHRAE, and Energy Star sizing estimates. Not a substitute for a professional inspection.",
  };
}

globalThis.ToolA = { MAGNUS_A, MAGNUS_B, fToC, cToF, calculateDewPoint, sizeDehumidifier, assessMoldRisk };
