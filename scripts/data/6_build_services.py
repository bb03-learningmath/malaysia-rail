"""Opening timetable, population cells near the railway, and station catchment figures.
Reads data/raw/network_raw.json and the population grids; writes network.json, services.json and cells.json.
If data/raw/ktmb_gtfs.zip exists , 0_fetch_gov.py writes gtfs_trips.json for comparison with the notes below."""
import json, math, heapq, datetime
from collections import defaultdict
import numpy as np
from common import RAW, OUT
net = json.load(open(RAW / "network_raw.json"))
nodes = {n["id"]: n for n in net["nodes"]}; stations = {s["id"]: s for s in net["stations"]}
adj = defaultdict(list)
for e in net["edges"]:
    if e["playable"] and e["status"] == "open": adj[e["a"]].append((e["b"], e)); adj[e["b"]].append((e["a"], e))
norm = lambda s: "".join(c for c in s.lower() if c.isalnum())
def find(name, reg):
    c = [s for s in stations.values() if s["region"] == reg and s["playable"] and norm(s["name"]) == norm(name) and s["status"] == "open"]
    if not c: c = [s for s in stations.values() if s["region"] == reg and s["playable"] and norm(name) in norm(s["name"]) and s["status"] == "open"]
    if not c: raise SystemExit(f"station not found: {name}. Known: " + ", ".join(sorted(s["name"] for s in stations.values() if s["region"] == reg and s["playable"])))
    return min(c, key=lambda s: len(s["name"]))
def path(a, b, el=False):
    d, p, q = {a: 0}, {}, [(0, a)]
    while q:
        c, u = heapq.heappop(q)
        if u == b: break
        if c > d[u]: continue
        for v, e in adj[u]:
            if el and not e["electrified"]: continue
            if c + e["km"] < d.get(v, 1e9): d[v] = c + e["km"]; p[v] = (u, e); heapq.heappush(q, (d[v], v))
    if b not in d: return None
    out = []; n = b
    while n != a: u, e = p[n]; out.append((n, e)); n = u
    return out[::-1]
def between(names, reg, el, fill=False):
    ids = [find(n, reg)["id"] for n in names]; out, used = [ids[0]], []
    for a, b in zip(ids, ids[1:]):
        r = path(stations[a]["node"], stations[b]["node"], el)
        if r is None: raise SystemExit(f"no route {stations[a]['name']} -> {stations[b]['name']} electric={el}")
        for n, e in r:
            if fill and not e["electrified"]:
                e["electrified"] = True; e["src"]["electrified"] = "estimated"; print(f"  wire assumed on {e['id']}, {e['km']} km, used by {names[0]} - {names[-1]}")
            used.append(e); s = nodes[n].get("station")
            if s and stations[s]["status"] == "open" and s not in out: out.append(s)
    return ids, out, used
S, E, I = "sourced", "estimated", "invented"
# id, region, name, stock, via, stopping?, trips each way, first, last, base fare, fare per km, status, labels(trips,fare,stops,status), note
hm = lambda s: int(s[:2]) * 60 + int(s[3:])
SERVICES = [
 ("kv1", "peninsula", "Klang Valley: Batu Caves - Pulau Sebang", "commuterEmu", ["Batu Caves", "KL Sentral", "Seremban", "Pulau Sebang/Tampin"], 1, 12, "05:20", "21:30", 1.0, .11, "running", (E, E, S, S), "Thinned out during track works; count estimated from reports of peak trains and a midday gap."),
 ("kv2", "peninsula", "Klang Valley: Batu Caves - Salak Selatan", "commuterEmu", ["Batu Caves", "KL Sentral", "Salak Selatan"], 1, 20, "06:00", "22:30", 1.0, .11, "running", (E, E, S, S), "Every 30 to 60 minutes."),
 ("kv3", "peninsula", "Klang Valley: Tanjung Malim - Pelabuhan Klang", "commuterEmu", ["Tanjung Malim", "KL Sentral", "Pelabuhan Klang"], 1, 30, "05:00", "22:45", 1.0, .11, "running", (E, E, S, S), "Every 30 minutes at peak times; off-peak estimated."),
 ("nk1", "peninsula", "North: Butterworth - Padang Besar", "commuterEmu", ["Butterworth", "Bukit Mertajam", "Padang Besar"], 1, 19, "05:20", "22:00", 1.0, .065, "running", (S, E, S, S), "Part of the 62 northern trains a day from 24 July 2026."),
 ("nk2", "peninsula", "North: Butterworth - Ipoh", "commuterEmu", ["Butterworth", "Bukit Mertajam", "Ipoh"], 1, 12, "05:10", "21:00", 1.0, .065, "running", (S, E, S, S), "Part of the 62 northern trains a day from 24 July 2026."),
 ("ex1", "peninsula", "Express: KL Sentral - JB Sentral", "expressEmu", ["KL Sentral", "Seremban", "Gemas", "Segamat", "Kluang", "Kulai", "JB Sentral"], 0, 4, "07:30", "19:30", 6.0, .19, "running", (S, E, E, S), "Eight trains a day in all during 2026."),
 ("ex2", "peninsula", "Express: KL Sentral - Padang Besar", "expressEmu", ["KL Sentral", "Tanjung Malim", "Ipoh", "Taiping", "Bukit Mertajam", "Sungai Petani", "Alor Setar", "Arau", "Padang Besar"], 0, 7, "06:30", "21:00", 5.0, .16, "running", (E, E, E, S), "44 express trains a day in all is sourced; the split between routes is estimated."),
 ("ex3", "peninsula", "Express: KL Sentral - Butterworth", "expressEmu", ["KL Sentral", "Tanjung Malim", "Ipoh", "Taiping", "Bukit Mertajam", "Butterworth"], 0, 6, "07:00", "21:30", 5.0, .16, "running", (E, E, E, S), "Split between routes estimated."),
 ("ex4", "peninsula", "Express: KL Sentral - Ipoh", "expressEmu", ["KL Sentral", "Tanjung Malim", "Kampar", "Batu Gajah", "Ipoh"], 0, 5, "06:00", "20:30", 5.0, .16, "running", (E, E, E, S), "Split between routes estimated."),
 ("sh1", "peninsula", "South: Paloh - JB Sentral", "shuttleDmu", ["Paloh", "Kempas Baru", "JB Sentral"], 1, 8, "05:10", "21:00", 1.0, .12, "running", (S, E, E, S), "16 trains a day in all from 1 January 2027."),
 ("sh2", "peninsula", "South: Kempas Baru - Pasir Gudang", "shuttleDmu", ["Kempas Baru", "Pasir Gudang"], 1, 2, "05:20", "18:40", 1.0, .24, "paused", (S, S, S, S), "Paused from 1 January 2027 after averaging no more than six passengers a day."),
 ("ec0", "peninsula", "East Coast night train: JB Sentral - Tumpat", "dieselLoco", ["JB Sentral", "Kluang", "Segamat", "Gemas", "Mentakab", "Jerantut", "Kuala Lipis", "Gua Musang", "Dabong", "Kuala Krai", "Pasir Mas", "Wakaf Bharu", "Tumpat"], 0, 1, "19:00", "19:00", 5.0, .07, "running", (S, E, E, S), ""),
 ("ec1", "peninsula", "East Coast: Gemas - Kuala Lipis", "shuttleDmu", ["Gemas", "Kuala Lipis"], 1, 2, "06:30", "15:30", 1.0, .055, "running", (E, E, E, S), "Published counts for 2026 disagree."),
 ("ec2", "peninsula", "East Coast: Kuala Lipis - Gua Musang", "shuttleDmu", ["Kuala Lipis", "Gua Musang"], 1, 1, "13:00", "13:00", 1.0, .055, "running", (E, E, E, S), "Published counts for 2026 disagree."),
 ("ec3", "peninsula", "East Coast: Kuala Lipis - Tumpat", "shuttleDmu", ["Kuala Lipis", "Tumpat"], 1, 1, "06:00", "06:00", 1.0, .055, "running", (E, E, E, S), "Published counts for 2026 disagree."),
 ("ec4", "peninsula", "East Coast: Gua Musang - Tumpat", "shuttleDmu", ["Gua Musang", "Tumpat"], 1, 2, "05:00", "14:30", 1.0, .055, "running", (E, E, E, S), "Published counts for 2026 disagree."),
 ("ec5", "peninsula", "East Coast: Dabong - Tumpat", "shuttleDmu", ["Dabong", "Tumpat"], 1, 1, "16:00", "16:00", 1.0, .055, "running", (E, E, E, S), "Published counts for 2026 disagree."),
 ("fr1", "peninsula", "Freight: Padang Besar - Pelabuhan Klang", "freightLoco", ["Padang Besar", "Pelabuhan Klang"], 0, 5, "04:30", "23:00", 0, 0, "running", (E, E, E, E), "Invented pattern on a real freight corridor."),
 ("fr2", "peninsula", "Freight: Ipoh - Pelabuhan Klang", "freightLoco", ["Ipoh", "Pelabuhan Klang"], 0, 3, "08:00", "22:00", 0, 0, "running", (E, E, E, E), "Invented pattern on a real freight corridor."),
 ("fr3", "peninsula", "Freight: Pasir Gudang - Tanjung Pelepas", "freightLoco", ["Pasir Gudang", "Tanjung Pelepas"], 0, 2, "09:30", "14:30", 0, 0, "running", (S, E, E, S), "A 2024 press report gives two trains a day."),
 ("fr4", "peninsula", "Freight: Pelabuhan Klang - Pasir Gudang", "freightLoco", ["Pelabuhan Klang", "Pasir Gudang"], 0, 2, "10:00", "22:30", 0, 0, "running", (E, E, E, E), "Invented pattern on a real freight corridor."),
 ("sb1", "sabah", "Tanjung Aru - Beaufort", "ruralRailcar", ["Tanjung Aru", "Beaufort"], 1, 2, "07:45", "13:40", 0.2, .05, "running", (E, S, E, S), "Two return trips a day from an undated guide; fare of 5 sen a km is sourced."),
 ("sb2", "sabah", "Beaufort - Tenom", "ruralRailcar", ["Beaufort", "Tenom"], 1, 2, "07:50", "13:30", 0.2, .05, "running", (E, S, E, S), "No current official timetable found."),
]
out, use, fares = [], set(), {}
# Electric trains really run on these routes, so short sections without a wire tag are taken as wired.
for v in SERVICES:
    if v[3] in ("commuterEmu", "expressEmu"): between(v[4], v[1], False, True)
for (i, reg, name, stock, via, stopping, n, a, b, fb, fk, status, lab, note) in SERVICES:
    ids, allst, used = between(via, reg, stock in ("commuterEmu", "expressEmu"))
    for e in used: use.add((e["id"], "f" if stock == "freightLoco" else "p"))
    stops = allst if stopping else ids
    cat = {"kv": "klang", "nk": "north", "ex": "express", "sh": "south", "ec": "eastcoast", "fr": "freight", "sb": "sabah"}[i[:2]]
    if i == "ec0": cat = "night"
    fid = "" if stock == "freightLoco" else f"{cat}-{fb}-{fk}"
    if fid: fares[fid] = dict(id=fid, region=reg, base=fb, perKm=fk, src=lab[1])
    out.append(dict(id=i, region=reg, category=cat, stock=stock, stops=stops, tripsPerDay=n, firstDep=hm(a), lastDep=hm(b), days=127, cars=None, fare=fid, status=status, hasNote=bool(note),
                    src=dict(trips=lab[0], stops=lab[2], status=lab[3], stock=E)))
    if i == "sh2":   # 40 to 45 minutes is published for this line, which means about 50 km/h
        for e in used:
            if e["tracks"] == 1 and not e["maxKmh"]: e["maxKmh"] = 50; e["src"]["maxKmh"] = "estimated"
    print(f"{i:4} {len(stops):3} stops {sum(e['km'] for e in used):7.1f} km  single {sum(e['km'] for e in used if e['tracks']==1):6.1f}  {name}")
for e in net["edges"]:
    if e["playable"] and e["status"] == "open": e["use"] = "passenger" if (e["id"], "p") in use else "freight" if (e["id"], "f") in use or (e["km"] > 1 and e["region"] == "peninsula") else "none"
# A long track that no service uses is freight, unless it only runs beside a passenger line: then it is a spare track of that line.
from shapely.geometry import LineString
from shapely.ops import unary_union
beside = unary_union([LineString(e["coords"]).buffer(.0012) for e in net["edges"] if e["use"] == "passenger" and e["playable"]])
for e in net["edges"]:
    if e["use"] == "freight" and (e["id"], "f") not in use and beside.contains(LineString(e["coords"])): e["use"] = "none"
# population near the railway
cells = []; DEC = 3
pts = np.array([c for e in net["edges"] if e["playable"] for c in e["coords"][::2]] + [(s["lon"], s["lat"]) for s in stations.values() if s["playable"]])
near = set()
for lon, lat in pts:
    for dx in range(-3, 4):
        for dy in range(-3, 4):
            if math.hypot(dx, dy) < 3.5: near.add((round(lon / .025) + dx, round(lat / .025) + dy))
grids = []
for part in ("peninsula", "borneo"):
    z = np.load(RAW / f"pop_{part}.npz"); g = z["grid"]; w, n, c = float(z["west"]), float(z["north"]), float(z["cell"]); grids.append((g, w, n, c, z["di"], z["si"], part))
    r, k = np.nonzero(g >= 4)
    for i, j in zip(r, k):
        lon, lat = w + (j + .5) * c, n - (i + .5) * c
        if (round(lon / .025), round(lat / .025)) in near: cells.append([round(lon, 4), round(lat, 4), round(float(g[i, j]))])
D = {d["part"]: d for d in json.load(open(RAW / "districts.json"))}
for s in stations.values():
    s["pop1"] = s["pop3"] = s["pop8"] = 0; s["state"] = s["district"] = None
    for g, w, n, c, di, si, part in grids:
        i, j = int((n - s["lat"]) / c), int((s["lon"] - w) / c)
        if not (0 <= i < g.shape[0] and 0 <= j < g.shape[1]): continue
        # A station on the coast can fall just outside the land outline: take the nearest land.
        land = [(math.hypot(y - i, x - j), y, x) for y in range(max(0, i - 4), min(g.shape[0], i + 5)) for x in range(max(0, j - 4), min(g.shape[1], j + 5)) if si[y, x]]
        if not land: continue
        _, y, x = min(land)
        s["state"] = D[part]["states"][si[y, x] - 1]; s["district"] = D[part]["districts"][di[y, x] - 1][1] if di[y, x] else None
        k = 18; a, b = max(0, i - k), max(0, j - k); q = g[a:i + k + 1, b:j + k + 1]
        yy, xx = np.mgrid[a:a + q.shape[0], b:b + q.shape[1]]
        d = np.hypot((xx + .5) * c + w - s["lon"], n - (yy + .5) * c - s["lat"]) * 111
        for r in (1, 3, 8): s[f"pop{r}"] = int(round(float(q[d <= r].sum()), -1))
# Track and stations across the strait in Singapore are outside the game.
def abroad(lon, lat):
    g, w, n, c, di, si, part = grids[0]; i, j = int((n - lat) / c), int((lon - w) / c)
    if 103.6 < lon < 103.8 and lat < 1.45: return True
    return lon > 103.6 and lat < 1.46 and not si[max(0, i - 2):i + 3, max(0, j - 2):j + 3].any()
gone = {e["id"] for e in net["edges"] if abroad(*e["coords"][0]) and abroad(*e["coords"][-1])}
print("outside Malaysia:", sorted(gone)); net["edges"] = [e for e in net["edges"] if e["id"] not in gone]
net["stations"] = [s for s in net["stations"] if not abroad(s["lon"], s["lat"])]
net["meta"]["osmDate"] = "2026-12-14"
net["meta"]["built"] = datetime.date.today().isoformat(); net["meta"].pop("lost", None)
dump = lambda o, f: ((OUT / f).write_text(json.dumps(o, ensure_ascii=False, separators=(",", ":"))), print(f, (OUT / f).stat().st_size // 1024, "KB"))
dump(net, "network.json"); dump(dict(services=out, fares=list(fares.values())), "services.json"); dump(cells, "cells.json"); print(len(cells), "cells,", sum(c[2] for c in cells), "people")
