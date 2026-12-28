#!/usr/bin/env node
import { assessMoldRisk } from "../src/index.js";

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") return { help: true };
    if (a === "--poor-ventilation") {
      args.poorVentilation = true;
      continue;
    }
    if (a === "--json") {
      args.json = true;
      continue;
    }
    if (a.startsWith("--") && i + 1 < argv.length) {
      const key = a.slice(2);
      args[key] = Number(argv[++i]);
    }
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
if (args.help || args.temp === undefined || args.rh === undefined) {
  console.log(`Usage: mold-humidity-risk --temp <F> --rh <percent> [options]

Options:
  --temp <F>           Indoor air temperature in Fahrenheit (required)
  --rh <percent>       Indoor relative humidity 1-100 (required)
  --surface <F>        Coolest surface temperature in Fahrenheit (default: temp - 4)
  --area <sqft>        Room or zone area in sq ft (default: 500)
  --ceiling <ft>       Ceiling height in feet (default: 8)
  --poor-ventilation   Flag limited airflow or closed-up home
  --json               Output machine-readable JSON`);
  process.exit(args.help ? 0 : 1);
}

const result = assessMoldRisk({
  tempF: args.temp,
  relativeHumidity: args.rh,
  surfaceTempF: args.surface,
  areaSqFt: args.area ?? 500,
  ceilingHeightFt: args.ceiling ?? 8,
  poorVentilation: Boolean(args.poorVentilation),
});

if (args.json) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(`Mold Risk Assessment (Estimate)
-------------------------------
Air Temp / RH     : ${result.inputs.tempF}°F / ${result.inputs.relativeHumidity}%
Dew Point         : ${result.dewPointF}°F (${result.dewPointC}°C)
Absolute Humidity : ${result.absoluteHumidityGm3} g/m³
Surface Margin    : ${result.condensationMarginF}°F (${result.condensationRisk ? "Condensation Risk" : "Safe Margin"})
Risk Band         : ${result.riskBand} (score ${result.riskScore}/100)
Dehumidifier Size : ${result.dehumidifier.recommendedPintsPerDay} pints/day (${result.dehumidifier.unitClass})
Target Humidity   : ${result.dehumidifier.targetHumidityRange}

Recommendations:
${result.recommendations.map((r) => "  - " + r).join("\n")}

Note: ${result.disclaimer}`);
}
