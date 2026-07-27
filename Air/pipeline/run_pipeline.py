#!/usr/bin/env python3
"""
End-to-end data pipeline orchestrator.

    1. Python fetches raw air-quality data from the CPCB API
       and writes it to data/cpcb_data.csv
    2. merge_data.py merges/prepares it into data/merged_data.csv
    3. The Haskell program (the "brain") reads that CSV, runs the actual
       analysis — quality scoring, exposure modelling, clustering,
       anomaly detection — and writes output/results.json
    4. Python enriches that output with pollution-source breakdowns and
       regional clusters, then publishes the final files to web/data/,
       which is what the live site and backend/app.py serve.

Run from the pipeline/ directory:
    python run_pipeline.py

Requires CPCB_API_KEY to be set (see .env.example) and GHC installed
(https://www.haskell.org/ghcup/) to run the Haskell analysis step.
"""

import json
import shutil
import subprocess
import sys
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path(__file__).parent))

from fetch_cpcb import fetch_cpcb_data
import merge_data
import generate_clusters
from generate_pollution_sources import update_results_with_pollution_sources

ROOT = Path(__file__).parent.parent
DATA_DIR = ROOT / "data"
OUTPUT_DIR = ROOT / "output"
WEB_DATA_DIR = ROOT / "web" / "data"
HASKELL_SRC_DIR = ROOT / "haskell" / "src"

CPCB_CSV = DATA_DIR / "cpcb_data.csv"
MERGED_CSV = DATA_DIR / "merged_data.csv"
HASKELL_RESULTS_JSON = OUTPUT_DIR / "results.json"


def step_1_fetch():
    print("\n[1/4] Fetching CPCB data via API...")
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    records = fetch_cpcb_data()
    if not records:
        raise RuntimeError("CPCB fetch returned no records — aborting pipeline.")

    pd.DataFrame(records).to_csv(CPCB_CSV, index=False)
    print(f"      -> wrote {len(records)} records to {CPCB_CSV.relative_to(ROOT)}")


def step_2_merge():
    print("\n[2/4] Merging into training CSV for the Haskell brain...")
    merge_data.main()
    if not MERGED_CSV.exists():
        raise RuntimeError(f"Expected {MERGED_CSV} to exist after merge step.")


def step_3_run_haskell():
    print("\n[3/4] Running Haskell analysis engine (the 'brain')...")
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    result = subprocess.run(
        ["runhaskell", "Main.hs"],
        cwd=HASKELL_SRC_DIR,
        capture_output=True,
        text=True,
    )
    print(result.stdout)
    if result.returncode != 0:
        print(result.stderr, file=sys.stderr)
        raise RuntimeError(
            "Haskell analysis failed. Make sure GHC is installed "
            "(https://www.haskell.org/ghcup/) and try again."
        )

    if not HASKELL_RESULTS_JSON.exists():
        raise RuntimeError(f"Expected {HASKELL_RESULTS_JSON} to exist after Haskell run.")


def step_4_publish():
    print("\n[4/4] Publishing final data for the website...")
    WEB_DATA_DIR.mkdir(parents=True, exist_ok=True)

    shutil.copy(HASKELL_RESULTS_JSON, WEB_DATA_DIR / "results.json")
    print(f"      -> copied Haskell output to {WEB_DATA_DIR / 'results.json'}")

    update_results_with_pollution_sources()
    generate_clusters.main()

    print("\nPipeline complete. web/data/results.json and web/data/clusters.json are up to date.")


def main():
    try:
        step_1_fetch()
        step_2_merge()
        step_3_run_haskell()
        step_4_publish()
    except Exception as e:
        print(f"\n[PIPELINE FAILED] {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
