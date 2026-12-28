#!/bin/bash
# Rebâtit le dossier de livraison à partir du dépôt (ou de $M), pis le zip.
set -e
R="$(cd "$(dirname "$0")/.." && pwd)"; M="${M:-$R}"; L="${L:-/tmp/livraison/lasnier-kart-monk}"
python3 "$R/outils/commentaires.py" "$M/js" # règle 7 : pas de code caché derrière un « // » (ça arrête la livraison)
rm -rf "$L"; mkdir -p "$L/js"
cp "$M/index.html" "$M/manifest.json" "$M/icone-180.png" "$M/icone-512.png" "$L/"
for f in $(grep -o 'const JEU = \[[^]]*\]' "$M/index.html" | grep -o '"[a-z0-9]*"' | tr -d '"'); do cp "$M/js/$f.js" "$L/js/"; done
cp "$R/README.md" "$L/README.md"; cp "$R/REGLES.md" "$L/REGLES.md"
mkdir -p "$(dirname "$L")" && cd "$(dirname "$L")" && rm -f lasnier-kart-monk.zip && zip -qr lasnier-kart-monk.zip lasnier-kart-monk && ls -la "$L" "$L/js" | awk '{print $5, $9}' | tail -n +2
