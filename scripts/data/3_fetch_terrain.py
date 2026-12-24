"""Elevation tiles (Terrarium encoding) from the AWS Terrain Tiles open dataset.
Rounded to whole metres and saved as lossless WebP so they can be committed."""
import io, math, urllib.request
import numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
from common import ROOT

URL = "https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png"
OUT = ROOT / "public" / "terrain"
def tx(lon, z): return int((lon + 180) / 360 * 2**z)
def ty(lat, z): return int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * 2**z)
want = set()
for w, s, e, n in [(99.55, 0.80, 119.40, 7.50)]:      # one box, so the map never asks for a missing tile
    for z in range(4, 10):
        for x in range(tx(w, z), tx(e, z) + 1):
            for y in range(ty(n, z), ty(s, z) + 1): want.add((z, x, y))
def get(t):
    z, x, y = t
    a = np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(URL.format(z=z, x=x, y=y)).read())).convert("RGB")).copy()
    a[:, :, 2] = 0                          # drop fractions of a metre
    sea = a[:, :, 0].astype(int) * 256 + a[:, :, 1] < 32768
    a[sea] = (128, 0, 0)                    # flatten the sea bed to 0 m
    p = OUT / str(z) / str(x); p.mkdir(parents=True, exist_ok=True)
    Image.fromarray(a).save(p / f"{y}.webp", lossless=True, method=6)
with ThreadPoolExecutor(12) as ex: list(ex.map(get, sorted(want)))
print(len(want), "tiles")
