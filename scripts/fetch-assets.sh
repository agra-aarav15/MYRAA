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
unzip -q -o "$TMP/evelyn.zip" -d "$DEST"
rm -rf "$TMP"
echo "Character assets unpacked into $DEST/evelyn"
