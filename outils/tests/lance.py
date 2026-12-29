#!/usr/bin/env python3
"""Lance les essais des outils de contrôle. Les essais sans le banc roulent en quelques secondes; « --banc » ajoute ceux qui
ouvrent le jeu dans le banc (plus longs).
    python3 outils/tests/lance.py           les essais rapides
    python3 outils/tests/lance.py --banc    plus les essais dans le banc
"""
import os, sys, glob, importlib.util, traceback, time

ICI = os.path.dirname(os.path.abspath(__file__))


def main():
    banc = "--banc" in sys.argv
    ok, rate, t0 = 0, [], time.time()
    for p in sorted(glob.glob(os.path.join(ICI, "test_*.py"))):
        spec = importlib.util.spec_from_file_location(os.path.basename(p)[:-3], p)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        for nom in sorted(n for n in dir(mod) if n.startswith("test_") or (banc and n.startswith("banc_"))):
            print(f"  essai {os.path.basename(p)} {nom}", flush=True)
            try:
                getattr(mod, nom)()
                ok += 1
                print(f"  ok   {os.path.basename(p)} {nom}", flush=True)
            except Exception:
                rate.append(f"{os.path.basename(p)} {nom}")
                print(f"  RATÉ {os.path.basename(p)} {nom}\n" + traceback.format_exc(limit=3), flush=True)
    print(f"{ok} réussis, {len(rate)} ratés ({round(time.time() - t0)} s)")
    return 1 if rate else 0


if __name__ == "__main__":
    sys.exit(main())
