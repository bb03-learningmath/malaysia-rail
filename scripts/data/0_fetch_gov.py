"""KTMB timetable (GTFS) and ridership from data.gov.my (CC BY 4.0). Optional: the build runs without them.
Run where api.data.gov.my and storage.data.gov.my can be reached, then run steps 6 again.
Writes data/raw/gtfs_trips.json (weekday trips by route) and data/raw/ridership_ktmb_monthly.parquet."""
import collections, csv, io, json, urllib.request, zipfile
from common import RAW
z = zipfile.ZipFile(io.BytesIO(urllib.request.urlopen("https://api.data.gov.my/gtfs-static/ktmb").read()))
(RAW / "ktmb_gtfs.zip").write_bytes(z.fp.getvalue())
rd = lambda n: list(csv.DictReader(io.TextIOWrapper(z.open(n), "utf-8-sig")))
day = {r["service_id"] for r in rd("calendar.txt") if r["wednesday"] == "1"}
names = {r["route_id"]: r.get("route_long_name") or r.get("route_short_name") for r in rd("routes.txt")}
c = collections.Counter(names[t["route_id"]] for t in rd("trips.txt") if t["service_id"] in day)
json.dump(c, open(RAW / "gtfs_trips.json", "w"), indent=1, ensure_ascii=False); print(c)
urllib.request.urlretrieve("https://storage.data.gov.my/transportation/ktmb/ridership_ktmb_monthly.parquet", RAW / "ridership_ktmb_monthly.parquet")
