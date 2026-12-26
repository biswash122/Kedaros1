#!/usr/bin/env bash
set -euo pipefail

# KEDAR OS — Step 1: Verify Source ISO Integrity (Strictly Read-Only)
ISO_PATH="${1:-/storage/emulated/0/Download/Bliss-v11.13--OFFICIAL-20201113-1525_x86_64_k-k4.19.122-ax86-ga-rmi_m-20.1.0-llvm90_dgc-t3_gms_intelhd.iso}"
REPORT_DIR="${2:-$HOME/KEDAR-OS-BUILD/reports}"
mkdir -p "$REPORT_DIR"

if [ ! -f "$ISO_PATH" ]; then
  echo "ERROR: Source ISO not found at: $ISO_PATH" >&2
  exit 1
fi

REF_SHA="8be22c015664f9b4d5209dcf81ae3e7735e727fb14599ccc31b08b7d61f83064"
ACTUAL_SHA="$(sha256sum "$ISO_PATH" | awk '{print $1}')"
OUT="$REPORT_DIR/01_iso_verification.txt"
{
  echo "=== KEDAR OS SOURCE ISO VERIFICATION ==="
  echo "Timestamp: $(date -u '+%Y-%m-%dT%H:%M:%SZ')"
  echo "ISO Path: $ISO_PATH"
  ls -lh "$ISO_PATH"
  echo "Actual SHA-256:    $ACTUAL_SHA"
  echo "Reference SHA-256: $REF_SHA (unverified reference)"
  if [ "$ACTUAL_SHA" = "$REF_SHA" ]; then
    echo "Reference Match:   MATCH"
  else
    echo "Reference Match:   MISMATCH (verify source ISO before building)"
  fi
} | tee "$OUT"

echo "Saved read-only verification report: $OUT"
