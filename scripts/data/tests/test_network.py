"""Run: python3 scripts/data/tests/test_network.py"""
import sys, pathlib, importlib.util
D = pathlib.Path(__file__).resolve().parents[1]; sys.path.insert(0, str(D))
src = (D / "4_build_network.py").read_text().replace("\nmain()\n", "\n")
g = {"__name__": "net"}; exec(compile(src, "net", "exec"), g)
K = 111320 * 0.9978
def way(i, pts, **t): return dict(id=i, type="rail", status="open", t=t, pts=[(f"{x:.6f},{y:.6f}", x, y) for x, y in pts])
m = 1 / 111000
L = [102 + k * .01 for k in range(21)]                                     # 22 km, two tracks 10 m apart
a = way(1, [(x, 3.0) for x in L]); b = way(2, [(102.0, 3.0)] + [(x, 3.0 + 10 * m) for x in L[1:-1]] + [(L[-1], 3.0)])
br = way(3, [(L[10], 3.0), (L[10] + .001, 3.0008), (L[10] + .02, 3.03), (L[10] + .02, 3.08)])   # branch, about 9 km
lines, pos = [], {}
g["collapse"]([a, b, br], pos, 38, 900, lines)
assert len(lines) == 2, [round(l.length) for l in lines]
assert abs(lines[0].length - 22200) < 300, lines[0].length
coords, cuts, _ = g["resolve_junctions"](lines, 75)
assert sum(len(c) for c in cuts.values()) == 1, cuts                       # one junction, on the main line
print("network maths ok: one main line, one branch, one junction")
