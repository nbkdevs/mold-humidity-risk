# mold-humidity-risk (Python)

Zero-dependency Python library and CLI to calculate indoor dew point, surface condensation margin, mold growth risk band, and dehumidifier sizing for humid climates.

Maintained alongside moisture guidance from [mold remediation Fort Lauderdale](https://ftlauderdalemoldremediation.com/).

## Install

```bash
pip install mold-humidity-risk
```

## Usage

```python
from mold_humidity_risk import assess_mold_risk

result = assess_mold_risk(temp_f=78, relative_humidity=72, surface_temp_f=68, area_sqft=1200)
print(result["dew_point_f"], result["risk_band"], result["dehumidifier"]["recommended_pints_per_day"])
```

```bash
mold-humidity-risk --temp 78 --rh 72 --surface 68 --area 1200 --poor-ventilation
```

## Links

- Source repository: [nbkdevs/mold-humidity-risk](https://github.com/nbkdevs/mold-humidity-risk)
- Emergency response planner: [emergency-mold-planner](https://github.com/nbkdevs/emergency-mold-planner)

## Disclaimer

Estimates are for general informational use based on EPA, ASHRAE, and Energy Star moisture guidelines and are not a substitute for a professional inspection.
