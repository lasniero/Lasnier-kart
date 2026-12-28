import os, sys  # les chemins partent du dépôt
# Banc d'essai : ouvre le vrai index.html, remplace juste Three.js par la maquette locale.
import sys, base64, json
from playwright.sync_api import sync_playwright
import os
ICI=os.path.dirname(os.path.abspath(__file__))
RACINE=os.environ.get("RACINE",os.path.abspath(os.path.join(ICI,"..","..")))  # le dépôt : index.html pis js/
SORTIE=os.environ.get("SORTIE","/tmp/lasnier-essai"); os.makedirs(SORTIE,exist_ok=True)  # les captures, jamais dans le dépôt
class Banc:
    def __init__(s, w=844, h=390, dpr=1, mobile=True, fige=True, init=None):
        s.p=sync_playwright().start()
        s.b=s.p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--allow-file-access-from-files","--autoplay-policy=no-user-gesture-required","--disable-background-networking","--disable-component-update","--no-first-run","--disable-sync","--disable-features=OptimizationHints,MediaRouter,Translate"])
        s.c=s.b.new_context(viewport={"width":w,"height":h},device_scale_factor=dpr,has_touch=mobile,is_mobile=mobile)
        s.pg=s.c.new_page(); s.err=[]
        s.pg.on("console",lambda m: s.err.append(m.type+": "+m.text[:300]) if m.type in("error","warning") and "GL Driver" not in m.text and "ERR_" not in m.text else None)
        s.pg.on("pageerror",lambda e: s.err.append("PAGE "+str(e)+"\n"+(e.stack or "")[:900]))
        s.pg.route("**/three.min.js",lambda r: r.fulfill(path=os.path.join(ICI,"..","banc","three-maquette.js"),content_type="text/javascript"))
        s.pg.route("**/fonts.g*/**",lambda r: r.abort())
        _o=open(RACINE+"/js/outils.js",encoding="utf-8").read()+"\n;Chantier.lache = () => {}; // (banc de mesure seulement : on garde la géométrie du côté du téléphone pour la compter)\n"
        s.pg.route("**/js/outils.js",lambda r: r.fulfill(body=_o,content_type="text/javascript"))
        if init: s.pg.add_init_script(init)
        if fige: s.pg.add_init_script("window.__fige=true; const _raf=window.requestAnimationFrame.bind(window); window.requestAnimationFrame=(f)=>window.__fige?0:_raf(f);")
        s.pg.goto("file://"+RACINE+"/index.html")
        try: s.pg.wait_for_function("()=>{const t=document.getElementById('titre'),c=document.getElementById('chargement');return !t.classList.contains('cache')||c.classList.contains('panne')}",timeout=60000,polling=150)
        except Exception as e: print("PAS PRET",str(e)[:150])
        s.dit()
    def dit(s):
        if s.err: print("\n".join(s.err[:8])); s.err.clear()
    def js(s,e): return s.pg.evaluate(e)
    def photo(s,nom,dessine=True):
        if dessine: s.js("()=>Jeu.essai.dessine()")
        s.pg.screenshot(path=os.path.join(SORTIE,f"{nom}.jpg"),type="jpeg",quality=85); s.dit()
    def fin(s): s.b.close(); s.p.stop()
