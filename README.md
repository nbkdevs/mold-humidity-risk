# Mold Risk & Humidity Calculator (`mold-humidity-risk`)

Open-source JavaScript and Python libraries + CLIs that compute indoor dew point (Magnus-Tetens formula), surface condensation margin, mold growth risk band (EPA/ASHRAE 60% RH guidance), and AHAM / Energy Star dehumidifier sizing.

Built for homeowners, property managers, and indoor-air-quality tools in humid coastal climates, published with [mold remediation Fort Lauderdale](https://ftlauderdalemoldremediation.com/).

## Try it in your browser

Open `web/index.html` in any browser. No install and no sign-up; everything runs locally. Enter indoor temperature, humidity, an optional cool-surface temperature and room size to see dew point, condensation margin, mold risk score and band, dehumidifier sizing and next steps. It uses the same calculation logic as the npm and PyPI packages (`web/calc.js`).

## What It Calculates

- **Dew Point & Absolute Humidity**: Alduchov-Eskridge Magnus approximation (`a = 17.625, b = 243.04 °C`).
- **Surface Condensation Margin**: Compares cool surfaces (AC vents, exterior walls, windows) against indoor dew point.
- **Mold Growth Risk Band**: 0–100 score (`Low`, `Moderate`, `Elevated`, `High`) grounded in EPA and ASHRAE indoor moisture thresholds (keep RH under 60%, ideally 30–50%).
- **Dehumidifier Sizing**: Recommended pints/day capacity and unit class based on floor area, dampness level, and ceiling height.

## Published Packages & Mirrors

- **npm**: `mold-humidity-risk` (`packages/npm/`)
- **PyPI**: `mold-humidity-risk` (`packages/pypi/`)
- **GitLab Mirror**: `gitlab.com/nbkdevs/mold-humidity-risk`
- **Product Hunt & Peerlist**: launch kits in `listings/`

## Related Tools for Homeowners

- [Mold Inspection Checker](https://github.com/nbkdevs/mold-inspection-checker) — room-by-room moisture & symptom checker (Firefox, Android, Hugging Face Space)
- [Emergency Mold Response Planner](https://github.com/nbkdevs/emergency-mold-planner) — urgency triage & 24–48 hour drying planner (Rust, Dart, VS Code)
- [Mold Remediation Cost Calculator](https://github.com/nbkdevs/mold-remediation-cost) — itemized cost range estimator (Ruby, PHP, Docker, Edge)
- [Mold Remediation Advisor](https://github.com/nbkdevs/mold-remediation-advisor) — AI skill & homeowner quote comparison rubric (ClawHub, Context7)

## Disclaimer

All calculations are general informational estimates based on EPA, ASHRAE, and Energy Star guidelines. They do not make health claims or insurance coverage promises and are not a substitute for a professional inspection.

## License

MIT
