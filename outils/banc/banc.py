import os, sys  # les chemins partent du dépôt
# Banc d'essai : ouvre le vrai index.html, remplace juste Three.js par la maquette locale.
import sys, base64, json
from playwright.sync_api import sync_playwright
import os
ICI=os.path.dirname(os.path.abspath(__file__))
RACINE=os.environ.get("RACINE",os.path.abspath(os.path.join(ICI,"..","..")))  # le dépôt : index.html pis js/
THREE=os.environ.get("THREE_JS",os.path.join(ICI,"three-maquette.js"))  # la maquette de Three.js r128; THREE_JS=un vrai three.min.js r128 pour dessiner avec le vrai
SORTIE=os.environ.get("SORTIE","/tmp/lasnier-essai"); os.makedirs(SORTIE,exist_ok=True)  # les captures, jamais dans le dépôt
class Banc:
    def __init__(s, w=844, h=390, dpr=1, mobile=True, fige=True, init=None):
        s.p=sync_playwright().start()
        s.b=s.p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--allow-file-access-from-files","--autoplay-policy=no-user-gesture-required","--disable-background-networking","--disable-component-update","--no-first-run","--disable-sync","--disable-features=OptimizationHints,MediaRouter,Translate"])
        s.c=s.b.new_context(viewport={"width":w,"height":h},device_scale_factor=dpr,has_touch=mobile,is_mobile=mobile)
        s.pg=s.c.new_page(); s.err=[]; s.tous=[]  # tous : toutes les erreurs depuis l'ouverture (dit() vide juste err)
        s.pg.on("console",lambda m: s.err.append(m.type+": "+m.text[:300]) if m.type in("error","warning") and "GL Driver" not in m.text and "ERR_" not in m.text else None)
        s.pg.on("pageerror",lambda e: s.err.append("PAGE "+str(e)+"\n"+(e.stack or "")[:900]))
        s.pg.route("**/three.min.js",lambda r: r.fulfill(path=THREE,content_type="text/javascript"))
        s.pg.route("**/fonts.g*/**",lambda r: r.abort())
        if init: s.pg.add_init_script(init)
        if fige: s.pg.add_init_script("window.__fige=true; const _raf=window.requestAnimationFrame.bind(window); window.requestAnimationFrame=(f)=>window.__fige?0:_raf(f);")
        s.pg.goto("file://" + os.path.abspath(os.path.join(RACINE, "index.html")))
        try:
            s.pg.wait_for_function(
                "() => !!window.Jeu && !!window.Jeu.essai && "
                "typeof window.Jeu.essai.fige === 'function' && !!window.Jeu.essai.kart && "
                "typeof window.Jeu.essai.kart.dessine === 'function'",
                timeout=60000,
                polling=150,
            )
        except Exception as e:
            # Garder le vrai message d'erreur du navigateur : sans ça, on sait juste que
            # l'initialisation a échoué, pas quel script ou quelle étape l'a fait planter.
            try:
                diag=s.pg.evaluate("""() => ({
                  titre: document.title,
                  message: document.getElementById('ch-mot')?.textContent || null,
                  chargement: document.getElementById('chargement')?.className || null,
                  scripts: Array.from(document.scripts, x => x.src || '[inline]'),
                  three: window.THREE?.REVISION || null,
                  jeu: typeof window.Jeu,
                  essai: typeof window.Jeu?.essai,
                  fige: typeof window.Jeu?.essai?.fige,
                  kart: typeof window.Jeu?.essai?.kart,
                  dessineKart: typeof window.Jeu?.essai?.kart?.dessine,
                  rendu: typeof window.Jeu?.essai?.rendu,
                  scene: typeof window.Jeu?.essai?.scene,
                  canvas: !!document.querySelector('#scene canvas'),
                  etat: window.Jeu?.essai?.etat ?? null,
                  pret: document.readyState
                })""")
            except Exception as de:
                diag={"diagnostic_impossible":str(de)}
            erreurs=list(s.err)
            s.fin()
            raise RuntimeError("Le jeu ne s'est pas initialisé dans le banc : " + str(e)[:250] +
                               " | diagnostic=" + json.dumps(diag, ensure_ascii=False) +
                               " | navigateur=" + " || ".join(erreurs[:12])) from e
        s.dit()
    def dit(s):
        if s.err: print("\\n".join(s.err[:8])); s.tous += s.err; s.err.clear()
    def js(s,e): return s.pg.evaluate(e)
    def photo(s,nom,dessine=True):
        if dessine: s.js("()=>Jeu.essai.dessine()")
        s.pg.screenshot(path=os.path.join(SORTIE,f"{nom}.jpg"),type="jpeg",quality=85); s.dit()
    def fin(s): s.b.close(); s.p.stop()
