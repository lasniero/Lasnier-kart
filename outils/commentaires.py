# Règle 7 du prompt : jamais de commentaire « // » au milieu d'une ligne qui cache du code. Sort avec 1 si on en trouve.
import re, sys, glob
mauvais = 0
for f in sorted(glob.glob(sys.argv[1] + '/*.js')):
    for i, l in enumerate(open(f, encoding='utf-8').read().split('\n'), 1):
        j = l.find('//')
        while j >= 0 and l[max(0, j - 1)] == ':': j = l.find('//', j + 2)  # les adresses http://
        if j <= 0 or not l[:j].strip(): continue
        c = l[j + 2:]
        if re.search(r'(\bthis\.[a-zA-Z]+(\.[a-zA-Z]+)*\s*(=|\()|\b[a-zA-Z_]+\.(set|push|add|boite|quad|cyl|panneau|tige)\()[^)]*\)\s*;', c):
            print(f"{f.split('/')[-1]}:{i} : du code après un // : {c.strip()[:120]}"); mauvais += 1
print("commentaires :", "correct" if not mauvais else f"{mauvais} problème(s)"); sys.exit(1 if mauvais else 0)
