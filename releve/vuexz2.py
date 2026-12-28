import os, sys  # les chemins partent du dépôt
# Une vue du jeu en (x, z) du monde, rendue comme compare.py : python3 vuexz2.py sortie.jpg x,y,z,x2,y2,z2[,fov[,w,h]] ...
import sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "outils", "banc"))
from banc import Banc
from PIL import Image
out = sys.argv[1]; vues = [list(map(float, v.split(","))) for v in sys.argv[2:]]
W = int(vues[0][7]) if len(vues[0]) > 8 else 800; H = int(vues[0][8]) if len(vues[0]) > 8 else 500
b = Banc(w=W, h=H, mobile=False); b.js("()=>Jeu.essai.fige()")
b.js("()=>{for(const id of ['titre','survol','hud','manettes','legende','bulles','compte','credits','fin']){const e=document.getElementById(id); if(e) e.style.display='none';} document.querySelectorAll('.credits,#credits,button').forEach(e=>e.style.display='none');}")
ims = []
for i, v in enumerate(vues):
    x, y, z, x2, y2, z2 = v[:6]; fov = v[6] if len(v) > 6 else 50
    b.js(f"""()=>{{ const J=Jeu.essai, c=J.camera; const place=()=>{{ c.fov={fov}; c.aspect={W}/{H}; c.updateProjectionMatrix(); c.position.set({x},{y},{z}); c.lookAt({x2},{y2},{z2}); c.updateMatrixWorld(true); }};
      J.ville.arbresVus && J.ville.arbresVus({{x:{x},y:{y},z:{z}}}); place(); J.dessine(); place(); J.rendu.render(J.scene, c); }}""")
    b.photo(f"vx_{i}", dessine=False); ims.append(Image.open(os.path.join(os.environ.get("SORTIE", "/tmp/lasnier-essai"), f"vx_{i}.jpg")).convert("RGB"))
tout = Image.new("RGB", (W, H * len(ims)))
for i, im in enumerate(ims): tout.paste(im, (0, H * i))
tout.save(out, quality=78); print("erreurs :", len(b.err)); b.dit(); b.fin()
