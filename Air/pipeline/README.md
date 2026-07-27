# Data Pipeline

Python's job in this project is narrow and specific: **fetch raw data from
external APIs and hand it to Haskell as a CSV.** All of the actual analysis —
data quality scoring, exposure modelling, clustering, anomaly detection —
happens in [`../haskell`](../haskell), which is the "brain" of the system.

## Pipeline stages

```
fetch_cpcb.py  ──┐
                  ├─► merge_data.py ─► data/merged_data.csv
fetch_industry.py┘                            │
                                               ▼
                                    haskell/src/Main.hs (the brain)
                                               │
                                               ▼
                                    output/results.json
                                               │
                        ┌──────────────────────┼───────────────────────┐
                        ▼                      ▼                       ▼
              (copied to web/data/) generate_pollution_sources.py  generate_clusters.py
                        │                      │                       │
                        └──────────────────────┴───────────────────────┘
                                               ▼
                              web/data/results.json + clusters.json
                                   (served by the live site)
```

Run the whole thing end-to-end with:

```bash
cd pipeline
pip install -r requirements.txt
cp .env.example .env   # add your CPCB_API_KEY — get one free at data.gov.in
python run_pipeline.py
```

Requires [GHC](https://www.haskell.org/ghcup/) installed to run the Haskell
step (`runhaskell`).

## What each script does

| Script | Role |
|---|---|
| `fetch_cpcb.py` | Calls the CPCB air-quality API, returns city-level PM2.5 records |
| `fetch_industry.py` | Calls OpenStreetMap's Overpass API for industrial/power-plant locations (currently a standalone data source — not yet merged into the exposure model, see note below) |
| `merge_data.py` | Writes the CPCB fetch to `data/merged_data.csv`, the CSV the Haskell brain reads |
| `generate_pollution_sources.py` | After Haskell publishes results, adds a per-city pollution-source breakdown (industry/vehicles/etc.) |
| `generate_clusters.py` | Groups cities into regional pollution clusters based on Haskell's exposure output |
| `run_pipeline.py` | Orchestrates all of the above in order |
| `config.py` | Shared settings — API key (from environment, never hardcoded), geographic bounds, file paths |
| `utils.py` | Small shared helpers |

**Data collection scheduler:** for hourly historical data collection
(separate from the on-demand pipeline above), see
[DATA_COLLECTION.md](DATA_COLLECTION.md).

> **Note on industry data:** `fetch_industry.py` currently fetches real
> OpenStreetMap industrial-site data, but `merge_data.py` doesn't yet use it —
> `industrial_factor` is currently derived as `pm25 / 10` rather than from
> real industrial density. Wiring `fetch_industry.py`'s output into the
> merge step is a good next improvement if you want the exposure model to
> reflect actual nearby industry rather than this simplification.
