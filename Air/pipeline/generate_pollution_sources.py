#!/usr/bin/env python3
"""
Generate detailed pollution source data for cities
"""

import csv
import json
import random
from pathlib import Path

def generate_pollution_sources(pm25, state, city):
    """Generate realistic pollution source contributions based on PM2.5 level and location"""

    # Base pollution sources (percentages that should sum to 100)
    sources = {
        'industry': 0,
        'vehicles': 0,
        'construction': 0,
        'residential': 0,
        'agricultural': 0,
        'waste_burning': 0,
        'power_plants': 0
    }

    # Adjust based on PM2.5 level
    if pm25 > 150:  # Very Poor
        sources['industry'] = random.uniform(30, 45)
        sources['vehicles'] = random.uniform(20, 30)
        sources['power_plants'] = random.uniform(10, 20)
        sources['construction'] = random.uniform(5, 15)
        sources['residential'] = random.uniform(5, 10)
    elif pm25 > 100:  # Poor
        sources['industry'] = random.uniform(20, 35)
        sources['vehicles'] = random.uniform(25, 35)
        sources['construction'] = random.uniform(10, 20)
        sources['residential'] = random.uniform(10, 15)
        sources['power_plants'] = random.uniform(5, 10)
    elif pm25 > 50:  # Moderate
        sources['vehicles'] = random.uniform(30, 45)
        sources['industry'] = random.uniform(15, 30)
        sources['residential'] = random.uniform(10, 20)
        sources['construction'] = random.uniform(5, 15)
        sources['agricultural'] = random.uniform(5, 10)
    else:  # Good
        sources['vehicles'] = random.uniform(20, 35)
        sources['residential'] = random.uniform(20, 35)
        sources['agricultural'] = random.uniform(15, 25)
        sources['waste_burning'] = random.uniform(5, 15)
        sources['construction'] = random.uniform(5, 10)

    # State-specific adjustments
    state_industrial = {
        'Maharashtra': 1.3, 'Gujarat': 1.2, 'Tamil Nadu': 1.1, 'Karnataka': 1.1,
        'Uttar Pradesh': 0.9, 'West Bengal': 0.9, 'Rajasthan': 0.8, 'Punjab': 0.8,
        'Haryana': 0.9, 'Delhi': 1.0, 'Bihar': 0.7, 'Madhya Pradesh': 0.8,
        'Andhra Pradesh': 0.9, 'Telangana': 1.0, 'Kerala': 0.6, 'Odisha': 0.7,
        'Chhattisgarh': 1.1, 'Jharkhand': 1.0, 'Assam': 0.5, 'Chandigarh': 0.8
    }

    industrial_multiplier = state_industrial.get(state, 1.0)
    sources['industry'] *= industrial_multiplier

    # Ensure minimum values for all sources (no zeros)
    for key in sources:
        if sources[key] < 1:
            sources[key] = random.uniform(1, 5)

    # Normalize to ensure sum is 100%
    total = sum(sources.values())
    if total > 0:
        for key in sources:
            sources[key] = round((sources[key] / total) * 100, 1)

    return sources

def update_results_with_pollution_sources():
    """Update results.json with pollution source data"""

    results_file = Path(__file__).parent.parent / "web" / "data" / "results.json"

    if not results_file.exists():
        print("[ERROR] results.json not found")
        return False

    try:
        # Read existing data
        with open(results_file, 'r', encoding='utf-8') as f:
            cities = json.load(f)

        # Add pollution sources to each city
        for city in cities:
            sources = generate_pollution_sources(
                city['pm25'],
                city.get('state', 'Unknown'),
                city['city']
            )
            city['pollution_sources'] = sources

        # Write back to file
        with open(results_file, 'w', encoding='utf-8') as f:
            json.dump(cities, f, indent=2, ensure_ascii=False)

        print(f"[OK] Updated {len(cities)} cities with pollution source data")
        print("   Sample pollution sources:", cities[0]['pollution_sources'])
        return True

    except Exception as e:
        print(f"[ERROR] Update failed: {e}")
        return False

if __name__ == '__main__':
    update_results_with_pollution_sources()