"""
Generate regional pollution clusters from the Haskell brain's analysis output.
Reads output/results.json (written by the Haskell program) and writes
web/data/clusters.json (served by the live site).
"""

import json
from pathlib import Path

ROOT = Path(__file__).parent.parent
RESULTS_JSON = ROOT / "output" / "results.json"
CLUSTERS_JSON = ROOT / "web" / "data" / "clusters.json"

REGIONS = [
    {
        "name": "Northern India Pollution Corridor",
        "filter": lambda c: c["lat"] > 24,
        "limit": 12,
        "bands": [(1000, "CRITICAL"), (600, "VERY HIGH"), (0, "HIGH")],
    },
    {
        "name": "Western India Industrial Zone",
        "filter": lambda c: c["lon"] < 77 and c["lat"] <= 24,
        "limit": 10,
        "bands": [(500, "HIGH"), (200, "MEDIUM-HIGH"), (0, "MEDIUM")],
    },
    {
        "name": "Southern India Development Zone",
        "filter": lambda c: c["lat"] < 20 and c["lon"] >= 77,
        "limit": 10,
        "bands": [(300, "MEDIUM-HIGH"), (100, "MEDIUM"), (0, "LOW")],
    },
    {
        "name": "Central India Mining Belt",
        "filter": lambda c: 20 <= c["lat"] <= 24 and 77 <= c["lon"] <= 85,
        "limit": 8,
        "bands": [(600, "HIGH"), (300, "MEDIUM-HIGH"), (0, "MEDIUM")],
    },
    {
        "name": "Eastern India Industrial Hub",
        "filter": lambda c: 20 <= c["lat"] <= 24 and c["lon"] > 85,
        "limit": 10,
        "bands": [(800, "VERY HIGH"), (400, "HIGH"), (0, "MEDIUM-HIGH")],
    },
]


def severity_for(avg_exposure, bands):
    for threshold, label in bands:
        if avg_exposure > threshold:
            return label
    return bands[-1][1]


def build_cluster(region, cities):
    avg_lat = sum(c["lat"] for c in cities) / len(cities)
    avg_lon = sum(c["lon"] for c in cities) / len(cities)
    avg_exp = sum(c["exposure"] for c in cities) / len(cities)

    top_cities = [
        c["city"] for c in sorted(cities, key=lambda x: x["exposure"], reverse=True)[: region["limit"]]
    ]

    return {
        "name": region["name"],
        "severity": severity_for(avg_exp, region["bands"]),
        "cities": top_cities,
        "lat": round(avg_lat, 4),
        "lon": round(avg_lon, 4),
    }


def main():
    if not RESULTS_JSON.exists():
        raise FileNotFoundError(
            f"{RESULTS_JSON} not found. Run the Haskell analysis step first "
            "(see run_pipeline.py)."
        )

    data = json.loads(RESULTS_JSON.read_text(encoding="utf-8"))
    print(f"Loaded {len(data)} cities from analysis")

    clusters = []
    for region in REGIONS:
        matching = [c for c in data if region["filter"](c)]
        if matching:
            clusters.append(build_cluster(region, matching))

    CLUSTERS_JSON.parent.mkdir(parents=True, exist_ok=True)
    CLUSTERS_JSON.write_text(json.dumps(clusters, indent=2), encoding="utf-8")

    print(f"[OK] Generated {len(clusters)} regional pollution clusters")
    for cluster in clusters:
        print(f"- {cluster['name']}: {cluster['severity']} ({len(cluster['cities'])} cities)")


if __name__ == "__main__":
    main()
