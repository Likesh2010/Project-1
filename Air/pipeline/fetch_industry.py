# fetch_industry.py

import requests
import pandas as pd
from config import MIN_LAT, MAX_LAT, MIN_LON, MAX_LON

def fetch_osm_data():
    url = "http://overpass-api.de/api/interpreter"

    query = f"""
    [out:json];
    (
      node["industrial"]({MIN_LAT},{MIN_LON},{MAX_LAT},{MAX_LON});
      node["power"="plant"]({MIN_LAT},{MIN_LON},{MAX_LAT},{MAX_LON});
    );
    out;
    """

    print("Fetching industrial data from OpenStreetMap...")

    try:
        response = requests.post(url, data=query)
        data = response.json()
    except Exception as e:
        print("API failed:", e)
        return pd.DataFrame(columns=["lat", "lon", "type"])

    records = []

    for el in data.get("elements", []):
        records.append({
            "lat": el.get("lat"),
            "lon": el.get("lon"),
            "type": el.get("tags", {}).get("industrial", "plant")
        })

    df = pd.DataFrame(records)

    print(f"Fetched {len(df)} industrial records")
    return df


# Test run
if __name__ == "__main__":
    df = fetch_osm_data()
    print(df.head())