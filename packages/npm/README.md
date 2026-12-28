# mold-humidity-risk

Indoor dew point, surface condensation margin, mold growth risk band, and dehumidifier sizing calculator for JavaScript and Node.js.

Built for homeowners, property managers, and HVAC/building tools working in humid climates, maintained alongside resources from [mold remediation Fort Lauderdale](https://ftlauderdalemoldremediation.com/).

## Install

```bash
npm install mold-humidity-risk
```

## CLI

```bash
npx mold-humidity-risk --temp 78 --rh 72 --surface 68 --area 1200 --poor-ventilation
```

## API

```js
import { assessMoldRisk, calculateDewPoint, sizeDehumidifier } from "mold-humidity-risk";

const report = assessMoldRisk({
  tempF: 78,
  relativeHumidity: 72,
  surfaceTempF: 68,
  areaSqFt: 1200,
  poorVentilation: true,
});

console.log(report.dewPointF, report.riskBand, report.dehumidifier.recommendedPintsPerDay);
```

## Formula Basis

- **Dew point**: Alduchov-Eskridge Magnus approximation (`a = 17.625`, `b = 243.04 °C`).
- **Mold risk thresholds**: EPA and ASHRAE indoor moisture guidance (keep indoor RH below 60%, ideally 30–50%).
- **Dehumidifier capacity**: AHAM / Energy Star room sizing table scaled by floor area and ceiling height.

## Links

- Source repository: [nbkdevs/mold-humidity-risk](https://github.com/nbkdevs/mold-humidity-risk)
- Companion room checker: [mold-inspection-checker](https://github.com/nbkdevs/mold-inspection-checker)

## Disclaimer

All outputs are general moisture estimates for informational use only and are not a substitute for a professional mold or HVAC inspection.

## License

MIT
