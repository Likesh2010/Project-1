from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
import json
import os
from pathlib import Path

app = Flask(__name__, static_folder="../web", static_url_path="")
CORS(app)  # allow the deployed frontend (Vercel) to call this API

DATA_DIR = Path(__file__).parent.parent / "web" / "data"


def _load_json(filename):
    path = DATA_DIR / filename
    if not path.exists():
        return None
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


@app.route("/api/health")
def health():
    return jsonify({"status": "ok", "message": "Backend is running"})


@app.route("/data")
def data():
    """Pollution data for every monitored city — the primary endpoint
    the frontend's dataLoader.js refreshes from in the background."""
    cities = _load_json("results.json")
    if cities is None:
        return jsonify({"error": "results.json not found on server"}), 500
    return jsonify(cities)


@app.route("/clusters")
def clusters():
    """Regional pollution cluster data."""
    cluster_data = _load_json("clusters.json")
    if cluster_data is None:
        return jsonify({"error": "clusters.json not found on server"}), 500
    return jsonify(cluster_data)


# Optional web fallback to serve the front-end from the same service
@app.route("/", defaults={"path": "index.html"})
@app.route("/<path:path>")
def serve(path):
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "web"))
    return send_from_directory(root, path)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 8000)), debug=True)
