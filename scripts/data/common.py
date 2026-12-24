"""Shared paths and region boxes for the data pipeline."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw"
OUT = ROOT / "public" / "data"
RAW.mkdir(parents=True, exist_ok=True)
OUT.mkdir(parents=True, exist_ok=True)

# lon_min, lat_min, lon_max, lat_max
BBOX = {
    "peninsula": (99.55, 1.15, 104.75, 6.95),
    "borneo": (109.45, 0.80, 119.40, 7.50),
}
