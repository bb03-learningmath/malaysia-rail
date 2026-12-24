"""Downloads buildings, level crossings and trip attractors near playable stations and lines from Overture Maps (public S3 bucket).

Usage: python3 -I scripts/data/7_fetch_overture.py <work folder> [release]
Writes raw parquet extracts to the work folder. 8_build_detail.py turns them into game files.
Overture's buildings, transportation and base themes contain OpenStreetMap data and are published under ODbL.
"""
import sys, os
import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.parquet as pq
out, rel = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else '2026-12-16.0'
s3 = fs.S3FileSystem(anonymous=True, region='us-west-2', tls_ca_file_path=os.environ.get('SSL_CERT_FILE') or '/etc/ssl/certs/ca-certificates.crt', proxy_options=os.environ.get('HTTPS_PROXY'))
BOX = {'pen': (100.0, 1.2, 103.95 + 0.3, 6.75), 'sabah': (115.4, 4.9, 116.3, 6.15)}
# Roads and land use for the lines in Sabah and Sarawak.
MORE = {'kk': (115.4, 4.85, 116.4, 6.35), 'btu': (112.85, 3.0, 114.15, 4.55), 'kch': (110.1, 1.0, 110.8, 1.75)}
# Milestone 9: all of Sabah, Sarawak from Sematan to Bintulu, and the south-east of Johor. Protected areas as well.
WIDE = {'sab': (115.3, 4.1, 118.8, 7.05), 'swk': (109.55, 0.95, 113.25, 3.45), 'joh': (103.35, 1.25, 104.4, 2.75)}
def get(theme, typ, cols, extra, name, more=False):
    d = ds.dataset(f'overturemaps-us-west-2/release/{rel}/theme={theme}/type={typ}/', filesystem=s3, format='parquet')
    for k, (x0, y0, x1, y1) in (WIDE if more == 'wide' else {**({} if more == 'only' else BOX), **(MORE if more else {})}).items():
        f = (pc.field('bbox', 'xmin') < x1) & (pc.field('bbox', 'xmax') > x0) & (pc.field('bbox', 'ymin') < y1) & (pc.field('bbox', 'ymax') > y0)
        if extra is not None: f = f & extra
        t = d.to_table(filter=f, columns=[c for c in cols if c in d.schema.names or c == 'bbox'])
        pq.write_table(t, f'{out}/{name}-{k}.parquet'); print(name, k, t.num_rows, flush=True)
what = sys.argv[3:] or ['rail', 'road', 'use', 'infra', 'build']
if what == ['more']:
    get('transportation', 'segment', ['id', 'geometry', 'class', 'connectors'], (pc.field('subtype') == 'road') & pc.field('class').isin(['motorway', 'trunk', 'primary', 'secondary', 'tertiary']), 'road', 'only')
    get('base', 'land_use', ['id', 'geometry', 'subtype', 'class', 'names'], pc.field('class').isin(['school', 'university', 'college', 'hospital', 'industrial', 'retail', 'commercial']), 'use', 'only')
if what == ['wide']:
    get('transportation', 'segment', ['id', 'geometry', 'class', 'connectors'], (pc.field('subtype') == 'road') & pc.field('class').isin(['trunk', 'primary', 'secondary', 'tertiary']), 'road', 'wide')
    get('base', 'land_use', ['id', 'geometry', 'subtype', 'class', 'names'], pc.field('class').isin(['school', 'university', 'college', 'hospital', 'industrial', 'retail', 'commercial']), 'use', 'wide')
    get('base', 'land_use', ['id', 'geometry', 'subtype', 'class', 'names'], pc.field('subtype') == 'protected', 'park', 'wide')
if 'rail' in what: get('transportation', 'segment', ['id', 'geometry', 'subtype', 'class', 'connectors', 'rail_flags', 'names'], pc.field('subtype') == 'rail', 'rail')
if 'road' in what: get('transportation', 'segment', ['id', 'geometry', 'class', 'connectors', 'road_flags', 'names'], (pc.field('subtype') == 'road') & pc.field('class').isin(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'service']), 'road', True)
if 'use' in what: get('base', 'land_use', ['id', 'geometry', 'subtype', 'class', 'names'], pc.field('class').isin(['school', 'university', 'college', 'hospital', 'industrial', 'retail', 'commercial']), 'use', True)
if 'infra' in what: get('base', 'infrastructure', ['id', 'geometry', 'subtype', 'class', 'names'], pc.field('subtype').isin(['transit', 'transportation']), 'infra')
if 'build' in what:
    # Millions of buildings lie in these boxes, so only those within 420 m of a playable station are kept while reading.
    import json, numpy as np, pyarrow as pa
    st = [(s['lon'], s['lat']) for s in json.load(open('public/data/network.json'))['stations'] if s['playable']]
    st += [(103.7645, 1.5427), (103.8752, 1.4995), (103.9288, 1.4802), (103.7665, 1.4790), (103.7640, 1.4960), (103.7440, 1.4966)]
    P, R = np.array(st), 420 / 111_000
    cells = {(int(x / .01) + i, int(y / .01) + j) for x, y in st for i in (-1, 0, 1) for j in (-1, 0, 1)}
    keep_ids = np.array(sorted(a * 100000 + b for a, b in cells))
    d = ds.dataset(f'overturemaps-us-west-2/release/{rel}/theme=buildings/type=building/', filesystem=s3, format='parquet')
    for k, (x0, y0, x1, y1) in BOX.items():
        f = (pc.field('bbox', 'xmin') < x1) & (pc.field('bbox', 'xmax') > x0) & (pc.field('bbox', 'ymin') < y1) & (pc.field('bbox', 'ymax') > y0)
        got = []
        for b in d.to_batches(filter=f, columns=['id', 'geometry', 'height', 'num_floors', 'bbox', 'sources']):
            if not b.num_rows: continue
            bb = b.column('bbox'); x, y = np.asarray(bb.field('xmin')), np.asarray(bb.field('ymin'))
            idx = np.nonzero(np.isin((x / .01).astype(np.int64) * 100000 + (y / .01).astype(np.int64), keep_ids))[0]
            if not len(idx): continue
            near = idx[(np.hypot(x[idx, None] - P[None, :, 0], y[idx, None] - P[None, :, 1]).min(1) < R)]
            if len(near): got.append(b.take(pa.array(near)))
        t = pa.Table.from_batches(got); pq.write_table(t, f'{out}/build-{k}.parquet'); print('build', k, t.num_rows, flush=True)
