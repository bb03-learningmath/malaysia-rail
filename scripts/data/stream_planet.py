"""Stream the OSM planet file from the OpenStreetMap Foundation's AWS mirror to stdout.
Uses parallel range requests with retries, because one 96 GB connection rarely survives.

  python3 stream_planet.py                       whole file
  python3 stream_planet.py --from-node 1234 --after saved.osm.pbf
        resume a broken run: the blocks of saved.osm.pbf, then the planet from the block holding that node
"""
import argparse, collections, re, struct, sys, tempfile, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
import osmium
URL = "https://osm-pds.s3.amazonaws.com/planet-latest.osm.pbf"
CHUNK, AHEAD = 32 << 20, 8
def get(a, b, tries=8):
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(URL, headers={"Range": f"bytes={a}-{b - 1}"}), timeout=60) as r:
                d = r.read()
            if len(d) == b - a: return d
        except Exception as e: print("retry", a, e, file=sys.stderr)
        time.sleep(2 ** k)
    raise SystemExit("download failed")
size = int(urllib.request.urlopen(urllib.request.Request(URL, method="HEAD")).headers["Content-Length"])
def blob_len(b, i):                     # total length of the blob that starts at i
    n = struct.unpack(">I", b[i:i + 4])[0]; h = b[i + 4:i + 4 + n]; j = h.index(b"\x18", 2 + h[1]) + 1; v = s = 0
    while True:
        v |= (h[j] & 127) << s; s += 7
        if h[j] < 128: break
        j += 1
    return 4 + n + v
first = get(0, 1 << 20); HEADER = first[:blob_len(first, 0)]
def block_at(off):
    """-> (offset of the first whole block at or after off, type, first id)"""
    b = get(off, min(size, off + (6 << 20)))
    for m in re.finditer(rb"\x00\x00\x00.\x0a\x07OSMData", b, re.S):
        i = m.start(); L = blob_len(b, i)
        if i + L > len(b): break
        with tempfile.NamedTemporaryFile(suffix=".osm.pbf") as t:
            t.write(HEADER + b[i:i + L]); t.flush()
            for o in osmium.FileProcessor(t.name): return off + i, o.type_str(), o.id
def find_node(node):
    lo, hi = len(HEADER), size - (8 << 20)
    while hi - lo > (4 << 20):
        mid = (lo + hi) // 2; o, t, i = block_at(mid)
        if t == "n" and i <= node: lo = mid
        else: hi = mid
    return block_at(max(len(HEADER), lo - (8 << 20)))[0]
def trimmed(path, first_id):
    """Blocks of a saved extract, without nodes that the planet stream will repeat (osmium needs sorted ids)."""
    with tempfile.TemporaryDirectory() as d:
        with osmium.SimpleWriter(d + "/t.osm.pbf") as w:
            for o in osmium.FileProcessor(path, osmium.osm.NODE):
                if o.id >= first_id: break
                w.add_node(o)
        b = open(d + "/t.osm.pbf", "rb").read()
    return b[blob_len(b, 0):]
if __name__ == "__main__":
    p = argparse.ArgumentParser(); p.add_argument("--from-node", type=int); p.add_argument("--after"); a = p.parse_args()
    start = find_node(a.from_node) if a.from_node else 0
    print(f"from byte {start / 1e9:.1f} GB of {size / 1e9:.1f} GB", file=sys.stderr)
    out = sys.stdout.buffer
    if start:
        out.write(HEADER)
        if a.after:
            out.write(trimmed(a.after, block_at(start)[2]))
    with ThreadPoolExecutor(AHEAD) as ex:
        q, pos = collections.deque(), start
        while pos < size or q:
            while pos < size and len(q) < AHEAD: q.append(ex.submit(get, pos, min(size, pos + CHUNK))); pos += CHUNK
            out.write(q.popleft().result())
