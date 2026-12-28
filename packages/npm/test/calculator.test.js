import test from "node:test";
import assert from "node:assert/strict";
import { calculateDewPoint, sizeDehumidifier, assessMoldRisk } from "../src/index.js";

test("calculateDewPoint matches Magnus-Tetens reference values", () => {
  // At 75°F and 60% RH, dew point is ~60.1°F
  const dp = calculateDewPoint(75, 60);
  assert.ok(Math.abs(dp.dewPointF - 60.1) < 0.3, `expected ~60.1, got ${dp.dewPointF}`);
  assert.ok(dp.absoluteHumidityGm3 > 12 && dp.absoluteHumidityGm3 < 15);
});

test("calculateDewPoint validates input bounds", () => {
  assert.throws(() => calculateDewPoint(75, 0), RangeError);
  assert.throws(() => calculateDewPoint(200, 50), RangeError);
});

test("sizeDehumidifier scales with area and dampness", () => {
  const small = sizeDehumidifier({ areaSqFt: 500, dampness: "moderately_damp" });
  const large = sizeDehumidifier({ areaSqFt: 1800, dampness: "extremely_wet", ceilingHeightFt: 10 });
  assert.equal(small.recommendedPintsPerDay, 20);
  assert.ok(large.recommendedPintsPerDay >= 90);
  assert.equal(large.estimated, true);
});

test("assessMoldRisk classifies low vs high humid climate conditions", () => {
  const low = assessMoldRisk({ tempF: 72, relativeHumidity: 42, surfaceTempF: 70 });
  assert.equal(low.riskBand, "Low");
  assert.equal(low.condensationRisk, false);

  const high = assessMoldRisk({
    tempF: 78,
    relativeHumidity: 76,
    surfaceTempF: 68,
    areaSqFt: 1200,
    poorVentilation: true,
  });
  assert.equal(high.riskBand, "High");
  assert.equal(high.condensationRisk, true);
  assert.ok(high.recommendations.length >= 3);
});
