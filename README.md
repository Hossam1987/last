# BESS Complete Report — Visual Dashboard v6.1

This update dedicates the landing page and BOD tab to the project-sector context, BOD limits, all key points, graphs and visuals.

## Added in v6.1

### Landing page / Dashboard
- Dedicated project-sector visual map:
  - Renewable energy site
  - Power transmission / OHL interface
  - BESS area
  - Water + hydrogen systems
  - Ammonia synthesis + export jetty
- Project overview panel explaining the off-grid green ammonia context.
- Conceptual Ras Shukeir project layout visual.
- Environmental stress panel for 50°C, humidity, solar radiation, wind, black-bulb temperature and pollution.
- BOD limit verification bars for:
  - Maximum SOC vs 225 MWh BOL
  - Maximum charge vs 56.25 MW PCS
  - Maximum discharge vs 56.25 MW PCS
  - Full-plateau hours vs annual hours
- Animated single-line boundary diagram.
- Power utilization gauges, SOH/RTE curves, monthly charge/discharge visuals, operating-state donut and scenario cards.

### BOD tab
- Dedicated BOD equation chain:
  - 225 MWh
  - × 0.25C
  - = 56.25 MW
  - ÷ 56.25 MW
  - = 4.0 h
- Dedicated BOD verification bars.
- C-rate compliance chart.
- Environmental stress panel.
- Operating-state donut.
- Full BOD table, environmental table, SOC verification table, formulas and conclusion panel.

## Vercel settings

Use exactly:

```text
Framework Preset: Vite
Install Command: npm install --no-package-lock --no-audit --no-fund --legacy-peer-deps
Build Command: npm run build
Output Directory: dist
```

## Important cleanup before upload

Delete old files from GitHub before uploading this version:

```text
package-lock.json
node_modules/
dist/
```

Do not keep any old package-lock file.
