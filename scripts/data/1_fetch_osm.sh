#!/usr/bin/env bash
# Download OpenStreetMap data for Malaysia (ODbL 1.0, (c) OpenStreetMap contributors).
#
#   ./1_fetch_osm.sh            use the Geofabrik country extract (~300 MB, recommended)
#   ./1_fetch_osm.sh planet     stream the OSM Foundation's AWS mirror of the planet
#                               file (~96 GB of traffic, nothing big kept on disk)
#
# Needs: osmium-tool (apt install osmium-tool) and curl.
set -euo pipefail
cd "$(dirname "$0")/../.."
RAW=data/raw; mkdir -p $RAW
cat > $RAW/extract.json <<J
{"directory":"$RAW","extracts":[
 {"output":"peninsula.osm.pbf","bbox":[99.55,1.15,104.75,6.95]},
 {"output":"borneo.osm.pbf","bbox":[109.45,0.80,119.40,7.50]}]}
J
if [ "${1:-geofabrik}" = planet ]; then
  python3 scripts/data/stream_planet.py |
    osmium extract -s simple -c $RAW/extract.json -F pbf --overwrite -
else
  curl -L --fail -o $RAW/malaysia.osm.pbf \
    https://download.geofabrik.de/asia/malaysia-singapore-brunei-latest.osm.pbf
  osmium extract -s simple -c $RAW/extract.json --overwrite $RAW/malaysia.osm.pbf
fi
# Keep only what the build needs, so the Python steps run in seconds.
for p in peninsula borneo; do
  osmium tags-filter --overwrite -o $RAW/$p-rail.osm.pbf $RAW/$p.osm.pbf nw/railway nw/abandoned:railway nw/disused:railway nw/razed:railway nw/dismantled:railway nw/construction:railway nw/proposed:railway nw/historic:railway nw/demolished:railway
  osmium tags-filter --overwrite -o $RAW/$p-base.osm.pbf $RAW/$p.osm.pbf n/place=city,town,suburb,village w/natural=coastline,water w/highway=motorway,trunk,primary w/waterway=river r/boundary=administrative
done
