#!/bin/bash
# Rebâtit le dossier de livraison à partir de /home/claude/monk, pis le zip.
set -e
L=/home/claude/livraison/lasnier-kart-monk; M=/home/claude/monk
python3 /home/claude/outils_patch/commentaires.py "$M/js" # règle 7 : pas de code caché derrière un « // » (ça arrête la livraison)
rm -rf "$L"; mkdir -p "$L/js"
cp "$M/index.html" "$M/manifest.json" "$M/icone-180.png" "$M/icone-512.png" "$L/"
for f in $(grep -o 'const JEU = \[[^]]*\]' "$M/index.html" | grep -o '"[a-z0-9]*"' | tr -d '"'); do cp "$M/js/$f.js" "$L/js/"; done
cp /home/claude/outils_patch/README.md "$L/README.md"; cp /home/claude/outils_patch/REGLES.md "$L/REGLES.md"
cd /home/claude/livraison && rm -f lasnier-kart-monk.zip && zip -qr lasnier-kart-monk.zip lasnier-kart-monk && ls -la "$L" "$L/js" | awk '{print $5, $9}' | tail -n +2
