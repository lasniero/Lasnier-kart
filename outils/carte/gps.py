import os, sys  # les chemins partent du dépôt
# GPS -> (s, lat) du repère de Monk : python3 gps.py lat,lon [lat,lon ...]
import sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "banc"))
from banc import Banc
pts = [list(map(float, a.split(","))) for a in sys.argv[1:]]
b = Banc(w=400, h=300, mobile=False); b.js("()=>Jeu.essai.fige()")
r = b.js(f"""()=>{{ const P={json.dumps(pts)}; return P.map(([la,lo])=>{{ const g=NOUV.G(la,lo), q=Trajet.projette(g[0],g[1]); return [la,lo,+g[0].toFixed(2),+g[1].toFixed(2),+q.s.toFixed(2),+q.lat.toFixed(2)]; }}); }}""")
for x in r: print(x)
b.fin()
