#!/usr/bin/env bash
set -euo pipefail

# KEDAR OS — Step 3: Read-Only Bliss OS ISO Inspection, Boot-Layout Detection & Safe Extraction
# Never modifies the original source ISO.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ISO_PATH="${1:-}"
WORK_DIR="${2:-$HOME/KEDAR-OS-BUILD}"

if [ -z "$ISO_PATH" ] || [ ! -f "$ISO_PATH" ]; then
  echo "Usage: $0 /path/to/bliss-source.iso [WORK_DIR]" >&2
  exit 1
fi

for req in 7z xorriso isoinfo unsquashfs sha256sum python3; do
  if ! command -v "$req" >/dev/null 2>&1; then
    echo "ERROR: Required tool '$req' is missing. Run 02_check_build_prerequisites.sh." >&2
    exit 2
  fi
done

REPORT_DIR="$WORK_DIR/reports"
EXTRACT_DIR="$WORK_DIR/working/iso_root"
BACKUP_BOOT_DIR="$WORK_DIR/backups/original_boot"
LAYOUT_ENV="$WORK_DIR/working/boot_layout.env"
mkdir -p "$REPORT_DIR" "$EXTRACT_DIR" "$BACKUP_BOOT_DIR"

echo "Recording source ISO SHA-256 and file metadata (read-only)..."
ISO_SHA="$(sha256sum "$ISO_PATH" | awk '{print $1}')"
ISO_BYTES="$(wc -c < "$ISO_PATH")"
{
  echo "SOURCE_ISO=$ISO_PATH"
  echo "SOURCE_ISO_SHA256=$ISO_SHA"
  echo "SOURCE_ISO_BYTES=$ISO_BYTES"
} | tee "$REPORT_DIR/03_source_iso_meta.txt"

echo "Inspecting original ISO El Torito boot structure BEFORE extraction..."
xorriso -indev "$ISO_PATH" -report_el_torito plain > "$REPORT_DIR/03_el_torito_plain.txt" 2>&1 || true
xorriso -indev "$ISO_PATH" -report_el_torito as_mkisofs > "$REPORT_DIR/03_el_torito_mkisofs.txt" 2>&1 || true
isoinfo -d -i "$ISO_PATH" > "$REPORT_DIR/03_isoinfo_headers.txt" 2>&1 || true
7z l "$ISO_PATH" > "$REPORT_DIR/03_iso_listing.txt"

echo "Extracting read-only working copy to $EXTRACT_DIR (original ISO untouched)..."
rm -rf "$EXTRACT_DIR"
mkdir -p "$EXTRACT_DIR"
7z x -y -o"$EXTRACT_DIR" "$ISO_PATH" > "$REPORT_DIR/04_extract.log"

find_rel() {
  local found
  found="$(find "$EXTRACT_DIR" -maxdepth 5 "$@" -print | sort | head -n 1 || true)"
  if [ -n "$found" ]; then
    echo "${found#"$EXTRACT_DIR"/}"
  else
    echo ""
  fi
}

# Detect actual paths inside the extracted Bliss OS ISO (no hardcoded root assumptions!)
KERNEL_REL="$(find_rel -type f \( -iname 'kernel' -o -iname 'vmlinuz*' \))"
INITRD_REL="$(find_rel -type f \( -iname 'initrd.img' -o -iname 'initrd*' \))"
RAMDISK_REL="$(find_rel -type f -iname 'ramdisk*.img')"
SYSTEM_SFS_REL="$(find_rel -type f -iname 'system.sfs')"
SYSTEM_IMG_REL="$(find_rel -type f -iname 'system.img')"
SYSTEM_IMAGE_REL="${SYSTEM_SFS_REL:-$SYSTEM_IMG_REL}"

# Detect EFI boot image from xorriso El Torito output first, then filesystem search
EFI_IMG_FROM_TORITO="$(grep -iE "EFI.*boot.*image|el torito boot img.*efi" "$REPORT_DIR/03_el_torito_plain.txt" | grep -oE "/[^ '\" ]+\.(img|efi)" | head -n 1 | sed 's|^/||' || true)"
if [ -z "$EFI_IMG_FROM_TORITO" ]; then
  EFI_IMG_FROM_TORITO="$(grep -E "^\s*-e\s+" "$REPORT_DIR/03_el_torito_mkisofs.txt" | head -n 1 | sed -E "s/.*-e\s+['\"]?([^'\" ]+)['\"]?.*/\1/" | sed 's|^/||' || true)"
fi
EFI_IMG_REL=""
if [ -n "$EFI_IMG_FROM_TORITO" ] && [ -f "$EXTRACT_DIR/$EFI_IMG_FROM_TORITO" ]; then
  EFI_IMG_REL="$EFI_IMG_FROM_TORITO"
else
  EFI_IMG_REL="$(find_rel -type f \( -iname 'efi.img' -o -iname 'efiboot.img' -o -iname 'eltorito*.img' \))"
fi

EFI_BIN_REL="$(find_rel -type f -iname 'bootx64.efi')"
GRUB_CFG_REL="$(find_rel -type f -iname 'grub.cfg')"
ISOLINUX_BIN_REL="$(find_rel -type f -iname 'isolinux.bin')"
ISOLINUX_CAT_REL="$(find_rel -type f -iname 'boot.cat')"
ISOLINUX_CFG_REL="$(find_rel -type f -iname 'isolinux.cfg')"
ISOHDPFX_REL="$(find_rel -type f -iname 'isohdpfx.bin')"

# Preserve original boot configuration files untouched
for rel in "$GRUB_CFG_REL" "$ISOLINUX_CFG_REL"; do
  if [ -n "$rel" ] && [ -f "$EXTRACT_DIR/$rel" ]; then
    mkdir -p "$BACKUP_BOOT_DIR/$(dirname "$rel")"
    cp -p "$EXTRACT_DIR/$rel" "$BACKUP_BOOT_DIR/$rel"
  fi
done

# Extract original kernel cmdline parameters from GRUB or ISOLINUX so required Bliss params are never lost
ORIGINAL_KERNEL_PARAMS=""
if [ -n "$GRUB_CFG_REL" ] && [ -f "$EXTRACT_DIR/$GRUB_CFG_REL" ]; then
  ORIGINAL_KERNEL_PARAMS="$(grep -m1 -E '^\s*(linux|linuxefi)\s+' "$EXTRACT_DIR/$GRUB_CFG_REL" | sed -E 's/^\s*(linux|linuxefi)\s+\S+\s*//' || true)"
elif [ -n "$ISOLINUX_CFG_REL" ] && [ -f "$EXTRACT_DIR/$ISOLINUX_CFG_REL" ]; then
  ORIGINAL_KERNEL_PARAMS="$(grep -m1 -iE '^\s*append\s+' "$EXTRACT_DIR/$ISOLINUX_CFG_REL" | sed -E 's/^\s*append\s+//I' | sed -E 's/\binitrd=\S+\s*//I' || true)"
fi
echo "$ORIGINAL_KERNEL_PARAMS" > "$REPORT_DIR/05_original_boot_params.txt"

# Inspect SquashFS compression metadata so Step 5 repacks identically
SFS_COMP=""
SFS_BLOCK=""
if [ -n "$SYSTEM_SFS_REL" ] && [ -f "$EXTRACT_DIR/$SYSTEM_SFS_REL" ]; then
  unsquashfs -s "$EXTRACT_DIR/$SYSTEM_SFS_REL" > "$REPORT_DIR/06_system_sfs_superblock.txt" 2>&1 || true
  unsquashfs -l "$EXTRACT_DIR/$SYSTEM_SFS_REL" > "$REPORT_DIR/06_system_sfs_listing.txt" 2>&1 || true
  SFS_COMP="$(grep -i '^Compression ' "$REPORT_DIR/06_system_sfs_superblock.txt" | awk '{print $2}' || true)"
  SFS_BLOCK="$(grep -i '^Block size ' "$REPORT_DIR/06_system_sfs_superblock.txt" | awk '{print $3}' || true)"
fi

# Capture exact layout manifest consumed by Steps 05, 06, and 07
cat > "$LAYOUT_ENV" <<EOF
SOURCE_ISO=$(printf '%q' "$ISO_PATH")
SOURCE_ISO_SHA256=$(printf '%q' "$ISO_SHA")
KERNEL_REL=$(printf '%q' "$KERNEL_REL")
INITRD_REL=$(printf '%q' "$INITRD_REL")
RAMDISK_REL=$(printf '%q' "$RAMDISK_REL")
SYSTEM_IMAGE_REL=$(printf '%q' "$SYSTEM_IMAGE_REL")
SYSTEM_SFS_REL=$(printf '%q' "$SYSTEM_SFS_REL")
SYSTEM_IMG_REL=$(printf '%q' "$SYSTEM_IMG_REL")
SFS_COMP=$(printf '%q' "${SFS_COMP:-gzip}")
SFS_BLOCK=$(printf '%q' "${SFS_BLOCK:-131072}")
EFI_IMG_REL=$(printf '%q' "$EFI_IMG_REL")
EFI_BIN_REL=$(printf '%q' "$EFI_BIN_REL")
GRUB_CFG_REL=$(printf '%q' "$GRUB_CFG_REL")
ISOLINUX_BIN_REL=$(printf '%q' "$ISOLINUX_BIN_REL")
ISOLINUX_CAT_REL=$(printf '%q' "$ISOLINUX_CAT_REL")
ISOLINUX_CFG_REL=$(printf '%q' "$ISOLINUX_CFG_REL")
ISOHDPFX_REL=$(printf '%q' "$ISOHDPFX_REL")
ORIGINAL_KERNEL_PARAMS=$(printf '%q' "$ORIGINAL_KERNEL_PARAMS")
EOF

{
  echo "=== Detected Boot & System Layout ($LAYOUT_ENV) ==="
  cat "$LAYOUT_ENV"
} | tee "$REPORT_DIR/05_boot_and_efi.txt"

# Fail clearly if core Android-x86 boot files weren't detected
if [ -z "$KERNEL_REL" ] || [ -z "$INITRD_REL" ] || [ -z "$SYSTEM_IMAGE_REL" ]; then
  python3 "$SCRIPT_DIR/09_build_report.py" --work-dir "$WORK_DIR" \
    --stage source_validation --status FAIL \
    --detail "Missing kernel, initrd, or system image inside extracted source ISO." \
    --evidence "$REPORT_DIR/05_boot_and_efi.txt"
  echo "ERROR: Could not detect kernel ($KERNEL_REL), initrd ($INITRD_REL), or system image ($SYSTEM_IMAGE_REL)." >&2
  exit 1
fi

# Inspect real base OS version, API level, ABIs, GMS/Play presence, ARM translation, and Mesa drivers
BASE_REPORT="$REPORT_DIR/03_base_os_verification.txt"
{
  echo "=== KEDAR OS Verified Base ISO OS Report ==="
  echo "Kernel file: ${KERNEL_REL:-missing}"
  echo "System image: ${SYSTEM_IMAGE_REL:-missing}"
  echo "SquashFS comp/block: ${SFS_COMP:-n/a} / ${SFS_BLOCK:-n/a}"
} > "$BASE_REPORT"

if [ -n "$SYSTEM_IMAGE_REL" ] && [ -f "$EXTRACT_DIR/$SYSTEM_IMAGE_REL" ]; then
  INSPECT_TMP="$WORK_DIR/working/base_inspect_ro"
  INSPECT_MNT="$WORK_DIR/working/base_inspect_mnt"
  rm -rf "$INSPECT_TMP" "$INSPECT_MNT"
  mkdir -p "$INSPECT_TMP" "$INSPECT_MNT"
  INSPECT_ROOT=""
  INSPECT_MOUNTED=0

  if [[ "$SYSTEM_IMAGE_REL" == *.sfs ]]; then
    unsquashfs -f -d "$INSPECT_TMP" "$EXTRACT_DIR/$SYSTEM_IMAGE_REL" >/dev/null 2>&1 || true
    if [ -f "$INSPECT_TMP/system.img" ] && [ "$(id -u)" -eq 0 ]; then
      if mount -o loop,ro "$INSPECT_TMP/system.img" "$INSPECT_MNT" 2>/dev/null; then
        INSPECT_MOUNTED=1
        INSPECT_ROOT="$INSPECT_MNT"
      fi
    elif [ -d "$INSPECT_TMP/system" ] || [ -f "$INSPECT_TMP/build.prop" ]; then
      INSPECT_ROOT="$INSPECT_TMP"
    else
      echo "NOTE: Nested ext4 system.img inside system.sfs requires root/sudo to inspect build.prop." >> "$BASE_REPORT"
    fi
  elif [ "$(id -u)" -eq 0 ]; then
    if mount -o loop,ro "$EXTRACT_DIR/$SYSTEM_IMAGE_REL" "$INSPECT_MNT" 2>/dev/null; then
      INSPECT_MOUNTED=1
      INSPECT_ROOT="$INSPECT_MNT"
    fi
  fi

  if [ -n "$INSPECT_ROOT" ]; then
    SYS_DIR="$INSPECT_ROOT"
    [ -d "$INSPECT_ROOT/system" ] && [ -f "$INSPECT_ROOT/system/build.prop" ] && SYS_DIR="$INSPECT_ROOT/system"
    BUILD_PROP="$SYS_DIR/build.prop"
    if [ -f "$BUILD_PROP" ]; then
      echo "--- Verified /system/build.prop properties ---" >> "$BASE_REPORT"
      grep -E '^(ro\.build\.version\.(release|sdk|security_patch)|ro\.product\.cpu\.abi(list|list64|list32)?|ro\.product\.(model|brand|device))=' "$BUILD_PROP" >> "$BASE_REPORT" || true
      SDK_FOUND="$(grep -m1 '^ro\.build\.version\.sdk=' "$BUILD_PROP" | cut -d= -f2 | tr -dc '0-9' || true)"
      if [ -n "$SDK_FOUND" ]; then
        if [ "$SDK_FOUND" -ge 26 ]; then
          echo "Roblox min API 26 check: PASS (base API $SDK_FOUND — runtime/Hyperion/RAM still NOT TESTED)" >> "$BASE_REPORT"
        else
          echo "Roblox min API 26 check: FAIL (base API $SDK_FOUND is below Roblox requirement)" >> "$BASE_REPORT"
        fi
      fi
    else
      echo "NOTE: build.prop not found at $BUILD_PROP" >> "$BASE_REPORT"
    fi

    echo "--- GMS / ARM Translation / Graphics Checks ---" >> "$BASE_REPORT"
    find "$SYS_DIR" -maxdepth 3 \( -iname "*Phonesky*" -o -iname "*GmsCore*" -o -iname "*libhoudini*" -o -iname "*libndk_translation*" -o -iname "i965_dri.so" -o -iname "iris_dri.so" -o -iname "crocus_dri.so" \) 2>/dev/null | sort >> "$BASE_REPORT" || true
  fi

  if [ "$INSPECT_MOUNTED" -eq 1 ]; then
    umount "$INSPECT_MNT" || true
  fi
  rm -rf "$INSPECT_TMP" "$INSPECT_MNT"
fi

cat "$BASE_REPORT"

python3 "$SCRIPT_DIR/09_build_report.py" --work-dir "$WORK_DIR" \
  --stage source_validation --status PASS \
  --detail "Source ISO verified & boot layout detected (system=$SYSTEM_IMAGE_REL, efi_img=${EFI_IMG_REL:-none}, bios=${ISOLINUX_BIN_REL:-none})." \
  --evidence "$BASE_REPORT" \
  --artifact "source_iso_sha256=$ISO_SHA" \
  --artifact "detected_efi_img=${EFI_IMG_REL:-none}" \
  --artifact "detected_system_image=$SYSTEM_IMAGE_REL"

echo "Inspection complete. Original ISO unchanged. Inspect $BASE_REPORT and $REPORT_DIR/05_boot_and_efi.txt before proceeding."
