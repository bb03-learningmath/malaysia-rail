"""Population inputs.
- DOSM district population (OpenDOSM, CC BY 4.0): official totals.
- High Resolution Settlement Layer v1.5 (Meta and CIESIN, CC BY 4.0): modelled
  30 m population, used only to spread the official totals inside each district.
  Summed here to a 15 arc-second (~460 m) grid.
"""
import math, urllib.request
import numpy as np, rasterio
from concurrent.futures import ThreadPoolExecutor
from rasterio.windows import from_bounds
from common import RAW, BBOX

urllib.request.urlretrieve(
    "https://storage.dosm.gov.my/population/population_district.parquet",
    RAW / "population_district.parquet")

B = "https://dataforgood-fb-data.s3.amazonaws.com/"
CELL = 15 / 3600
STEP = 0.6   # read in 0.6 degree squares
# The dataset's own index of its newest tiles (older revisions overlap, so never add tiles up).
LATEST = "/vsicurl/" + B + "hrsl-cogs/hrsl_general/hrsl_general-latest.vrt"

def strip(job):
    w, s, e, n = job
    with rasterio.open(LATEST) as d:
        bw, bs, be, bn = max(w, d.bounds.left), max(s, d.bounds.bottom), min(e, d.bounds.right), min(n, d.bounds.top)
        if bw >= be or bs >= bn: return None
        a = d.read(1, window=from_bounds(bw, bs, be, bn, d.transform), boundless=False)
        a = np.where(np.isfinite(a) & (a > 0), a, 0)
        r, c = np.nonzero(a)
        res = d.transform.a
        return bw + (c + .5) * res, bn - (r + .5) * res, a[r, c].astype("f8")

for name, (w, s, e, n) in BBOX.items():
    nx, ny = round((e - w) / CELL), round((n - s) / CELL)
    grid = np.zeros((ny, nx))
    jobs = [(w + i * STEP, y, min(e, w + (i + 1) * STEP), min(n, y + STEP))
            for i in range(math.ceil((e - w) / STEP))
            for y in np.arange(s, n, STEP)]
    with ThreadPoolExecutor(12) as ex:
        for r in ex.map(strip, jobs):
            if r is None: continue
            x, y, v = r
            i = np.clip(((n - y) / CELL).astype(int), 0, ny - 1)
            j = np.clip(((x - w) / CELL).astype(int), 0, nx - 1)
            np.add.at(grid, (i, j), v)
    print(name, grid.shape, "total", grid.sum())
    np.savez_compressed(RAW / f"hrsl_{name}.npz", grid=grid.astype("f4"), west=w, north=n, cell=CELL)
