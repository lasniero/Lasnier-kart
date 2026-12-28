import os, sys  # les chemins partent du dépôt
# Les contours des maisons du jeu dessinés PAR-DESSUS l'image Street View (pour lire les hauteurs pis les places).
# python3 contours.py sortie lat,lon,yaw,image[,pitch[,fov]] ...  (pitch comme Street View : positif = vers le bas; fov horizontal)
import sys, math, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "outils", "banc"))
from banc import Banc
from PIL import Image, ImageDraw, ImageFont
out = sys.argv[1]; vues = [v.split(",") for v in sys.argv[2:]]
b = Banc(w=800, h=600, mobile=False); b.js("()=>Jeu.essai.fige()")
planches = []
for v in vues:
    la, lo, yw, img = float(v[0]), float(v[1]), float(v[2]), v[3]; pt = float(v[4]) if len(v) > 4 else 6; fh = float(v[5]) if len(v) > 5 else 90
    r = b.js(f"""()=>{{ const J=Jeu.essai, c=J.camera, g=NOUV.G({la},{lo}), r={yw}*Math.PI/180, p=-({pt})*Math.PI/180;
      c.fov=2*Math.atan(Math.tan({fh}*Math.PI/360)*600/800)*180/Math.PI; c.aspect=800/600; c.updateProjectionMatrix();
      c.position.set(g[0],2.5,g[1]); c.lookAt(g[0]+Math.sin(r)*10, 2.5+Math.tan(p)*10, g[1]-Math.cos(r)*10); c.updateMatrixWorld(true);
      const V=c.matrixWorldInverse.elements, Pm=c.projectionMatrix.elements;
      const pr=(x,y,z)=>{{ const cx=V[0]*x+V[4]*y+V[8]*z+V[12], cy=V[1]*x+V[5]*y+V[9]*z+V[13], cz=V[2]*x+V[6]*y+V[10]*z+V[14];
        if (cz > -0.3) return null; const px=Pm[0]*cx+Pm[8]*cz, py=Pm[5]*cy+Pm[9]*cz, w=-cz; return [400+400*px/w, 300-300*py/w, -cz]; }};
      const out=[]; for (const bt of NOUV.BAT) {{ const F=FACADES[bt.id]; const H=F&&F.H?F.H:7.5; const [P,Q]=bt.pts; const mx=P[0]*.75+Q[0]*.25, mz=P[1]*.75+Q[1]*.25, tics=[]; for (let h=3; h<=11.01; h+=.5) {{ const q=pr(mx,h,mz); if (q) tics.push([h,q[0],q[1]]); }}
        const a=pr(P[0],.15,P[1]), bb=pr(Q[0],.15,Q[1]), at=pr(P[0],H,P[1]), bt2=pr(Q[0],H,Q[1]);
        if (!a||!bb||!at||!bt2) continue; if (Math.max(a[0],bb[0])<0||Math.min(a[0],bb[0])>800) continue; out.push([bt.id, a, bb, at, bt2, +H.toFixed(2), tics]); }}
      return out; }}""")
    sv = Image.open(img).convert("RGB").resize((800, 600)); d = ImageDraw.Draw(sv)
    for y in range(0, 600, 50): d.line([(0, y), (12, y)], fill=(255, 255, 0)); d.text((14, y - 6), str(y), fill=(255, 255, 0))
    cols = [(0, 255, 255), (255, 80, 255), (120, 255, 80), (255, 200, 0)]
    for i, (id_, a, bb, at, bt2, H, tics) in enumerate(r):
        cl = cols[i % 4]; d.line([tuple(a[:2]), tuple(bb[:2]), tuple(bt2[:2]), tuple(at[:2]), tuple(a[:2])], fill=cl, width=2)
        for h, tx, ty in tics:
            lg = 10 if abs(h - round(h)) < .01 else 5; d.line([(tx - lg, ty), (tx + lg, ty)], fill=cl, width=1)
            if abs(h - round(h)) < .01: d.text((tx + 12, ty - 6), str(int(round(h))), fill=cl)
        mx = (at[0] + bt2[0]) / 2; d.text((max(2, min(740, mx - 30)), max(2, min(585, (at[1] + bt2[1]) / 2 - 14))), f"{str(id_)[-3:]} H{H}", fill=cl)
    planches.append(sv)
W, Hh = 640, 480; tout = Image.new("RGB", (W, Hh * len(planches)))
for i, pl in enumerate(planches): tout.paste(pl.resize((W, Hh)), (0, Hh * i))
tout.save(out, quality=85); print("vues", len(planches)); b.fin()
