#!/usr/bin/env bash
# GÖZ — construit les paquets pour Firefox et pour Chrome / Edge / Brave / Opera.
# Usage : ./scripts/build.sh
# Résultats dans dist/ :
#   dist/goz-0.1.0-firefox.xpi  (Manifest V2, Firefox)
#   dist/goz-0.1.0-chrome.zip   (Manifest V3, Chromium)
#   dist/chrome/                (dossier prêt pour « Charger l'extension non empaquetée »)
#   dist/firefox/               (dossier source Firefox, pour about:debugging)

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC="$ROOT/goz"
OUT="$ROOT/dist"
VERSION="0.1.0"
FILES=(background.js collect.js i18n.js report.js popup.html popup.js popup.css options.html options.js options.css icons _locales)

mkdir -p "$OUT"
rm -rf "$OUT/chrome" "$OUT/firefox" "$OUT/goz-$VERSION-firefox.xpi" "$OUT/goz-$VERSION-chrome.zip"

# --- Firefox (MV2) ---
mkdir -p "$OUT/firefox"
cp "$SRC/manifest.json" "$OUT/firefox/"
for f in "${FILES[@]}"; do cp -r "$SRC/$f" "$OUT/firefox/"; done
( cd "$OUT/firefox" && zip -qr "../goz-$VERSION-firefox.xpi" . -x ".*" )

# --- Chrome / Edge / Brave / Opera (MV3) ---
mkdir -p "$OUT/chrome"
cp "$SRC/manifest.chrome.json" "$OUT/chrome/manifest.json"
for f in "${FILES[@]}"; do cp -r "$SRC/$f" "$OUT/chrome/"; done
( cd "$OUT/chrome" && zip -qr "../goz-$VERSION-chrome.zip" . -x ".*" )

echo "Construit :"
echo "  $OUT/goz-$VERSION-firefox.xpi"
echo "  $OUT/goz-$VERSION-chrome.zip"
echo "  $OUT/firefox/  (charger goz/manifest.json dans about:debugging)"
echo "  $OUT/chrome/   (charger ce dossier dans chrome://extensions, mode développeur)"
