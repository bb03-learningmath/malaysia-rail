#!/usr/bin/env bash
# Rebuild everything in public/data from the original sources. Takes 10 to 40 minutes, mostly downloads.
set -euo pipefail
cd "$(dirname "$0")"
pip install -r requirements.txt
./1_fetch_osm.sh "${1:-geofabrik}"
python3 0_fetch_gov.py || echo "data.gov.my not reachable: keeping the noted trip counts"
python3 2_fetch_population.py
python3 3_fetch_terrain.py
python3 4_build_network.py
python3 5_build_basemap.py
python3 6_build_services.py
# Buildings, level crossings, places near stations, streets, and the routes of the new lines. These run from the repository root.
ROOT="$(cd ../.. && pwd)"; WORK="$(mktemp -d)"
(cd "$ROOT" && python3 scripts/data/7_fetch_overture.py "$WORK" && python3 scripts/data/7_fetch_overture.py "$WORK" 2026-12-16.0 wide && python3 scripts/data/8_build_detail.py "$WORK" && python3 scripts/data/9_build_lines.py "$WORK")
