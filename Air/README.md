# 🌍 Air Pollution Monitoring System

A multi-language system for analyzing and visualizing air pollution data
across India: a Python pipeline that fetches live data, a Haskell engine
that runs the actual analysis, and an interactive web dashboard.

Live site: https://urben-pollution-micro-systems.vercel.app

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Made with Haskell](https://img.shields.io/badge/Made%20with-Haskell-blueviolet)](https://www.haskell.org/)

## Overview

- **255 cities** monitored across India, with PM2.5, exposure scoring, and
  per-city pollution-source breakdowns
- **5 regional pollution clusters** identified from the analysis
- Interactive map, search, filters, heatmap, and an analytics dashboard

## How it fits together

```
pipeline/  (Python)  →  fetches raw data, writes CSV
haskell/   (Haskell)  →  the brain: quality scoring, exposure modelling,
                          clustering, anomaly detection
web/       (HTML/JS)  →  the live dashboard, reads the published dataset
backend/   (Flask)    →  optional live API on Render, serves the same
                          published dataset for background refresh
```

See [pipeline/README.md](pipeline/README.md) for the full data flow diagram.

## Project structure

```
.
├── web/            # Deployed frontend (Vercel) — map, analytics, sources
│   ├── index.html
│   ├── analytics.html
│   ├── sources-details.html
│   ├── css/, js/
│   └── data/        # Published dataset — results.json, clusters.json
│
├── backend/        # Flask API (Render) — serves web/data/ live
│
├── pipeline/       # Python: fetch APIs → CSV → orchestrate Haskell → publish
│   ├── fetch_cpcb.py, fetch_industry.py, merge_data.py
│   ├── generate_pollution_sources.py, generate_clusters.py
│   ├── run_pipeline.py            # runs the whole pipeline end-to-end
│   └── data_collector.py, query_data.py, manage_data.py  # optional hourly archiver
│
├── haskell/        # The analysis engine (the "brain")
│   └── src/*.hs
│
├── data/, output/   # Pipeline working directories (gitignored, regenerated)
│
└── docs/
    └── DEPLOYMENT.md
```

## Running locally

**View the site as-is** (uses the dataset already published in `web/data/`):
```bash
python web/server.py
# visit http://localhost:8000
```

**Refresh the dataset** (fetch fresh data → Haskell analysis → publish):
```bash
cd pipeline
pip install -r requirements.txt
cp .env.example .env   # add your CPCB_API_KEY (free at data.gov.in)
python run_pipeline.py
```

Requires [GHC](https://www.haskell.org/ghcup/) for the Haskell step.

## Features

### Web interface
- Interactive India map (Leaflet.js) with color-coded PM2.5 markers
- Real heatmap layer, industrial cluster overlays, city search with
  keyboard navigation
- Analytics dashboard: most/least polluted cities, severity distribution
- Per-city pollution source breakdown (industry, vehicles, construction,
  residential, agricultural, waste burning, power plants)

### Backend analysis (Haskell)
- Data quality/completeness scoring
- Exposure modelling combining PM2.5, industrial factors, and time factors
- Statistical analysis, clustering, anomaly detection

## Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for how the frontend (Vercel),
backend (Render), and data pipeline are each deployed/refreshed.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Data sources

- [Central Pollution Control Board (CPCB)](https://cpcb.nic.in/) via
  [data.gov.in](https://data.gov.in)
- [OpenStreetMap](https://www.openstreetmap.org/) / Overpass API for
  industrial site locations

## License

MIT — see [LICENSE](LICENSE).
