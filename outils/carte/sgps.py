import os, sys  # les chemins partent du dépôt
# (s, lat) du repère de Monk -> GPS : python3 sgps.py s,lat [s,lat ...]
import sys, json, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "banc"))
from banc import Banc
pts = [list(map(float, a.split(","))) for a in sys.argv[1:]]
b = Banc(w=400, h=300, mobile=False); b.js("()=>Jeu.essai.fige()")
r = b.js(f"""()=>{{ const P={json.dumps(pts)}; return P.map(([s,l])=>{{ const p=Trajet.point(s,l); return [s,l,p.x,p.z]; }}); }}""")
R = math.pi/180; LAT0, LON0 = 45.4575, -73.5955
KY = 111132.95 - 559.85*math.cos(2*LAT0*R) + 1.175*math.cos(4*LAT0*R)
KX = 111412.84*math.cos(LAT0*R) - 93.5*math.cos(3*LAT0*R)
for s, l, x, z in r: print(s, l, "%.7f,%.7f" % (LAT0 - z/KY, LON0 + x/KX))
b.fin()
