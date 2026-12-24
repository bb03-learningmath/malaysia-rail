"""Offline background map, districts, places and population cells.
Outputs in public/data: land.json, admin.json, roads.json, water.json, urban.json, places.json, cells.json
and data/raw/districts.json for the network step."""
import json, math, re, sys, urllib.request
from collections import defaultdict
import numpy as np, osmium, pandas as pd
from rasterio import features
from rasterio.transform import from_origin
from shapely import STRtree, points, prepare
from shapely.geometry import LineString, Point, Polygon, box, mapping, shape
from shapely.ops import linemerge, polygonize, unary_union
from common import RAW, OUT, BBOX

def rnd(g, n=4):
    def r(c): return [round(c[0], n), round(c[1], n)] if isinstance(c[0], (int, float)) else [r(x) for x in c]
    m = mapping(g); return dict(type=m["type"], coordinates=r(m["coordinates"]))
def write(name, feats):
    json.dump(dict(type="FeatureCollection", features=[dict(type="Feature", properties=p, geometry=g) for g, p in feats]), open(OUT / name, "w"), ensure_ascii=False, separators=(",", ":"))
    print(name, len(feats), (OUT / name).stat().st_size // 1024, "KB")

def label(t):
    """Malay name first, then the local name if it is in Latin letters, then English."""
    nm = t.get("name")
    return t.get("name:ms") or (nm if nm and nm.isascii() else None) or t.get("name:en") or nm
class Rel(osmium.SimpleHandler):
    def __init__(self): super().__init__(); self.rels = []; self.need = set()
    def relation(self, r):
        t = r.tags
        if t.get("boundary") == "administrative" and t.get("admin_level") in ("4", "5", "6", "7"):
            m = [x.ref for x in r.members if x.type == "w" and x.role in ("outer", "")]
            self.rels.append((dict(t), m)); self.need.update(m)
ROAD = {"motorway": 1, "trunk": 2, "primary": 3}
class Geo(osmium.SimpleHandler):
    def __init__(self, need): super().__init__(); self.need = need; self.admin = {}; self.coast = []; self.roads = defaultdict(list); self.water = []; self.river = []; self.places = []
    def node(self, n):
        if n.tags.get("place") in ("city", "town", "suburb", "village"):
            t = n.tags; self.places.append((label(t), t["place"], n.location.lon, n.location.lat, t.get("population")))
    def way(self, w):
        t = w.tags; hw = t.get("highway")
        if not (w.id in self.need or t.get("natural") in ("coastline", "water") or hw in ROAD or t.get("waterway") == "river"): return
        p = [(n.lon, n.lat) for n in w.nodes if n.location.valid()]
        if len(p) < 2: return
        if w.id in self.need: self.admin[w.id] = LineString(p)
        if t.get("natural") == "coastline": self.coast.append(LineString(p))
        elif hw in ROAD: self.roads[ROAD[hw]].append(LineString(p))
        elif t.get("waterway") == "river" and t.get("name"): self.river.append(LineString(p))
        elif t.get("natural") == "water" and w.is_closed() and len(p) > 3:
            g = Polygon(p)
            if g.area > 1.2e-4: self.water.append(g.buffer(0))

def land(coast, bb):
    b = box(bb[0] + .05, bb[1] + .05, bb[2] - .05, bb[3] - .05)   # coast ways are cut short at the box edge
    m = unary_union([c.intersection(b) for c in coast]); polys = list(polygonize(unary_union([m, b.boundary])))
    # In OSM the land is on the left of a coastline: test a point just to the left of many segments.
    seg = np.array([(*p, *q) for c in coast for p, q in list(zip(c.coords, c.coords[1:]))[::6]])
    d = seg[:, 2:] - seg[:, :2]; ln = np.hypot(*d.T); seg, d, ln = seg[ln > 1e-7], d[ln > 1e-7], ln[ln > 1e-7]
    left = (seg[:, :2] + seg[:, 2:]) / 2 + np.c_[-d[:, 1], d[:, 0]] / ln[:, None] * 2e-5
    votes = np.bincount(STRtree(polys).query(points(left), predicate="within")[1], minlength=len(polys)) 
    right = (seg[:, :2] + seg[:, 2:]) / 2 - np.c_[-d[:, 1], d[:, 0]] / ln[:, None] * 2e-5
    votes = votes - np.bincount(STRtree(polys).query(points(right), predicate="within")[1], minlength=len(polys))
    return unary_union([p for p, v in zip(polys, votes) if v > 0])

NE1 = RAW / "ne_admin1.geojson"
if not NE1.exists(): urllib.request.urlretrieve("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson", NE1)
pop = pd.read_parquet(RAW / "population_district.parquet")
pop = pop[(pop.date == pop.date.max()) & (pop.sex == "both") & (pop.age == "overall") & (pop.ethnicity == "overall")]
norm = lambda s: re.sub(r"[^a-z]", "", re.sub(r"\b(daerah|district|bahagian|division|jajahan|kecil|wp|federal territory of|wilayah persekutuan|of)\b", "", s.lower().replace("w.p.", "wp")))
official = {(r.state, r.district): r.population * 1000 for r in pop.itertuples()}
L, A, R, W, U, P, CELLS, DIST = [], [], [], [], [], [], [], []
matched = set(); allnames = []
STATES = set(pop.state)
SN = {norm(s): s for s in STATES} | {"kualalumpur": "W.P. Kuala Lumpur", "putrajaya": "W.P. Putrajaya", "labuan": "W.P. Labuan", "penang": "Pulau Pinang", "malacca": "Melaka"}
for part, bb in BBOX.items():
    f = str(RAW / f"{part}-base.osm.pbf"); r = Rel(); r.apply_file(f); g = Geo(r.need); g.apply_file(f, locations=True, idx="sparse_mem_array")
    lnd = land(g.coast, bb); L += [(rnd(p.simplify(.0012)), {}) for p in getattr(lnd, "geoms", [lnd]) if p.area > 2e-5]
    coarse = lnd.simplify(.002).buffer(.003).simplify(.001)
    print(part, "land area", round(lnd.area, 2))
    polys = {}
    for t, m in r.rels:
        ls = [g.admin[i] for i in m if i in g.admin]
        if not ls: continue
        pg = unary_union(list(polygonize(unary_union(ls))))
        if not pg.is_empty: polys[t.get("name:en") or t.get("name"), t.get("name"), t["admin_level"]] = pg
    states = {}
    for (en, nm, lv), pg in polys.items():
        s = SN.get(norm(en or "")) or SN.get(norm(nm or ""))
        if lv == "4" and s: states[s] = pg
    for q in json.load(open(NE1))["features"]:      # states whose sea boundary leaves the box: use Natural Earth instead
        pr = q["properties"]
        if pr["adm0_a3"] != "MYS": continue
        s = SN.get(norm(pr["name"])); g1 = shape(q["geometry"])
        if s and s not in states and box(*bb).contains(g1.representative_point()): states[s] = g1.buffer(.01); print("Natural Earth outline used for", s)
    print("states", sorted(states))
    borders = [s.boundary for s in states.values()]
    if borders:
        b = unary_union([x.simplify(.001) for x in borders]).intersection(coarse); A.append((rnd(b), dict(level=4)))
    cand = [(en or nm, nm or en, int(lv), pg) for (en, nm, lv), pg in polys.items() if lv in ("5", "6", "7", "4")]
    dl = []; wide = {s: g1.simplify(.005).buffer(.03) for s, g1 in states.items()}; at = {id(c): c[3].representative_point() for c in cand}
    for (s, d), n in official.items():
        if s not in states: continue
        hits = [c for c in cand if norm(d) in (norm(c[0]), norm(c[1])) and wide[s].contains(at[id(c)])]
        if hits:
            c = min(hits, key=lambda c: abs(c[2] - 6)); matched.add((s, d)); dl.append((s, d, c[3]))
    A.append((rnd(unary_union([x[2].simplify(.001).boundary for x in dl]).intersection(coarse)), dict(level=6)))
    # population grid: scale each district so that it adds up to the DOSM total
    z = np.load(RAW / f"hrsl_{part}.npz"); grid = z["grid"].astype(float); w0, n0, c0 = float(z["west"]), float(z["north"]), float(z["cell"])
    tf = from_origin(w0, n0, c0, c0)
    sl = sorted(states); si = features.rasterize([(states[s], i + 1) for i, s in enumerate(sl)], grid.shape, transform=tf, dtype="int16")
    di = features.rasterize([(x[2], i + 1) for i, x in enumerate(dl)], grid.shape, transform=tf, dtype="int16") if dl else np.zeros(grid.shape, "int16")
    scale = np.zeros(grid.shape)
    for i, (s, d, _) in enumerate(dl):
        m = (di == i + 1) & (si == sl.index(s) + 1); t = grid[m].sum()
        if t > 0: scale[m] = official[s, d] / t
    for i, s in enumerate(sl):            # districts without a boundary share what is left of the state total
        m = (si == i + 1) & (scale == 0); t = grid[m].sum()
        rest = sum(v for k, v in official.items() if k[0] == s and k not in matched)
        if t > 0: scale[m] = rest / t if rest else 1.0
    pg = grid * scale; print(part, "scaled population", round(pg.sum()))
    np.savez_compressed(RAW / f"pop_{part}.npz", grid=pg.astype("f4"), west=w0, north=n0, cell=c0, di=di, si=si)
    DIST.append(dict(part=part, districts=[x[:2] for x in dl], states=sl))
    # towns: people within about 3 km, used only to rank labels
    k = round(.027 / c0)
    cs = np.pad(pg, ((1, 0), (1, 0))).cumsum(0).cumsum(1)
    for nm, kind, lon, lat, _ in g.places:
        i, j = int((n0 - lat) / c0), int((lon - w0) / c0)
        if not nm or not (0 <= i < grid.shape[0] and 0 <= j < grid.shape[1]) or not si[i, j]: continue
        a, b, c, d = max(0, i - k), min(grid.shape[0], i + k + 1), max(0, j - k), min(grid.shape[1], j + k + 1)
        P.append((nm, kind, round(lon, 4), round(lat, 4), int(cs[b, d] - cs[a, d] - cs[b, c] + cs[a, c])))
    dens = np.where(pg > 350, 1, 0).astype("uint8")
    for s, v in features.shapes(dens, transform=tf):
        if v == 1:
            q = shape(s)
            if q.area > 6 * c0 * c0: U.append((rnd(q.buffer(c0 * .6).buffer(-c0 * .6).simplify(c0 * .5), 4), {}))
    malaysia = unary_union(list(states.values())).simplify(.005).buffer(.03); prepare(malaysia)
    inside = lambda l: malaysia.intersects(Point(l.coords[0]))
    for cl, ls in g.roads.items():
        ls = [l for l in ls if inside(l)]
        m = linemerge(ls); m = [x.simplify(.0009 if cl < 3 else .0014) for x in getattr(m, "geoms", [m]) if x.length > (.01 if cl < 3 else .03)]
        for x in m: R.append((rnd(x), dict(c=cl)))
    m = linemerge([l for l in g.river if inside(l)])
    for x in getattr(m, "geoms", [m]):
        if x.length > .35: W.append((rnd(x.simplify(.002)), dict(k="river")))
    for x in g.water: W.append((rnd(x.simplify(.0008)), dict(k="lake")))
print("districts matched", len(matched), "of", len(official), "missing:", sorted(set(official) - matched))
# Neighbouring countries, so that hill shading never floats on open sea
have = unary_union([shape(x[0]) if isinstance(x[0], dict) else x[0] for x in L]).buffer(-.004); view = box(96, -2.5, 123, 11)
NE0 = RAW / "ne_countries.geojson"
for q in json.load(open(NE0))["features"]:
    if q["properties"].get("ADM0_A3") in ("IDN", "THA", "BRN", "PHL", "SGP", "KHM", "VNM"):
        x = shape(q["geometry"]).buffer(0).intersection(view).difference(have).simplify(.004)
        L += [(rnd(p), dict(n=1)) for p in getattr(x, "geoms", [x]) if p.geom_type == "Polygon" and p.area > .002]
write("land.json", L); write("admin.json", A); write("roads.json", R); write("water.json", W); write("urban.json", U)
keep = {"city": 0, "town": 0, "suburb": 25000, "village": 9000}
P = [p for p in P if p[4] >= keep[p[1]]]; CAPITAL = {"Kuala Lumpur", "Johor Bahru", "Alor Setar", "Kota Bharu", "Bandaraya Melaka", "Seremban", "Kuantan", "Ipoh", "Kangar", "George Town", "Kota Kinabalu", "Kuching", "Shah Alam", "Kuala Terengganu"}
P.sort(key=lambda p: (p[0] not in CAPITAL, dict(city=0, town=1, suburb=2, village=3)[p[1]], -p[4]))
write("places.json", [(dict(type="Point", coordinates=[p[2], p[3]]), dict(n=p[0], k=p[1], r=i)) for i, p in enumerate(P)])
json.dump(DIST, open(RAW / "districts.json", "w"), ensure_ascii=False)
