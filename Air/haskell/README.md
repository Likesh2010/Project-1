# Haskell Analysis Engine — the "brain"

This is where the actual analysis happens. Python's role (see
[`../pipeline`](../pipeline)) is limited to fetching raw data from APIs and
handing it over as a CSV — everything from here on is Haskell:

- **Data quality assessment** (`Quality.hs`) — completeness scoring
- **Cleaning** (`DataCleaner.hs`) — handling missing/invalid values
- **Exposure modelling** (`PollutionModel.hs`) — combining PM2.5 with
  industrial/time factors into an exposure score
- **Statistics** (`Statistics.hs`) — mean, standard deviation
- **Clustering** (`Cluster.hs`) — grouping cities by exposure similarity
- **Anomaly detection** (`Anomaly.hs`) — flagging outlier readings
- **Scenario simulation** (`Simulation.hs`) — projecting exposure changes
- **Export** (`Export.hs`) — writing the final analysis to CSV/JSON

## Input / output

- **Reads:** `../data/merged_data.csv` (written by `pipeline/merge_data.py`)
- **Writes:** `../output/result.csv` and `../output/results.json`

`../output/results.json` is then picked up by `pipeline/run_pipeline.py`,
which copies it to `web/data/results.json` and enriches it further
(pollution-source breakdowns, regional clusters) before it's served by the
live site.

## Running it directly

```bash
cd haskell/src
runhaskell Main.hs
```

Requires [GHC](https://www.haskell.org/ghcup/). In normal use you don't run
this directly — `pipeline/run_pipeline.py` calls it as part of the full
pipeline.

Note: compiled binaries (`Main.exe`, `.o`, `.hi` files) are gitignored and
should never be committed — they're regenerated locally by GHC every run.
