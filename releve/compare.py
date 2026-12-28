import os, sys  # les chemins partent du dépôt
# Côte à côte : l'image Street View (à g.) pis le jeu vu de la même place (à dr.).
# python3 compare.py sortie lat,lon,yaw,image[,d[,pitch]] ...   (yaw : degrés depuis le nord, horaire; FOV 90° en largeur)
# fov : le champ horizontal en degrés (90 pour les vignettes; 106,26 pour une capture de Google Maps « 90y »)
# pitch : comme dans l'adresse de la vignette Street View (positif = vers le bas; 6 par défaut). (28 déc. 2026 : c'était à l'envers avant.)
# d : la caméra est replacée à d m de la première façade que le regard frappe (règle « calage » : le GPS de Street View se trompe)
import sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "outils", "banc"))
from banc import Banc
from PIL import Image
out = sys.argv[1]; vues = [v.split(",") for v in sys.argv[2:]]
b = Banc(w=800, h=600, mobile=False); b.js("()=>Jeu.essai.fige()")
b.js("()=>{for(const id of ['titre','survol','hud','manettes','legende','bulles','compte','credits','fin']){const e=document.getElementById(id); if(e) e.style.display='none';} document.querySelectorAll('.credits,#credits,button').forEach(e=>e.style.display='none');}")
planches = []
for i, v in enumerate(vues):
    la, lo, yw, img = float(v[0]), float(v[1]), float(v[2]), v[3]; d = float(v[4]) if len(v) > 4 else 0; pt = float(v[5]) if len(v) > 5 else 6; fh = float(v[6]) if len(v) > 6 else 90
    b.js(f"""()=>{{ const J=Jeu.essai, c=J.camera, g=NOUV.G({la},{lo}), r={yw}*Math.PI/180, p=-({pt})*Math.PI/180, sx=Math.sin(r), sz=-Math.cos(r);
      if ({d} > 0) {{ let best=1e9; for (const bt of NOUV.BAT) {{ const P=bt.pts[0], Q=bt.pts[1], ex=Q[0]-P[0], ez=Q[1]-P[1], den=sx*ez-sz*ex; if (Math.abs(den)<1e-6) continue;
          const t=((P[0]-g[0])*ez-(P[1]-g[1])*ex)/den, u=((P[0]-g[0])*sz-(P[1]-g[1])*sx)/den; if (t>0 && u>=-.05 && u<=1.05 && t<best) best=t; }}
        if (best<1e8) {{ g[0]+=sx*(best-{d}); g[1]+=sz*(best-{d}); }} }}
      const place=()=>{{ c.fov=2*Math.atan(Math.tan({fh}*Math.PI/360)*600/800)*180/Math.PI; c.aspect=800/600; c.updateProjectionMatrix();
        c.position.set(g[0],2.5,g[1]); c.lookAt(g[0]+Math.sin(r)*10, 2.5+Math.tan(p)*10, g[1]-Math.cos(r)*10); c.updateMatrixWorld(true); }};
      J.ville.arbresVus && J.ville.arbresVus({{x:g[0],y:2.5,z:g[1]}}); place(); J.dessine(); place(); J.rendu.render(J.scene, c); }}""")
    b.photo(f"cmp_{i}", dessine=False)
    sv = Image.open(img).convert("RGB").resize((800, 600)); jeu = Image.open(os.path.join(os.environ.get("SORTIE", "/tmp/lasnier-essai"), f"cmp_{i}.jpg")).convert("RGB").resize((800, 600))
    pl = Image.new("RGB", (1600, 600)); pl.paste(sv, (0, 0)); pl.paste(jeu, (800, 0)); planches.append(pl.resize((1000, 375)))
tout = Image.new("RGB", (1000, 375 * len(planches)))
for i, pl in enumerate(planches): tout.paste(pl, (0, 375 * i))
tout.save(out, quality=80); print("erreurs :", len(b.err)); b.dit(); b.fin()
