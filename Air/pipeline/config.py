# config.py

import os

# =========================
# API CONFIGURATION
# =========================
# CPCB API key must be provided via environment variable — never commit real
# keys to the repo. Copy .env.example to .env and fill in your own key, or
# set CPCB_API_KEY in your shell / hosting provider's environment settings.
# Get a free key at https://data.gov.in

CPCB_RESOURCE_ID = "3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69"  # Real-time air quality resource
CPCB_BASE_URL = "https://api.data.gov.in/resource"

API_KEY = os.getenv("CPCB_API_KEY")
if not API_KEY:
    raise RuntimeError(
        "CPCB_API_KEY environment variable is not set. "
        "Copy pipeline/.env.example to pipeline/.env, add your key, "
        "then run with `python -m dotenv run -- python fetch_cpcb.py` "
        "or export CPCB_API_KEY manually."
    )


# =========================
# GEOGRAPHIC BOUNDS
# =========================

MIN_LAT = 8.0   # Southernmost point of India
MAX_LAT = 37.0  # Northernmost point of India
MIN_LON = 68.0  # Westernmost point of India
MAX_LON = 97.0  # Easternmost point of India


# =========================
# DISTANCE THRESHOLD
# =========================

DIST_THRESHOLD = 0.5


# =========================
# FILE PATHS
# =========================

from pathlib import Path as _Path
_ROOT = _Path(__file__).parent.parent

CPCB_FILE = str(_ROOT / "data" / "cpcb_data.csv")
OUTPUT_FILE = str(_ROOT / "data" / "merged_data.csv")

# Web data paths
WEB_RESULTS_JSON = str(_ROOT / "web" / "data" / "results.json")
WEB_CLUSTERS_JSON = str(_ROOT / "web" / "data" / "clusters.json")