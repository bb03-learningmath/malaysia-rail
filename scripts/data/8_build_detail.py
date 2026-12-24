"""Turns the Overture extracts into game files.

Usage: python3 -I scripts/data/8_build_detail.py <work folder>
Writes public/data/crossings.json, public/data/around.json and one file per station in public/data/near/.
"""
import json, math, os, sys
from collections import defaultdict
import numpy as np, pyarrow.parquet as pq, shapely
W = sys.argv[1]; net = json.load(open('public/data/network.json'))
SITES = {'h-daya': (103.7645, 1.5427), 'h-alam': (103.8752, 1.4995), 'h-putih': (103.9288, 1.4802), 'h-abad': (103.7665, 1.4790), 'h-melayu': (103.7640, 1.4960), 'h-larkin': (103.7440, 1.4966)}
KX, KY = 111_320 * math.cos(math.radians(4)), 110_570
def m(lon, lat): return lon * KX, lat * KY
edges = [e for e in net['edges'] if e['playable'] and e['status'] == 'open' and e['use'] != 'none']
lines = [shapely.LineString([m(*c) for c in e['coords']]) for e in edges]; tree = shapely.STRtree(lines)

# Level crossings: a road and a railway share a connection point only where they meet on the level.
RANK = {'trunk': 5, 'primary': 5, 'secondary': 4, 'tertiary': 3, 'unclassified': 2, 'residential': 2, 'living_street': 1, 'service': 1}
out = []
for k in ('pen', 'sabah'):
    rail = pq.read_table(f'{W}/rail-{k}.parquet', columns=['geometry', 'connectors', 'rail_flags'])
    ids = {}
    for g, cs, _ in zip(*[rail.column(c).to_pylist() for c in ('geometry', 'connectors', 'rail_flags')]):
        ln = shapely.from_wkb(g)
        for c in cs or []: ids[c['connector_id']] = ln.interpolate(c['at'], normalized=True)
    best = {}
    road = pq.read_table(f'{W}/road-{k}.parquet', columns=['class', 'connectors', 'names'])
    for cls, cs, nm in zip(*[road.column(c).to_pylist() for c in ('class', 'connectors', 'names')]):
        for c in cs or []:
            i = c['connector_id']
            if i in ids and (i not in best or RANK.get(cls, 0) > RANK.get(best[i][0], 0)): best[i] = (cls, (nm or {}).get('primary') or '')
    for i, (cls, nm) in best.items():
        p = shapely.Point(m(ids[i].x, ids[i].y)); j = tree.nearest(p); d = lines[j].distance(p)
        if d < 60 and cls in RANK: out.append(dict(edge=edges[j]['id'], share=round(lines[j].project(p, normalized=True), 4), at=[round(ids[i].x, 5), round(ids[i].y, 5)], road=RANK[cls], n=nm))
# Two tracks or a split road give several points for one crossing.
out.sort(key=lambda c: (c['edge'], c['share'], c['at'])); L = {e['id']: e['km'] for e in edges}; keep = []
for c in out:
    q = keep[-1] if keep else None
    if q and q['edge'] == c['edge'] and (c['share'] - q['share']) * L[c['edge']] < 0.045:
        if c['road'] > q['road']: q.update(road=c['road'], n=c['n'])
        continue
    keep.append(c)
for i, c in enumerate(keep): c['id'] = f'x{i + 1}'
json.dump(keep, open('public/data/crossings.json', 'w'), separators=(',', ':'), ensure_ascii=False)
wired = {e['id']: e['electrified'] for e in edges}; print('crossings', len(keep), 'on wired track', sum(wired[c['edge']] for c in keep))

# Places that attract trips, and bus stops, by station.
st = {s['id']: (s['lon'], s['lat']) for s in net['stations'] if s['playable']} | SITES; ids = list(st); P = np.array([m(*st[i]) for i in ids])
KIND = {'school': 'school', 'university': 'campus', 'college': 'campus', 'hospital': 'hospital', 'industrial': 'work', 'retail': 'shops', 'commercial': 'work'}
around = defaultdict(lambda: defaultdict(float)); seen = set()
for k in ('pen', 'sabah'):
    t = pq.read_table(f'{W}/use-{k}.parquet', columns=['id', 'geometry', 'class'])
    for i, g, c in zip(*[t.column(x).to_pylist() for x in ('id', 'geometry', 'class')]):
        if i in seen: continue
        seen.add(i); g = shapely.from_wkb(g); a = g.area * KX * KY; q = g.centroid; d = np.hypot(*(P - np.array(m(q.x, q.y))).T)
        for j in np.nonzero(d < 3000)[0]: around[ids[j]][KIND[c]] += min(a, 3e6) / 1e4 * math.exp(-d[j] / 1200)
    t = pq.read_table(f'{W}/infra-{k}.parquet', columns=['geometry', 'class']); C = t.column('class').to_pylist()
    for g, c in zip(t.column('geometry').to_pylist(), C):
        if c != 'bus_stop': continue
        q = shapely.from_wkb(g).centroid; d = np.hypot(*(P - np.array(m(q.x, q.y))).T)
        for j in np.nonzero(d < 500)[0]: around[ids[j]]['busStops'] += 1
json.dump({i: {k: round(v, 1) for k, v in sorted(a.items()) if v >= .1} for i, a in sorted(around.items())}, open('public/data/around.json', 'w'), separators=(',', ':'))

# Buildings: whole metres east and north of the station, with a height.
os.makedirs('public/data/near', exist_ok=True); near = defaultdict(list); known = 0; n = 0; src = defaultdict(int)
for k in ('pen', 'sabah'):
    t = pq.read_table(f'{W}/build-{k}.parquet')
    for g, h, f, s in zip(*[t.column(x).to_pylist() for x in ('geometry', 'height', 'num_floors', 'sources')]):
        g = shapely.from_wkb(g); g = max(g.geoms, key=lambda x: x.area) if g.geom_type == 'MultiPolygon' else g
        poly = shapely.Polygon([m(*c) for c in g.exterior.coords]).simplify(1.2); a = poly.area; n += 1; src[(s or [{}])[0].get('dataset')] += 1
        if a < 25 or poly.is_empty: continue
        known += bool(h or f); top = h or (f * 3.3 if f else (4 if a < 250 else 7 if a < 2500 else 9)); c = np.array(poly.centroid.coords[0]); d = np.hypot(*(P - c).T)
        for j in np.nonzero(d < 330)[0]:
            r = np.round(np.array(poly.exterior.coords)[:-1] - P[j]).astype(int); near[ids[j]].append((a, [round(top, 1), *r.ravel().tolist()]))
size = 0
for i, l in near.items():
    l.sort(key=lambda x: -x[0]); s = json.dumps([x[1] for x in l[:420]], separators=(',', ':')); size += len(s); open(f'public/data/near/{i}.json', 'w').write(s)
print('stations with buildings', len(near), 'of', len(ids), '| MB', round(size / 1e6, 2), '| height known', round(known / n, 3), dict(src))
