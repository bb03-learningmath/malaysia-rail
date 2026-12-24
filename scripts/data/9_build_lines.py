"""Routes for the new lines, the people around their stops, and the streets around stations.

Usage: python3 -I scripts/data/9_build_lines.py <work folder of 7_fetch_overture.py>
Reads the Overture roads, the population grid in data/raw and elevation tiles (fetched once from the open Terrain Tiles bucket).
Writes public/data/lines.json and one file per station in public/data/streets/.
With names of lines after the folder, only those are worked out and added to the files that exist.
Each line has up to three routes: beside the main road, a new route over open ground, and the old trackbed where one is on the map.
"""
import heapq, io, json, math, os, sys, urllib.request
import shapely.ops, shapely.geometry
import numpy as np, pyarrow.compute as pc, pyarrow.parquet as pq, shapely
from collections import defaultdict
from PIL import Image
W = sys.argv[1]; net = json.load(open('public/data/network.json')); EDGE = {e['id']: e for e in net['edges']}; NODE = {n['id']: n for n in net['nodes']}
cells = json.load(open('public/data/cells.json')); 
KY = 110.57
def km(a, b): return math.hypot((a[0] - b[0]) * 111.32 * math.cos(math.radians((a[1] + b[1]) / 2)), (a[1] - b[1]) * KY)
def length(c): return sum(km(a, b) for a, b in zip(c, c[1:]))

# Stops in order. `join` is where the line leaves the network: a station, a map node, or the nearest point of a section. Positions are read off the map by hand.
LINES = {
  'cross':   dict(join=('station', 's181'), stops=[('ayerhitam', 'Ayer Hitam', 103.181, 1.917, 'Johor', 'Batu Pahat'), ('paritraja', 'Parit Raja', 103.098, 1.863, 'Johor', 'Batu Pahat'), ('batupahat', 'Batu Pahat', 102.934, 1.856, 'Johor', 'Batu Pahat')]),
  'mersing': dict(join=('station', 's181'), coach=True, stops=[('kahang', 'Kahang', 103.545, 2.225, 'Johor', 'Kluang'), ('mersing', 'Mersing', 103.838, 2.431, 'Johor', 'Mersing')]),
  'pontian': dict(join=('edge', 'e345', 'skudai', 'Kangkar Pulai', 'Johor', 'Johor Bahru'), stops=[('pekannanas', 'Pekan Nanas', 103.514, 1.514, 'Johor', 'Pontian'), ('pontian', 'Pontian', 103.389, 1.487, 'Johor', 'Pontian')]),
  'dickson': dict(join=('node', 'n94'), old=['e368'], stops=[('lukut', 'Lukut', 101.83, 2.565, 'Negeri Sembilan', 'Port Dickson'), ('portdickson', 'Port Dickson', 101.7953, 2.5214, 'Negeri Sembilan', 'Port Dickson')]),
  'melaka':  dict(join=('node', 'n103'), old=['e421', 'e420', 'e419', 'e418', 'e417', 'e416', 'e415', 'e414', 'e413'], stops=[('alorgajah', 'Alor Gajah', 102.213, 2.382, 'Melaka', 'Alor Gajah'), ('cheng', 'Cheng', 102.252, 2.262, 'Melaka', 'Melaka Tengah'), ('melaka', 'Melaka', 102.2479, 2.2017, 'Melaka', 'Melaka Tengah')]),
  'sitiawan': dict(join=('station', 's15'), stops=[('trong', 'Trong', 100.707, 4.690, 'Perak', 'Larut dan Matang'), ('pantairemis', 'Pantai Remis', 100.632, 4.455, 'Perak', 'Manjung'), ('ayertawar', 'Ayer Tawar', 100.752, 4.305, 'Perak', 'Manjung'), ('sitiawan', 'Sitiawan', 100.700, 4.217, 'Perak', 'Manjung')]),
  # Sabah and Sarawak. `free`: the line starts at its own first stop, because nothing is there to join. `on`: another new line that has to be there first.
  'tuaran':   dict(area='kk', join=('station', 's135'), stops=[('kotakinabalu', 'Kota Kinabalu', 116.0915, 5.9745, 'Sabah', 'Kota Kinabalu'), ('inanam', 'Inanam', 116.1300, 5.9960, 'Sabah', 'Kota Kinabalu'), ('sepanggar', 'Sepanggar', 116.1560, 6.0620, 'Sabah', 'Kota Kinabalu'), ('tuaran', 'Tuaran', 116.2300, 6.1740, 'Sabah', 'Tuaran')]),
  'sipitang': dict(area='kk', join=('station', 's145'), stops=[('sipitang', 'Sipitang', 115.5530, 5.0850, 'Sabah', 'Sipitang'), ('sindumin', 'Sindumin', 115.5130, 4.9760, 'Sabah', 'Sipitang')]),
  'kidurong': dict(area='btu', join=('free', 'n-bintulu'), stops=[('bintulu', 'Bintulu', 113.0600, 3.1850, 'Sarawak', 'Bintulu'), ('kidurong', 'Kidurong', 113.0930, 3.2560, 'Sarawak', 'Bintulu'), ('samalaju', 'Samalaju', 113.3100, 3.5250, 'Sarawak', 'Bintulu')]),
  'miri':     dict(area='btu', join=('on', 'n-samalaju', 'kidurong'), stops=[('niah', 'Batu Niah', 113.7550, 3.8250, 'Sarawak', 'Miri'), ('miri', 'Miri', 113.9905, 4.3780, 'Sarawak', 'Miri')]),
  # The later stages for Act 6. A stop that another line or the network already has keeps its id: ('=', id).
  'muar':     dict(join=('on', 'n-batupahat', 'cross'), stops=[('muar', 'Muar', 102.5720, 2.0420, 'Johor', 'Muar'), ('=', 'n-melaka')]),
  'kukup':    dict(join=('on', 'n-pontian', 'pontian'), stops=[('permas', 'Permas Kecil', 103.4180, 1.4010, 'Johor', 'Pontian'), ('kukup', 'Kukup', 103.4500, 1.3270, 'Johor', 'Pontian')]),
  'kotatinggi': dict(join=('station', 's186'), stops=[('ulutiram', 'Ulu Tiram', 103.8180, 1.6000, 'Johor', 'Johor Bahru'), ('kotatinggi', 'Kota Tinggi', 103.8990, 1.7290, 'Johor', 'Kota Tinggi')]),
  'endau':    dict(join=('on', 'n-kotatinggi', 'kotatinggi'), stops=[('jemaluang', 'Jemaluang', 103.8640, 2.2700, 'Johor', 'Mersing'), ('=', 'n-mersing'), ('endau', 'Endau', 103.6210, 2.6520, 'Johor', 'Mersing')]),
  'kuantan':  dict(join=('on', 'n-endau', 'endau'), stops=[('rompin', 'Kuala Rompin', 103.4830, 2.7980, 'Pahang', 'Rompin'), ('pekan', 'Pekan', 103.3920, 3.4870, 'Pahang', 'Pekan'), ('kuantan', 'Kuantan', 103.3200, 3.8060, 'Pahang', 'Kuantan')]),
  'gerik':    dict(join=('station', 's8'), stops=[('kualaketil', 'Kuala Ketil', 100.6550, 5.6040, 'Kedah', 'Baling'), ('baling', 'Baling', 100.9170, 5.6770, 'Kedah', 'Baling'), ('gerik', 'Gerik', 101.1260, 5.4290, 'Perak', 'Hulu Perak')]),
  'jeli':     dict(join=('on', 'n-gerik', 'gerik'), stops=[('jeli', 'Jeli', 101.8430, 5.7010, 'Kelantan', 'Jeli'), ('=', 's122')]),
  'selangor': dict(join=('station', 's164'), stops=[('kapar', 'Kapar', 101.3770, 3.1400, 'Selangor', 'Klang'), ('kualaselangor', 'Kuala Selangor', 101.2560, 3.3390, 'Selangor', 'Kuala Selangor'), ('sekinchan', 'Sekinchan', 101.1040, 3.5050, 'Selangor', 'Sabak Bernam'), ('sabak', 'Sabak Bernam', 100.9880, 3.7690, 'Selangor', 'Sabak Bernam')]),
  'telukintan': dict(join=('on', 'n-sabak', 'selangor'), stops=[('telukintan', 'Teluk Intan', 101.0210, 4.0260, 'Perak', 'Hilir Perak'), ('=', 'n-sitiawan')]),
  'masjidtanah': dict(join=('on', 'n-portdickson', 'dickson'), stops=[('masjidtanah', 'Masjid Tanah', 102.1100, 2.3510, 'Melaka', 'Alor Gajah'), ('=', 'n-melaka')]),
  'kulim':    dict(join=('station', 's189'), stops=[('kulim', 'Kulim', 100.5540, 5.3650, 'Kedah', 'Kulim')]),
  'penawar':  dict(join=('on', 'n-kotatinggi', 'kotatinggi'), coach=True, stops=[('penawar', 'Bandar Penawar', 104.2300, 1.5570, 'Johor', 'Kota Tinggi'), ('sedili', 'Tanjung Sedili', 104.1200, 1.9270, 'Johor', 'Kota Tinggi')]),
  'muadzam':  dict(join=('on', 'n-rompin', 'kuantan'), coach=True, stops=[('muadzam', 'Muadzam Shah', 103.0800, 3.0580, 'Pahang', 'Rompin')]),
  'serian':   dict(area='kch', join=('free', 'n-kuching'), stops=[('kuching', 'Kuching', 110.3480, 1.5220, 'Sarawak', 'Kuching'), ('siburan', 'Siburan', 110.4130, 1.3640, 'Sarawak', 'Kuching'), ('serian', 'Serian', 110.5680, 1.1690, 'Sarawak', 'Serian')]),
}
AREA = {'pen': 'peninsula', 'kk': 'sabah', 'btu': 'sarawak', 'kch': 'sarawak'}
# Where trains or coaches start, and the coach route from there on ordinary roads.
START = dict(cross='s181', mersing='s181', pontian='s186', dickson='s57', melaka='s61', sitiawan='s15', tuaran='s135', sipitang='s145', kidurong='n-bintulu', miri='n-samalaju', serian='n-kuching', muar='n-batupahat', kukup='n-pontian', kotatinggi='s186', endau='n-kotatinggi', kuantan='n-endau', gerik='s8', jeli='n-gerik', selangor='s164', telukintan='n-sabak', masjidtanah='n-portdickson', kulim='s189', penawar='n-kotatinggi', muadzam='n-rompin')
RANK = dict(motorway=6, trunk=5, primary=4, secondary=3, tertiary=2, unclassified=1)

# ---- roads as a graph ----
want = ['trunk', 'primary', 'secondary', 'tertiary']
def enter(area):
    """Loads the roads and the population grid of one area."""
    global POP, PW, PN, PC, road, at, segs, ids, XY, main
    g = np.load(f"data/raw/pop_{'peninsula' if area == 'pen' else 'borneo'}.npz"); POP, PW, PN, PC = g['grid'], float(g['west']), float(g['north']), float(g['cell'])
    t = pq.read_table(f'{W}/road-{area}.parquet', columns=['geometry', 'class', 'connectors'], filters=pc.field('class').isin(want))
    geo = shapely.from_wkb(t.column('geometry').to_pylist()); cls = t.column('class').to_pylist(); con = t.column('connectors').to_pylist()
    road = defaultdict(list); at = {}; segs = []
    for line, c, cs in zip(geo, cls, con):
        if line.geom_type != 'LineString' or not cs: continue
        xy = shapely.get_coordinates(line); s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(xy, axis=0).T))]); cs = sorted(cs, key=lambda x: x['at'])
        for a, b in zip(cs, cs[1:]):
            lo, hi = a['at'] * s[-1], b['at'] * s[-1]
            if hi <= lo: continue
            p = [[np.interp(v, s, xy[:, 0]), np.interp(v, s, xy[:, 1])] for v in [lo, *s[(s > lo) & (s < hi)], hi]]
            i = len(segs); L = length(p); segs.append((c, p, L)); road[a['connector_id']].append((b['connector_id'], i, 1)); road[b['connector_id']].append((a['connector_id'], i, 0)); at[a['connector_id']] = p[0]; at[b['connector_id']] = p[-1]
    ids = list(at); XY = np.array([at[i] for i in ids]); print('road nodes', len(ids), 'segments', len(segs), flush=True)
    main = shapely.STRtree([shapely.LineString(p) for c, p, _ in segs if len(p) > 1])
def near(p): return ids[int(np.argmin(((XY[:, 0] - p[0]) * math.cos(math.radians(p[1]))) ** 2 + (XY[:, 1] - p[1]) ** 2))]
def drive(a, b, like):
    s, e = near(a), near(b); dist = {s: 0}; prev = {}; q = [(0, s)]; goal = at[e]
    while q:
        d, u = heapq.heappop(q)
        if u == e: break
        if d > dist[u] + 0.6 * km(at[u], goal) + 1e-9: continue
        for v, i, f in road[u]:
            n = dist[u] + segs[i][2] * like[segs[i][0]]
            if n < dist.get(v, 1e9): dist[v] = n; prev[v] = (u, i, f); heapq.heappush(q, (n + 0.6 * km(at[v], goal), v))
    out = []; u = e
    while u != s: u, i, f = prev[u]; out = (segs[i][1] if f else segs[i][1][::-1]) + out
    return [a] + out + [b]
MAIN = dict(trunk=1, primary=1, secondary=1.15, tertiary=1.7)

# ---- ground ----
Z = 11; tiles = {}; os.makedirs(f'{W}/dem', exist_ok=True)
def height(lon, lat):
    x = (lon + 180) / 360 * 2 ** Z; y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * 2 ** Z; k = (int(x), int(y))
    if k not in tiles:
        f = f'{W}/dem/{k[0]}-{k[1]}.png'
        if not os.path.exists(f): open(f, 'wb').write(urllib.request.urlopen(f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{Z}/{k[0]}/{k[1]}.png').read())
        a = np.asarray(Image.open(f).convert('RGB')).astype(float); tiles[k] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    return max(0.0, tiles[k][int((y % 1) * 256), int((x % 1) * 256)])
def people(lon, lat): i, j = int((PN - lat) / PC), int((lon - PW) / PC); return float(POP[i, j]) if 0 <= i < POP.shape[0] and 0 <= j < POP.shape[1] else 0.0
def across(a, b):
    """Cheapest way over open ground on a grid of about 330 m: steep slopes, homes and the sea cost extra."""
    S = 0.003; x0, y0 = min(a[0], b[0]) - .05, min(a[1], b[1]) - .05; nx, ny = int((abs(a[0] - b[0]) + .1) / S) + 1, int((abs(a[1] - b[1]) + .1) / S) + 1
    H = np.array([[height(x0 + i * S, y0 + j * S) for i in range(nx)] for j in range(ny)]); P = np.array([[people(x0 + i * S, y0 + j * S) for i in range(nx)] for j in range(ny)])
    s, e = (round((a[1] - y0) / S), round((a[0] - x0) / S)), (round((b[1] - y0) / S), round((b[0] - x0) / S)); dist = {s: 0}; prev = {}; q = [(0, s)]; done = set()
    while q:
        d, u = heapq.heappop(q)
        if u in done: continue
        done.add(u)
        if u == e: break
        for dj, di in ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1), (1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1)):
            v = (u[0] + dj, u[1] + di)
            if not (0 <= v[0] < ny and 0 <= v[1] < nx) or v in done: continue
            L = 0.333 * math.hypot(dj, di); up = abs(H[v] - H[u]) / (L * 1000); c = L * (1 + (up / 0.012) ** 1.5 + min(5, P[v] / 90) + (12 if H[v] < 0.3 else 0)); n = d + c
            if n < dist.get(v, 1e18): dist[v] = n; prev[v] = u; heapq.heappush(q, (n, v))
    out = [e]
    while out[-1] != s: out.append(prev[out[-1]])
    return [a] + [[x0 + i * S, y0 + j * S] for j, i in out[::-1][1:-1]] + [b]
def smooth(c, tol):
    """Drops small wiggles and rounds the corners: a railway cannot turn as sharply as a road."""
    c = [list(p) for p in shapely.get_coordinates(shapely.simplify(shapely.LineString(c), tol))]
    for _ in range(3): c = [c[0]] + [q for a, b in zip(c, c[1:]) for q in ([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75])] + [c[-1]]
    return [[round(x, 5), round(y, 5)] for x, y in shapely.get_coordinates(shapely.simplify(shapely.LineString(c), 0.00006))]
def even(c, step=0.1):
    s = np.concatenate([[0], np.cumsum([km(a, b) for a, b in zip(c, c[1:])])]); v = np.arange(0, s[-1], step); return np.interp(v, s, [p[0] for p in c]), np.interp(v, s, [p[1] for p in c])
rivers = shapely.STRtree([shapely.geometry.shape(f['geometry']).boundary if 'Polygon' in f['geometry']['type'] else shapely.geometry.shape(f['geometry']) for f in json.load(open('public/data/water.json'))['features']])
def facts(c, kind):
    x, y = even(c); h = np.array([height(a, b) for a, b in zip(x, y)]); n = len(h)
    # The track is laid as an even slope over 1.2 km; cuttings and banks make up the difference to the ground.
    k = np.ones(13) / 13; bed = np.convolve(np.pad(h, 6, 'edge'), k, 'valid') if n > 13 else h; dig = float(np.mean(np.abs(bed - h))) if n else 0; up = np.abs(np.convolve(np.diff(bed), np.ones(10) / 1000, 'valid')) if n > 20 else np.zeros(1)
    e = np.array([x * 111.32 * math.cos(math.radians(c[0][1])), y * KY]).T; r = []
    for i in range(3, n - 3): a, b, d = e[i - 3], e[i], e[i + 3]; A = abs((b[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (b[1] - a[1])) / 2; r.append(np.linalg.norm(a - b) * np.linalg.norm(b - d) * np.linalg.norm(a - d) / (4 * A) * 1000 if A > 1e-9 else 1e5)
    radius = float(np.percentile(r, 12)) if r else 1e5; line = shapely.LineString(c)
    homes = sum(people(a, b) for a, b in zip(x, y)) * 0.1 * 0.12 / 0.213   # people in a strip 120 m wide
    wet = round(float(np.sum((h < 5) & (np.array([people(a, b) for a, b in zip(x, y)]) < 60))) * 0.1, 1)   # low, empty ground near the coast: often peat or swamp
    return dict(**(dict(wet=wet) if AREA[area] != 'peninsula' else {}), km=round(length(c), 2), grade=round(float(np.percentile(up, 97)) * 1000, 1), dig=round(dig, 1), radius=round(min(radius, 5000)), kmh=int(max(50, min(120, 10 * round(3.6 * math.sqrt(min(radius, 5000) * 1.05) / 10)))), town=round(sum(people(a, b) > 350 for a, b in zip(x, y)) * 0.1, 1), homes=int(round(homes, -1)),
                rivers=int(len({int(i) for i in rivers.query(line, 'intersects')})), roads=int(round(len(main.query(line, 'intersects')) * (0.5 if kind == 'road' else 0.7))))
ONLY = sys.argv[2:]; was = json.load(open('public/data/lines.json')) if ONLY else dict(lines={}, cells=[])
out = was['lines']; new_stops = []; by_area = defaultdict(list); extra = was['cells']; have = {(c[0], c[1]) for c in cells + extra}; area = ''
def known(i):
    for l in out.values():
        for s in l['stops']:
            if s['id'] == i: return (i, s['name'], s['lon'], s['lat'], s['state'], s['district'])
    s = next(s for s in net['stations'] if s['id'] == i); return (i, s['name'], s['lon'], s['lat'], s.get('state', ''), s.get('district', ''))
for id_, L in sorted(LINES.items(), key=lambda x: x[1].get('area', 'pen') != 'pen'):
    if ONLY and id_ not in ONLY: continue
    L['stops'] = [known(s[1]) if s[0] == '=' else s for s in L['stops']]
    if L.get('area', 'pen') != area: area = L.get('area', 'pen'); enter(area)
    stops = [[s[2], s[3]] for s in L['stops']]; j = L['join']; first = dict(kind=j[0], at=j[1])
    if j[0] == 'free': pass
    elif j[0] == 'on': p = next(s for s in out[j[2]]['stops'] if s['id'] == j[1]); stops = [[p['lon'], p['lat']]] + stops
    elif j[0] == 'edge':
        c = EDGE[j[1]]['coords']; line = shapely.LineString(c); near_ = line.interpolate(line.project(shapely.Point(stops[0]))); p = [near_.x, near_.y]; done = length([q for q in c if line.project(shapely.Point(q)) < line.project(near_)] + [p])
        first.update(km=round(done / length(c) * EDGE[j[1]]['km'], 2)); L['stops'] = [(j[2], j[3], *p, j[4], j[5])] + L['stops']; stops = [p] + stops
    else: n = NODE[j[1]] if j[0] == 'node' else next(s for s in net['stations'] if s['id'] == j[1]); stops = [[n['lon'], n['lat']]] + stops
    routes = {}
    old = L.get('old')
    if old:
        c = [stops[0]]
        for e in old: q = EDGE[e]['coords']; c += q if km(q[0], c[-1]) < km(q[-1], c[-1]) else q[::-1]
        line = shapely.LineString(c); cut = [0] + [line.project(shapely.Point(p)) for p in stops[1:-1]] + [line.length]; parts = [[[round(x, 5), round(y, 5)] for x, y in shapely.get_coordinates(shapely.simplify(shapely.ops.substring(line, a, b), 0.00004))] for a, b in zip(cut, cut[1:])]
        routes['old'] = dict(parts=parts, **facts([p for q in parts for p in q], 'old')); stops = [parts[0][0]] + [p[-1] for p in parts]
        L['stops'] = [(*s[:2], *q, *s[4:]) for s, q in zip(L['stops'], stops[1:])]
    routes['road'] = dict(parts=[smooth(drive(a, b, MAIN), 0.0011 ) for a, b in zip(stops, stops[1:])])
    way = stops
    if j[0] == 'edge': s0 = next(s for s in net['stations'] if s['id'] == START[id_]); way = [[s0['lon'], s0['lat']]] + stops[2:]
    elif j[0] in ('station', 'node'): s0 = next(s for s in net['stations'] if s['id'] == START[id_]); way = [[s0['lon'], s0['lat']]] + stops[1:]
    routes['bus'] = dict(parts=[smooth(drive(a, b, MAIN), 0.0002) for a, b in zip(way, way[1:])]); routes.pop('road') if L.get('coach') else None
    if not L.get('coach'): routes['new'] = dict(parts=[smooth(across(a, b), 0.003) for a, b in zip(stops, stops[1:])])
    for k, r in routes.items():
        if 'km' not in r: r.update(facts([p for q in r['parts'] for p in q], k))
        r['parts_km'] = [round(length(q), 2) for q in r['parts']]
    out[id_] = dict(**({} if AREA[area] == 'peninsula' else dict(region=AREA[area])), **(dict(needs=j[2]) if j[0] == 'on' else {}), join=dict(kind='station', at=j[1]) if j[0] == 'on' else first, start=START[id_], coach=bool(L.get('coach')), replaces=old or [], stops=[dict(id=s[0] if s[0][:2] == 'n-' or s[0][1:].isdigit() else 'n-' + s[0], name=s[1], lon=round(s[2], 5), lat=round(s[3], 5), state=s[4], district=s[5]) for s in L['stops']], routes=routes); new_stops += out[id_]['stops']; by_area[area] += out[id_]['stops']
    print(id_, first, {k: {a: b for a, b in r.items() if a not in ('parts', 'parts_km')} for k, r in routes.items()}, flush=True)

# ---- people around the new stops that the railway's own cells do not cover ----
for area, stops_ in by_area.items():
    enter(area)
    for i, j in zip(*np.nonzero(POP >= 4)):
        lon, lat = PW + (j + .5) * PC, PN - (i + .5) * PC
        if any(abs(lon - s['lon']) < .09 and abs(lat - s['lat']) < .09 and km((lon, lat), (s['lon'], s['lat'])) < 8.6 for s in stops_) and (round(lon, 4), round(lat, 4)) not in have: have.add((round(lon, 4), round(lat, 4))); extra.append([round(lon, 4), round(lat, 4), round(float(POP[i, j]))])
allc = cells + extra
for s in new_stops:
    d = [(km((c[0], c[1]), (s['lon'], s['lat'])), c[2]) for c in allc if abs(c[0] - s['lon']) < .08 and abs(c[1] - s['lat']) < .08]
    s['pop'] = [int(round(sum(p for k, p in d if k < r), -1)) for r in (1, 3, 8)]
KIND = {'school': 'school', 'university': 'campus', 'college': 'campus', 'hospital': 'hospital', 'industrial': 'work', 'retail': 'shops', 'commercial': 'work'}
for area, stops_ in by_area.items():
    u = pq.read_table(f'{W}/use-{area}.parquet', columns=['geometry', 'class'])
    for q, c in zip(shapely.from_wkb(u.column('geometry').to_pylist()), u.column('class').to_pylist()):
        m = q.centroid
        for s in stops_:
            d = km((m.x, m.y), (s['lon'], s['lat']))
            if d < 3: a = s.setdefault('around', {}); a[KIND[c]] = round(a.get(KIND[c], 0) + min(q.area * 111320 * 110570, 3e6) / 1e4 * math.exp(-d / 1.2), 1)
json.dump(dict(lines=out, cells=[c for c in extra if c[2] > 0]), open('public/data/lines.json', 'w'), separators=(',', ':')); print('extra cells', len(extra), [(s['name'], s['pop']) for s in new_stops], flush=True)

# ---- streets around every station: nodes in metres from it, and the links between them ----
os.makedirs('public/data/streets', exist_ok=True); R = 6.0; size = 0
SITES = [('h-daya', 103.7645, 1.5427), ('h-alam', 103.8752, 1.4995), ('h-putih', 103.9288, 1.4802), ('h-abad', 103.7665, 1.4790), ('h-melayu', 103.7640, 1.4960), ('h-larkin', 103.7440, 1.4966)]
todo = {'pen': [(s['id'], s['lon'], s['lat']) for s in net['stations'] if s['playable'] and s['region'] == 'peninsula'] + SITES, 'kk': [(s['id'], s['lon'], s['lat']) for s in net['stations'] if s['playable'] and s['region'] == 'sabah']}
area = ''
for area_, sid, lon, lat in [(a, *x) for a, stops_ in by_area.items() for x in ([] if ONLY else todo.get(a, [])) + [(s['id'], s['lon'], s['lat']) for s in stops_ if s['id'] not in ('n-mersing', 'n-kahang', 's122') and not (ONLY and os.path.exists(f"public/data/streets/{s['id']}.json"))]]:
    if area_ != area: area = area_; enter(area)
    kx = 111320 * math.cos(math.radians(4)); inside = {ids[i] for i in np.nonzero(np.hypot((XY[:, 0] - lon) * kx, (XY[:, 1] - lat) * KY * 1000) < R * 1000)[0]}; adj = defaultdict(dict)
    for u in inside:
        for v, i, f in road[u]:
            if v in inside and v != u: c, p, L = segs[i]; o = adj[u].get(v); adj[u][v] = min(o, (L, i, f)) if o else (L, i, f)
    # Joins links that only pass through a point.
    link = {(min(u, v), max(u, v)): (segs[i][1] if (u < v) == bool(f) else segs[i][1][::-1], RANK[segs[i][0]]) for u in adj for v, (L, i, f) in adj[u].items()}
    deg = defaultdict(set)
    for k in link: deg[k[0]].add(k); deg[k[1]].add(k)
    for u in list(deg):
        if len(deg[u]) != 2: continue
        a, b = deg[u]; x, y = (a[0] if a[1] == u else a[1]), (b[0] if b[1] == u else b[1])
        if x == y or link[a][1] != link[b][1]: continue
        k = (min(x, y), max(x, y))
        if k in link: continue
        pa = link[a][0] if a[1] == u else link[a][0][::-1]; pb = link[b][0] if b[0] == u else link[b][0][::-1]; c = pa + pb[1:]; link[k] = (c if k[0] == x else c[::-1], link[a][1])
        for q, w in ((a, x), (b, y)): deg[w].discard(q); del link[q]; deg[w].add(k)
        del deg[u]
    # Only the part that can be reached from the station.
    here = [u for u in deg if deg[u]]
    if not here: json.dump(dict(n=[], l=[]), open(f'public/data/streets/{sid}.json', 'w')); continue
    s0 = min(here, key=lambda u: math.hypot((at[u][0] - lon) * kx, (at[u][1] - lat) * KY * 1000)); seen = {s0}; q = [s0]
    while q:
        for k in deg[q.pop()]:
            for v in k:
                if v not in seen: seen.add(v); q.append(v)
    num = {u: i for i, u in enumerate(sorted(seen))}; f = lambda p: [round((p[0] - lon) * kx / 5) * 5, round((p[1] - lat) * KY * 200) * 5]
    L = [[num[a], num[b], r, round(length(c) * 1000), *[v for p in shapely.get_coordinates(shapely.simplify(shapely.LineString(c), 0.0002))[1:-1] for v in f(p)]] for (a, b), (c, r) in sorted(link.items()) if a in num]
    s = json.dumps(dict(n=[v for u in sorted(seen) for v in f(at[u])], l=L), separators=(',', ':')); size += len(s); open(f'public/data/streets/{sid}.json', 'w').write(s)
print('streets', round(size / 1e6, 2), 'MB')

# Three stations at Kota Kinabalu had no population figure, because their squares fell on the sea in the first count.
if ONLY: sys.exit()
enter('kk'); cells = json.load(open('public/data/cells.json')); fixed = 0
for s in net['stations']:
    if s['region'] == 'sabah' and s['playable'] and s['pop8'] == 0:
        for r in (1, 3, 8): s[f'pop{r}'] = int(round(sum(p for lon, lat, p in cells if abs(lat - s['lat']) < .08 and km((lon, lat), (s['lon'], s['lat'])) < r), -1))
        fixed += 1; print(s['name'], s['pop1'], s['pop3'], s['pop8'])
if fixed: json.dump(net, open('public/data/network.json', 'w'), ensure_ascii=False, separators=(',', ':'))
