"""Turn raw OpenStreetMap tracks into one clean, connected centreline graph per region.

Method
 1. Read every railway way, including disused, abandoned, construction and proposed ones.
 2. Per group (system and status), repeatedly take the longest shortest-path through the raw tracks,
    call it a centreline, and drop the parallel tracks beside it. Leftovers become branches.
 3. Join branch ends to the line they leave: these are the junctions.
 4. Walk each centreline and count parallel running tracks, wires, gauge and speed limits from the raw tags.
    Split where single/double or wired/unwired changes, and at passing loops.
 5. Attach stations and split again.
Output: public/data/network.json. Every attribute carries a label: sourced, estimated or invented.
"""
import json, math, re, statistics, sys, heapq
from collections import defaultdict, Counter
import osmium, urllib.request
from shapely import STRtree, prepare
from shapely.geometry import LineString, Point, shape
from shapely.ops import nearest_points, substring, unary_union
from common import RAW, OUT

KX, KY = 111320 * math.cos(math.radians(3.8)), 110574
xy = lambda lon, lat: (lon * KX, lat * KY)
ll = lambda x, y: (round(x / KX, 6), round(y / KY, 6))
NE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson"
f = RAW / "ne_countries.geojson"
if not f.exists(): urllib.request.urlretrieve(NE, f)
C = {x["properties"]["ADM0_A3"]: shape(x["geometry"]) for x in json.load(open(f))["features"] if x["properties"]["ADM0_A3"] in ("MYS", "SGP", "THA", "IDN", "BRN")}
# Generous at the coast (stations on reclaimed land), strict at land borders. Padang Besar sits on the border itself.
MY = C["MYS"].buffer(.05).difference(unary_union([C[k] for k in ("SGP", "THA", "IDN", "BRN")]).buffer(.002)).union(Point(100.323, 6.66).buffer(.006))
prepare(MY)

TYPES = {"rail", "narrow_gauge", "light_rail", "subway", "monorail", "tram"}
DEAD = {"abandoned": "abandoned", "razed": "abandoned", "dismantled": "abandoned", "historic": "abandoned", "demolished": "abandoned",
        "disused": "disused", "construction": "construction", "proposed": "proposed"}

def rail_status(t):
    """-> (type, status) or None"""
    r = t.get("railway")
    if r in TYPES: return r, "open"
    if r in DEAD: return t.get(f"{r}:railway", t.get(r, "rail")) , DEAD[r]
    for k, v in DEAD.items():
        x = t.get(f"{k}:railway")
        if x in TYPES or x == "yes": return ("rail" if x == "yes" else x), v
    return None

class Reader(osmium.SimpleHandler):
    def __init__(self): super().__init__(); self.ways, self.st = [], []
    def add_station(self, o, lon, lat):
        t = dict(o.tags); kind = t.get("railway"); status = "open"
        if kind == "stop" and "Sabah State Railway" in t.get("operator", ""): kind = "station"    # some Sabah stations are only mapped as a stop
        elif kind not in ("station", "halt"):
            for k, v in DEAD.items():
                if t.get(f"{k}:railway") in ("station", "halt"): kind, status = t[f"{k}:railway"], v; break
            else: return
        elif t.get("disused") == "yes": status = "disused"
        elif t.get("abandoned") == "yes": status = "abandoned"
        name = t.get("name:ms") or t.get("name") or t.get("name:en")
        if status != "open" and (t.get("amenity") or t.get("shop") or t.get("office")): name = t.get("old_name")   # old stations reused as shops
        if name: self.st.append(dict(osm=f"{o.id}", name=name, local=t.get("name"), kind=kind, status=status, lon=lon, lat=lat, t=t))
    def node(self, n):
        if n.tags: self.add_station(n, n.location.lon, n.location.lat)
    def way(self, w):
        t = dict(w.tags); pts = [(n.ref, n.lon, n.lat) for n in w.nodes if n.location.valid()]
        if len(pts) < 2: return
        self.add_station(w, sum(p[1] for p in pts) / len(pts), sum(p[2] for p in pts) / len(pts))
        rs = rail_status(t)
        if rs and MY.intersects(LineString([p[1:] for p in pts])): self.ways.append(dict(id=w.id, type=rs[0], status=rs[1], t=t, pts=pts))

def sys_of(w):
    g = w["t"].get("gauge", "")
    n = (w["t"].get("name", "") + w["t"].get("operator", "") + w["t"].get("network", "")).lower()
    if w["type"] in ("light_rail", "subway", "monorail", "tram"): return "metro"
    if "1435" in g or "erl" in n.split() or "ekspres" in n or "ecrl" in n or "east coast rail link" in n or "laluan rel pantai timur" in n: return "standard"
    return "metre"

def dijkstra(adj, src):
    d, p, q = {src: 0}, {}, [(0, src)]
    while q:
        c, u = heapq.heappop(q)
        if c > d[u]: continue
        for v, w in adj[u]:
            n = c + w
            if n < d.get(v, 1e18): d[v] = n; p[v] = u; heapq.heappush(q, (n, v))
    return d, p

def collapse(ways, pos, near, min_len, lines, strict=0):
    """Extract centrelines from raw ways into `lines` (list of LineString)."""
    segs = []
    for w in ways:
        sv = w["t"].get("service")
        k = 1 if not sv or sv == "spur" else 4
        for a, b in zip(w["pts"], w["pts"][1:]):
            pos[a[0]] = xy(*a[1:]); pos[b[0]] = xy(*b[1:]); segs.append((a[0], b[0], k))
    new = []
    def drop(segs, tree_lines):
        if not tree_lines: return segs
        tr = STRtree(tree_lines); out = []
        for a, b, k in segs:
            m = Point((pos[a][0] + pos[b][0]) / 2, (pos[a][1] + pos[b][1]) / 2)
            if not len(tr.query(m, predicate="dwithin", distance=near)): out.append((a, b, k))
        return out
    segs = drop(segs, lines)
    while segs:
        adj = defaultdict(list)
        for a, b, k in segs:
            d = math.dist(pos[a], pos[b]) * k; adj[a].append((b, d)); adj[b].append((a, d))
        seen, found = set(), []
        for s in list(adj):
            if s in seen: continue
            d, _ = dijkstra(adj, s); seen |= d.keys()
            a = max(d, key=d.get); d, p = dijkstra(adj, a); b = max(d, key=d.get)
            path = [b]
            while path[-1] != a: path.append(p[path[-1]])
            if len(path) < 2: continue
            l = LineString([pos[n] for n in path])
            main = sum(1 for n in path)  # noqa
            if l.length >= min_len: found.append(l)
        if not found: break
        # keep only paths that are not beside a longer one found in the same round
        new += found; lines += found
        segs = drop(segs, found)
    return new

def resolve_junctions(lines, snap):
    """Return centrelines as lists plus split points; branch ends are snapped on to the parent line."""
    cuts = defaultdict(set); out = [list(l.coords) for l in lines]
    tr = STRtree(lines); links = []
    for i, l in enumerate(lines):
        for end in (0, -1):
            p = Point(l.coords[end]); best = None
            for j in tr.query(p, predicate="dwithin", distance=snap):
                if j == i: continue
                dd = lines[j].distance(p)
                if best is None or dd < best[0]: best = (dd, j)
            if best:
                j = best[1]; links.append((i, j)); q = lines[j].interpolate(lines[j].project(p))
                pt = (q.x, q.y); cuts[j].add(pt)
                if end == 0: out[i] = [pt] + out[i]
                else: out[i] = out[i] + [pt]
    return out, cuts, links

def bridge(lines, cuts, links, status, coords, meta, base, reach=1000):
    """Join open lines that stop just short of each other, where the map only has a yard track between them."""
    up = list(range(len(lines)))
    def root(i):
        while up[i] != i: i = up[i]
        return i
    for i, j in links:
        if status[i] == status[j] == "open": up[root(i)] = root(j)
    op = [i for i, s in enumerate(status) if s == "open"]
    cand = sorted((lines[i].distance(lines[j]), i, j) for k, i in enumerate(op) for j in op[k + 1:] if root(i) != root(j))
    for d, i, j in cand:
        if d > reach or root(i) == root(j): continue
        p, q = nearest_points(lines[i], lines[j]); p, q = (p.x, p.y), (q.x, q.y); up[root(i)] = root(j)
        if d < 1: q = p
        cuts[i].add(p); cuts[j].add(q); print("bridged gap of", round(d), "m at", ll(*p))
        if d >= 1: coords.append([p, q]); meta.insert(base + len(coords) - 1, ("metre", "open")); BRIDGES.add((round(p[0]), round(p[1])))
BRIDGES = set()

def main():
    raw_st, raw_ways = [], []
    for part in ("peninsula", "borneo"):
        r = Reader(); r.apply_file(str(RAW / f"{part}-rail.osm.pbf"), locations=True, idx="sparse_mem_array")
        for s in r.st:
            if MY.contains(Point(s["lon"], s["lat"])): raw_st.append(s)
        raw_ways += r.ways
        date = osmium.io.Reader(str(RAW / f"{part}-rail.osm.pbf")).header().get("osmosis_replication_timestamp") or ""
    # Freight terminal with no station point on the map: placed at the end of its line.
    raw_st.append(dict(osm="", name="Tanjung Pelepas", local=None, kind="station", status="open", lon=103.549183, lat=1.367125, t={}, manual=True))
    raw_st = [s for s in raw_st if "Woodlands" not in s["name"]]
    print("raw ways", len(raw_ways), Counter((sys_of(w), w["status"]) for w in raw_ways), "stations", len(raw_st))
    region = lambda lon, lat: "peninsula" if lon < 107 else ("sabah" if lon > 115.35 and lat > 4.0 else "sarawak")

    pos, all_lines, meta = {}, [], []
    order = [("metre", s) for s in ("open", "disused", "construction", "proposed", "abandoned")] + \
            [("standard", s) for s in ("open", "construction", "proposed", "disused", "abandoned")] + \
            [("metro", s) for s in ("open", "construction", "proposed", "disused", "abandoned")]
    groups = {}
    for sysname in ("metre", "standard", "metro"):
        lines = []
        for sn, status in order:
            if sn != sysname: continue
            ws = [w for w in raw_ways if sys_of(w) == sysname and w["status"] == status]
            groups[sysname, status] = ws
            main_ws = [w for w in ws if w["t"].get("service") not in ("yard",)]
            before = len(lines)
            collapse(main_ws, pos, 38 if sysname != "metro" else 30, 900 if status == "open" else 700, lines)
            meta += [(sysname, status)] * (len(lines) - before)
        all_lines.append((sysname, lines))
    nodes, edges, nkey = [], [], {}
    def node(pt, reg):
        k = (reg, round(pt[0]), round(pt[1]))
        if k not in nkey:
            nkey[k] = f"n{len(nodes)}"; lon, lat = ll(*pt); nodes.append(dict(id=nkey[k], lon=lon, lat=lat, region=reg, loop=False))
        return nkey[k]

    # raw segment index, used to measure attributes
    tracks = []
    for w in raw_ways:
        for a, b in zip(w["pts"], w["pts"][1:]): tracks.append((LineString([xy(*a[1:]), xy(*b[1:])]), w))
    tidx = STRtree([t[0] for t in tracks])
    def probe(line, d, sysname, status):
        p = line.interpolate(d); q = line.interpolate(min(line.length, d + 5)); o = line.interpolate(max(0, d - 5))
        ux, uy = q.x - o.x, q.y - o.y; L = math.hypot(ux, uy) or 1; ux, uy = ux / L, uy / L
        cut = LineString([(p.x - uy * 30, p.y + ux * 30), (p.x + uy * 30, p.y - ux * 30)])
        main, side, near = set(), set(), None
        for i in tidx.query(cut, predicate="intersects"):
            s, w = tracks[i]
            if sys_of(w) != sysname or w["status"] != status: continue
            (side if w["t"].get("service") else main).add(w["id"])
            dd = s.distance(p)
            if near is None or dd < near[0]: near = (dd, w)
        return len(main), len(main | side), near and near[1]

    mi = 0; stats = Counter()
    pending = []   # (sysname,status,reg,LineString)
    for sysname, lines in all_lines:
        coords, cuts, links = resolve_junctions(lines, 75); base = mi
        if sysname == "metre": bridge([LineString(c) if len(c) > 1 else l for c, l in zip(coords, lines)], cuts, links, [m[1] for m in meta[base:base + len(lines)]], coords, meta, base)
        for i, c in enumerate(coords):
            sy, status = meta[mi]; mi += 1
            pts = [c[0]] + [p for a, p in zip(c, c[1:]) if math.dist(a, p) > .5]
            if len(pts) < 2: continue
            line = LineString(pts); lon, lat = ll(*line.interpolate(.5, normalized=True).coords[0]); reg = region(lon, lat)
            pending.append(dict(sys=sy, status=status, reg=reg, line=line, cuts={line.project(Point(q)): ("j", q) for q in cuts[i]}))

    # stations -> nearest line of the right system
    st_sys = lambda s: "metro" if (s["t"].get("station") in ("subway", "light_rail", "monorail") or s["t"].get("subway") == "yes" or s["t"].get("light_rail") == "yes" or s["t"].get("monorail") == "yes" or re.search(r"HSR|^[A-Z]{2}\d+ ", s["name"])) else None
    ltree = STRtree([p["line"] for p in pending]); stations, seen, lost = [], {}, []
    rank = {"open": 0, "construction": 1, "proposed": 2, "disused": 3, "abandoned": 4}
    raw_st.sort(key=lambda s: (rank[s["status"]], s["osm"]))
    for s in raw_st:
        p = Point(xy(s["lon"], s["lat"])); want = st_sys(s); cand = []
        for i in ltree.query(p, predicate="dwithin", distance=300):
            q = pending[i]
            if want == "metro" and q["sys"] != "metro": continue
            if want is None and q["sys"] == "metro" and s["t"].get("train") == "yes": continue
            cand.append((abs(rank[q["status"]] - rank[s["status"]]) * 40 + (150 if want is None and q["sys"] == "metro" else 0) + q["line"].distance(p), i))
        if not cand: lost.append((s["name"], s["status"], round(s["lon"], 4), round(s["lat"], 4))); continue
        i = min(cand)[1]; q = pending[i]; d = q["line"].project(p)
        name = re.sub(r"^(KTM |ETS |KTM ETS )", "", re.sub(r"\s*\(?(KTM|ETS|Komuter|LRT|MRT|ERL)?\s*(railway|train|Railway|Train|LRT|MRT|KTM)? ?(station|Station|halt)\)?$", "", s["name"])).strip()
        name = {"Johor Bahru Sentral": "JB Sentral", "Abdullah Hukum (KTM)": "Abdullah Hukum", "Kota Baharu": "Kota Bharu (Perak)"}.get(name, name) if q["sys"] == "metre" else name
        name = re.sub(r"^(Stesen( Keretapi| Kereta Api)?|Perhentian) ", "", name)
        k = (name.lower(), q["sys"], q["reg"])
        if k in seen and seen[k].distance(p) < 1500: continue
        if any(x["i"] == i and abs(x["d"] - d) < 180 for x in stations): continue
        seen[k] = p
        stations.append(dict(i=i, d=d, name=name, kind=s["kind"], status=s["status"] if s["status"] != "open" else q["status"], lon=round(s["lon"], 6), lat=round(s["lat"], 6), sys=q["sys"], reg=q["reg"], osm=s["osm"]))
    for s in stations: 
        c = pending[s["i"]]["cuts"]; near = [d for d in c if abs(d - s["d"]) < 120 and c[d][0] == "j"]
        s["d"] = near[0] if near else s["d"]
        c.setdefault(s["d"], ("s", None)); s["key"] = s["d"]

    out_st = []
    for i, q in enumerate(pending):
        line, L = q["line"], q["line"].length
        mine = {s["key"]: s for s in stations if s["i"] == i}
        step = 200; n = max(1, int(L / step)); ds = [(k + .5) * L / n for k in range(n)]
        pr = [probe(line, d, q["sys"], q["status"]) for d in ds]
        def smooth(v, r):
            return [sorted(v[max(0, k - r):k + r + 1])[len(v[max(0, k - r):k + r + 1]) // 2] for k in range(len(v))]
        dbl = smooth([x[0] >= 2 for x in pr], 7)
        def wired(w): 
            e = w and w["t"].get("electrified"); return None if e is None else e not in ("no",)
        el = smooth([wired(x[2]) is True for x in pr], 7)
        cuts = {0.0: ("e", None), L: ("e", None)}; cuts.update(q["cuts"])
        for k in range(1, n):
            if dbl[k] != dbl[k - 1] or el[k] != el[k - 1]:
                d = (ds[k] + ds[k - 1]) / 2
                if min(abs(d - c) for c in cuts) > 400: cuts[d] = ("c", None)
        loops = []                       # passing loops on single track
        if q["status"] == "open" and q["sys"] == "metre":
            k = 0
            while k < n:
                if not dbl[k] and pr[k][1] >= 2:
                    a = k
                    while k + 1 < n and pr[k + 1][1] >= 2: k += 1
                    loops.append(((ds[a] + ds[k]) / 2, ds[k] - ds[a] + step))
                k += 1
            for d, ln in loops:
                near = [c for c in cuts if abs(c - d) < max(500, ln)]
                if near:
                    for c in near: cuts[c] = (cuts[c][0], cuts[c][1], True) if len(cuts[c]) == 2 else cuts[c]
                else: cuts[d] = ("l", None, True)
        keys = sorted(cuts); ids = []
        for c in keys:
            v = cuts[c]; pt = v[1] or line.interpolate(c).coords[0]; nid = node(pt, q["reg"]); ids.append(nid)
            if len(v) > 2 or v[0] == "c": nodes[int(nid[1:])]["loop"] = True
            if c in mine:
                s = mine[c]
                if "station" in nodes[int(nid[1:])]: continue
                sid = f"s{len(out_st)}"; nodes[int(nid[1:])]["station"] = sid
                out_st.append(dict(id=sid, name=s["name"], region=q["reg"], node=nid, lon=s["lon"], lat=s["lat"], kind=s["kind"], status=s["status"], loop=False, playable=q["sys"] == "metre", osm=s["osm"],
                    src=dict(name="sourced", kind="sourced" if s["osm"] else "estimated", status="sourced" if s["osm"] else "estimated", position="sourced" if s["osm"] else "estimated", loop="estimated", population="estimated")))
        for a, b, na, nb in zip(keys, keys[1:], ids, ids[1:]):
            if b - a < 1 or na == nb: continue
            sub = [k for k in range(n) if a <= ds[k] < b] or [min(range(n), key=lambda k: abs(ds[k] - (a + b) / 2))]
            ws = [pr[k][2] for k in sub if pr[k][2]]; tags = [w["t"] for w in ws]
            maj = lambda f, default=None: (Counter(x for x in map(f, tags) if x).most_common(1) or [(default, 0)])[0][0]
            sp = [float(m.group(1)) for t in tags if (m := re.match(r"^(\d+)", t.get("maxspeed", "")))]
            g = maj(lambda t: t.get("gauge")); g = int(re.match(r"\d+", g).group()) if g and re.match(r"\d+", g) else None
            seg = substring(line, a, b).simplify(6); dt = [dbl[k] for k in sub]
            e_known = sum(w["t"].get("electrified") is not None for w in ws) > len(sub) / 2
            tr = 2 if sum(dt) * 2 > len(dt) else 1
            made = b - a <= 1000 and (round(line.coords[0][0]), round(line.coords[0][1])) in BRIDGES and len(line.coords) == 2
            edges.append(dict(id=f"e{len(edges)}", a=na, b=nb, region=q["reg"], line=re.sub(r"^KTM ?", "", maj(lambda t: t.get("name:en") or t.get("name"), "") or ""),  # the player's lines carry no operator name
                 
                km=round((b - a) / 1000, 3), tracks=tr, electrified=sum(el[k] for k in sub) * 2 > len(sub),
                gaugeMm=g or (1000 if q["sys"] == "metre" else None), status=q["status"], use="none", maxKmh=round(statistics.median(sp)) if sp else None,
                playable=q["sys"] == "metre", system=q["sys"], coords=[ll(*c) for c in seg.coords],
                src=dict(km="estimated" if made else "sourced", line="sourced", status="sourced", tracks="estimated", electrified="sourced" if e_known else "estimated",
                         gaugeMm="sourced" if g else "estimated", use="estimated", **({"maxKmh": "sourced"} if sp else {}))))
    for s in out_st: s["loop"] = nodes[int(s["node"][1:])]["loop"]
    # double-track ends and stations on double track are always passing places
    deg = defaultdict(list)
    for e in edges: deg[e["a"]].append(e); deg[e["b"]].append(e)
    for nd in nodes:
        es = deg[nd["id"]]
        if any(e["tracks"] == 2 for e in es) or len(es) == 1 or len(es) > 2: nd["loop"] = True
    for s in out_st: s["loop"] = nodes[int(s["node"][1:])]["loop"]
    json.dump(dict(meta=dict(osmDate=date, lost=lost), nodes=nodes, edges=edges, stations=out_st), open(RAW / "network_raw.json", "w"), ensure_ascii=False)
    # report
    km = Counter()
    for e in edges: km[e["region"], e["system"], e["status"]] += e["km"]
    for k, v in sorted(km.items()): print(k, round(v, 1), "km")
    print(len(nodes), "nodes", len(edges), "edges", len(out_st), "stations;", len(lost), "stations with no line nearby")
main()
