#!/usr/bin/env bash
# Fetch the MYRAA 3D character assets (Evelyn model + textures).
# They ship as a release asset because they are too large for the git history.
set -euo pipefail

URL="https://github.com/agra-aarav15/MYRAA/releases/download/v1.0.0/myraa-evelyn-character.zip"
DEST="assets/characters"

if [ -f "$DEST/evelyn/model.pmx" ]; then
  echo "Character assets already present in $DEST/evelyn — nothing to do."
  exit 0
fi

mkdir -p "$DEST"
TMP="$(mktemp -d)"
echo "Downloading $URL"
curl -fsSL -o "$TMP/evelyn.zip" "$URL"

# unzip is not installed on GitHub's Windows runners, so fall back to Python.
if command -v unzip >/dev/null 2>&1; then
  unzip -q -o "$TMP/evelyn.zip" -d "$DEST"
else
  python -c "import zipfile,sys; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])" "$TMP/evelyn.zip" "$DEST"
fi

rm -rf "$TMP"
echo "Character assets unpacked into $DEST/evelyn"
