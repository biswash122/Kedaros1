#!/usr/bin/env bash
set -euo pipefail

# KEDAR OS — Step 6: Hybrid UEFI/BIOS ISO Mastering from ACTUAL Detected Source ISO Boot Layout
# Never assumes efi.img is at the ISO root. Never labels output as "bootable" before validation & hardware testing.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORK_DIR="${1:-$HOME/KEDAR-OS-BUILD}"
ISO_ROOT="$WORK_DIR/working/iso_root"
LAYOUT_ENV="$WORK_DIR/working/boot_layout.env"
OUT_ISO="$WORK_DIR/output/KEDAR-OS-Ultimate-Gaming-Edition-1.0-x86_64.iso"
LOG_FILE="$WORK_DIR/reports/build_iso.log"

if ! command -v xorriso >/dev/null 2>&1; then
  echo "ERROR: xorriso is missing. Install via: sudo apt install xorriso" >&2
  exit 2
fi

if [ ! -f "$LAYOUT_ENV" ]; then
  echo "ERROR: Missing $LAYOUT_ENV. Run 03_inspect_and_extract_iso.sh first so the real boot layout is detected." >&2
  exit 1
fi

# shellcheck disable=SC1090
source "$LAYOUT_ENV"

# Require real kernel, initrd, and system image at their actual detected paths
for rel in "${KERNEL_REL:-}" "${INITRD_REL:-}" "${SYSTEM_IMAGE_REL:-}"; do
  if [ -z "$rel" ] || [ ! -f "$ISO_ROOT/$rel" ]; then
    python3 "$SCRIPT_DIR/09_build_report.py" --work-dir "$WORK_DIR" \
      --stage iso_creation --status FAIL \
      --detail "Missing required artifact at detected path: ${rel:-<empty>}"
    echo "ERROR: Missing required artifact inside $ISO_ROOT: ${rel:-<empty>}" >&2
    exit 1
  fi
done

if [ -z "${EFI_IMG_REL:-}" ] && [ -z "${ISOLINUX_BIN_REL:-}" ]; then
  python3 "$SCRIPT_DIR/09_build_report.py" --work-dir "$WORK_DIR" \
    --stage iso_creation --status FAIL \
    --detail "Neither UEFI boot image nor BIOS boot binary was detected in source ISO."
  echo "ERROR: No UEFI EFI boot image or BIOS boot loader detected in $LAYOUT_ENV." >&2
  exit 1
fi

mkdir -p "$WORK_DIR/output" "$WORK_DIR/reports"
rm -f "$OUT_ISO" "$OUT_ISO.sha256"

XORRISO_ARGS=(
  -as mkisofs
  -iso-level 3
  -full-iso9660-filenames
  -joliet
  -rock
  -volid "KEDAR_OS_1_0"
)

# Legacy BIOS El Torito boot (only if detected in real source ISO)
if [ -n "${ISOLINUX_BIN_REL:-}" ] && [ -f "$ISO_ROOT/$ISOLINUX_BIN_REL" ]; then
  if [ -n "${ISOHDPFX_REL:-}" ] && [ -f "$ISO_ROOT/$ISOHDPFX_REL" ]; then
    XORRISO_ARGS+=( -isohybrid-mbr "$ISO_ROOT/$ISOHDPFX_REL" )
  fi
  XORRISO_ARGS+=( -eltorito-boot "$ISOLINUX_BIN_REL" )
  if [ -n "${ISOLINUX_CAT_REL:-}" ]; then
    XORRISO_ARGS+=( -eltorito-catalog "$ISOLINUX_CAT_REL" )
  fi
  XORRISO_ARGS+=( -no-emul-boot -boot-load-size 4 -boot-info-table )
fi

# UEFI El Torito boot using ACTUAL detected EFI image path (never hardcoded root efi.img!)
if [ -n "${EFI_IMG_REL:-}" ] && [ -f "$ISO_ROOT/$EFI_IMG_REL" ]; then
  if [ -n "${ISOLINUX_BIN_REL:-}" ] && [ -f "$ISO_ROOT/$ISOLINUX_BIN_REL" ]; then
    XORRISO_ARGS+=( -eltorito-alt-boot )
  fi
  XORRISO_ARGS+=( -e "$EFI_IMG_REL" -no-emul-boot -isohybrid-gpt-basdat )
fi

XORRISO_ARGS+=( -output "$OUT_ISO" "$ISO_ROOT" )

{
  echo "=== Building KEDAR-OS-Ultimate-Gaming-Edition-1.0-x86_64.iso ==="
  echo "Detected BIOS loader: ${ISOLINUX_BIN_REL:-none}"
  echo "Detected EFI image:   ${EFI_IMG_REL:-none}"
  echo "Detected kernel:      $KERNEL_REL"
  echo "Detected initrd:      $INITRD_REL"
  echo "Detected system img:  $SYSTEM_IMAGE_REL"
  echo "Command: xorriso ${XORRISO_ARGS[*]}"
} | tee "$LOG_FILE"

if ! xorriso "${XORRISO_ARGS[@]}" 2>&1 | tee -a "$LOG_FILE"; then
  python3 "$SCRIPT_DIR/09_build_report.py" --work-dir "$WORK_DIR" \
    --stage iso_creation --status FAIL \
    --detail "xorriso returned non-zero exit code." \
    --evidence "$LOG_FILE"
  exit 1
fi

OUT_SHA="$(sha256sum "$OUT_ISO" | awk '{print $1}')"
echo "$OUT_SHA  $(basename "$OUT_ISO")" > "$OUT_ISO.sha256"

python3 "$SCRIPT_DIR/09_build_report.py" --work-dir "$WORK_DIR" \
  --stage iso_creation --status PASS \
  --detail "xorriso created ISO file using detected boot layout (efi=${EFI_IMG_REL:-none}, bios=${ISOLINUX_BIN_REL:-none}). NOT yet structurally validated or boot-tested." \
  --evidence "$LOG_FILE" \
  --artifact "output_iso_sha256=$OUT_SHA"

echo ""
echo "ISO file created at: $OUT_ISO"
echo "IMPORTANT: Creating an ISO file does NOT prove it is bootable."
echo "Next mandatory step: bash kedar-os/scripts/07_validate_iso.sh \"$OUT_ISO\" \"$WORK_DIR\""
