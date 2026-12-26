#!/usr/bin/env bash
set -euo pipefail

# KEDAR OS — Step 7: Structural ISO Validation & Proof-of-Inclusion Inside Final ISO
# Proves APKs and KEDAR system files are physically present inside the final ISO's system image.
# Explicitly keeps hardware_boot_testing = NOT TESTED until booted on the Acer Aspire R3-131T.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ISO_FILE="${1:-$HOME/KEDAR-OS-BUILD/output/KEDAR-OS-Ultimate-Gaming-Edition-1.0-x86_64.iso}"
WORK_DIR="${2:-$HOME/KEDAR-OS-BUILD}"
LAYOUT_ENV="$WORK_DIR/working/boot_layout.env"
VERIFY_DIR="$WORK_DIR/working/iso_verify"
VERIFY_SFS="$VERIFY_DIR/sfs_ro"
VERIFY_MNT="$VERIFY_DIR/mnt_ro"
REPORT_FILE="$WORK_DIR/reports/07_iso_validation.txt"

mkdir -p "$WORK_DIR/reports"

fail_validation() {
  local reason="$1"
  echo "FAIL: $reason" | tee -a "$REPORT_FILE" >&2
  python3 "$SCRIPT_DIR/09_build_report.py" --work-dir "$WORK_DIR" \
    --stage iso_structural_validation --status FAIL \
    --detail "$reason" \
    --evidence "$REPORT_FILE"
  exit 1
}

if [ ! -f "$ISO_FILE" ]; then
  fail_validation "ISO file does not exist: $ISO_FILE"
fi

if [ ! -f "$LAYOUT_ENV" ]; then
  fail_validation "Missing boot_layout.env ($LAYOUT_ENV). Run Step 3 first."
fi

# shellcheck disable=SC1090
source "$LAYOUT_ENV"

for req in xorriso 7z unsquashfs sha256sum python3; do
  if ! command -v "$req" >/dev/null 2>&1; then
    echo "ERROR: Required verification tool '$req' is missing." >&2
    exit 2
  fi
done

echo "=== KEDAR OS Final ISO Structural Validation ===" | tee "$REPORT_FILE"
SIZE_BYTES="$(wc -c < "$ISO_FILE")"
echo "ISO size: $SIZE_BYTES bytes" | tee -a "$REPORT_FILE"

if [ "$SIZE_BYTES" -lt 104857600 ]; then
  fail_validation "ISO is suspiciously small ($SIZE_BYTES bytes). Rejecting placeholder image."
fi

if command -v file >/dev/null 2>&1; then
  DESC="$(file -b "$ISO_FILE")"
  echo "File signature: $DESC" | tee -a "$REPORT_FILE"
  echo "$DESC" | grep -qi "ISO 9660" || fail_validation "File is NOT a valid ISO 9660 image."
fi

# 1. Verify actual El Torito boot records inside final ISO
EL_TORITO="$(xorriso -indev "$ISO_FILE" -report_el_torito plain 2>&1 || true)"
echo "--- El Torito Boot Records ---" >> "$REPORT_FILE"
echo "$EL_TORITO" >> "$REPORT_FILE"
echo "$EL_TORITO" | grep -qiE "El Torito boot img|Boot record" || fail_validation "ISO lacks El Torito boot records."

if [ -n "${EFI_IMG_REL:-}" ]; then
  echo "$EL_TORITO" | grep -qi "UEFI\|EFI" || fail_validation "Source had EFI image ($EFI_IMG_REL), but built ISO lacks EFI El Torito boot record!"
fi

# 2. Extract ISO listing and verify boot + system files exist at detected paths
ISO_LIST="$(7z l "$ISO_FILE" 2>&1)"
echo "$ISO_LIST" > "$WORK_DIR/reports/07_final_iso_listing.txt"

for rel in "$KERNEL_REL" "$INITRD_REL" "$SYSTEM_IMAGE_REL"; do
  echo "$ISO_LIST" | grep -qF "$(basename "$rel")" || fail_validation "Missing required file inside ISO: $rel"
done
if [ -n "${EFI_IMG_REL:-}" ]; then
  echo "$ISO_LIST" | grep -qF "$(basename "$EFI_IMG_REL")" || fail_validation "Missing EFI image inside ISO: $EFI_IMG_REL"
fi
echo "[OK] Verified kernel, initrd, EFI image (if present), and $SYSTEM_IMAGE_REL inside ISO." | tee -a "$REPORT_FILE"

# 3. Extract system image from FINAL ISO read-only to PROVE APKs and KEDAR system files are embedded
rm -rf "$VERIFY_DIR"
mkdir -p "$VERIFY_DIR" "$VERIFY_SFS" "$VERIFY_MNT"
MOUNTED=0
cleanup() {
  if [ "$MOUNTED" -eq 1 ]; then
    umount "$VERIFY_MNT" || true
    MOUNTED=0
  fi
  rm -rf "$VERIFY_DIR"
}
trap cleanup EXIT

7z e -y -o"$VERIFY_DIR" "$ISO_FILE" "$SYSTEM_IMAGE_REL" > /dev/null
EXTRACTED_SYS="$VERIFY_DIR/$(basename "$SYSTEM_IMAGE_REL")"
[ -f "$EXTRACTED_SYS" ] || fail_validation "Could not extract $SYSTEM_IMAGE_REL from final ISO for proof check."

check_embedded_files() {
  local root_dir="$1"
  local sys_dir="$root_dir"
  if [ -d "$root_dir/system/app" ]; then
    sys_dir="$root_dir/system"
  fi
  local required_paths=(
    "app/KedarGamingCenter/KedarGamingCenter.apk"
    "app/KedarLauncher/KedarLauncher.apk"
    "app/KedarStore/KedarStore.apk"
    "etc/init/init.kedar.rc"
    "etc/kedar_build_overrides.prop"
    "etc/kedar_dock_config.json"
    "etc/kedar_overlay/kedar_systemui_defaults.xml"
  )
  for rp in "${required_paths[@]}"; do
    if [ ! -s "$sys_dir/$rp" ]; then
      fail_validation "Proof-of-inclusion FAILED: missing or empty $rp inside final ISO system image!"
    fi
    echo "[OK] Embedded inside final ISO: /system/$rp ($(wc -c < "$sys_dir/$rp") bytes)" | tee -a "$REPORT_FILE"
  done
  if [ -s "$sys_dir/media/bootanimation.zip" ]; then
    echo "[OK] Embedded inside final ISO: /system/media/bootanimation.zip ($(wc -c < "$sys_dir/media/bootanimation.zip") bytes)" | tee -a "$REPORT_FILE"
  else
    echo "[INFO] Custom /system/media/bootanimation.zip not embedded (original preserved)." | tee -a "$REPORT_FILE"
  fi
}

if [[ "$SYSTEM_IMAGE_REL" == *.sfs ]]; then
  unsquashfs -f -d "$VERIFY_SFS" "$EXTRACTED_SYS" > /dev/null
  if [ -f "$VERIFY_SFS/system.img" ]; then
    if [ "$(id -u)" -ne 0 ]; then
      fail_validation "Run 07_validate_iso.sh with sudo/root so nested ext4 system.img inside final ISO can be loop-mounted read-only for proof-of-inclusion."
    fi
    mount -o loop,ro "$VERIFY_SFS/system.img" "$VERIFY_MNT"
    MOUNTED=1
    check_embedded_files "$VERIFY_MNT"
    umount "$VERIFY_MNT"
    MOUNTED=0
  else
    check_embedded_files "$VERIFY_SFS"
  fi
else
  if [ "$(id -u)" -ne 0 ]; then
    fail_validation "Run 07_validate_iso.sh with sudo/root to loop-mount standalone system.img read-only."
  fi
  mount -o loop,ro "$EXTRACTED_SYS" "$VERIFY_MNT"
  MOUNTED=1
  check_embedded_files "$VERIFY_MNT"
  umount "$VERIFY_MNT"
  MOUNTED=0
fi

HASH="$(sha256sum "$ISO_FILE")"
echo "$HASH" > "$ISO_FILE.sha256"
echo "[OK] SHA-256: $HASH" | tee -a "$REPORT_FILE"

# Record structural validation PASS while keeping hardware_boot_testing strictly NOT TESTED!
python3 "$SCRIPT_DIR/09_build_report.py" --work-dir "$WORK_DIR" \
  --stage iso_structural_validation --status PASS \
  --detail "ISO9660, El Torito boot records, and embedded APKs/configs verified inside final ISO." \
  --evidence "$REPORT_FILE" \
  --artifact "validated_iso_sha256=$(echo "$HASH" | awk '{print $1}')"

echo ""
echo "STRUCTURAL VALIDATION PASSED. Hardware boot testing on Acer Aspire R3-131T remains NOT TESTED."
