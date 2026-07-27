import requests
import pandas as pd
import json
from config import API_KEY, CPCB_RESOURCE_ID, CPCB_BASE_URL

def fetch_cpcb_data():
    """
    Fetch real-time air quality data from CPCB API
    """
    print("🌍 Fetching real CPCB air quality data...")

    url = f"{CPCB_BASE_URL}/{CPCB_RESOURCE_ID}"

    params = {
        "api-key": API_KEY,
        "format": "json",
        "limit": 10000
    }

    try:
        response = requests.get(url, params=params, timeout=60)
        response.raise_for_status()
        data = response.json()

        records = []
        pm25_data = {}

        print(f"📊 Processing {len(data.get('records', []))} raw records...")

        for item in data.get("records", []):
            try:
                city = item.get("city", "").strip()
                pollutant = item.get("pollutant_id", "")

                if pollutant != "PM2.5" or not city:
                    continue

                pm25_str = item.get("avg_value", "0").strip()
                if not pm25_str or pm25_str.lower() == "na":
                    continue

                pm25 = float(pm25_str)
                if pm25 <= 0 or pm25 > 1000:
                    continue

                lat_str = item.get("latitude", "0").strip()
                lon_str = item.get("longitude", "0").strip()

                lat = float(lat_str) if lat_str else 0.0
                lon = float(lon_str) if lon_str else 0.0

                if lat == 0 or lon == 0:
                    continue

                state = item.get("state", "Unknown").replace("_", " ")

                if city not in pm25_data or pm25 > pm25_data[city]["pm25"]:
                    pm25_data[city] = {
                        "pm25": pm25,
                        "lat": lat,
                        "lon": lon,
                        "state": state
                    }

            except (ValueError, TypeError):
                continue

        # ✅ Convert to JSON-friendly list
        for city, d in pm25_data.items():
            exposure = d["pm25"] * 1.08

            records.append({
                "city": city,
                "lat": d["lat"],
                "lon": d["lon"],
                "exposure": round(exposure, 2),
                "pm25": round(d["pm25"], 1),
                "state": d["state"]
            })

        print(f"✅ Processed {len(records)} cities")

        # ✅ RETURN LIST (IMPORTANT FIX)
        return records

    except requests.exceptions.RequestException as e:
        print(f"❌ API Request failed: {e}")
        return []

    except json.JSONDecodeError as e:
        print(f"❌ JSON parsing failed: {e}")
        return []
