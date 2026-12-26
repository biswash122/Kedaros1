#!/usr/bin/env bash
set -euo pipefail

# KEDAR OS — Step 8: Build Uncompressed Android bootanimation.zip
BOOT_DIR="${1:-kedar-os/boot}"
OUT_ZIP="$BOOT_DIR/bootanimation.zip"

if ! command -v zip >/dev/null 2>&1; then
  echo "ERROR: zip command is required." >&2
  exit 2
fi

if [ ! -f "$BOOT_DIR/desc.txt" ] || [ ! -d "$BOOT_DIR/part0" ]; then
  echo "ERROR: Expected desc.txt and part0/ PNG frames inside $BOOT_DIR" >&2
  exit 1
fi

rm -f "$OUT_ZIP"
(
  cd "$BOOT_DIR"
  if [ -d "part1" ]; then
    zip -0qry "$OUT_ZIP" desc.txt part0 part1
  else
    zip -0qry "$OUT_ZIP" desc.txt part0
  fi
)

ls -lh "$OUT_ZIP"
echo "Created uncompressed bootanimation.zip."
