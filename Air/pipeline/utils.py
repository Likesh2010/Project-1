# utils.py

import math

# Simple Euclidean distance (sufficient for project)
def distance(lat1, lon1, lat2, lon2):
    return math.sqrt((lat1 - lat2)**2 + (lon1 - lon2)**2)


# Safe float conversion
def safe_float(x, default=0.0):
    try:
        return float(x)
    except:
        return default