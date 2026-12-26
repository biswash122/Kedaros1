#!/usr/bin/env bash
set -euo pipefail

# KEDAR OS — Step 5: Real Android System Image Integration
# Safely extracts system.sfs (nested ext4 system.img OR direct SquashFS),
# preserves permissions, UID/GID ownership, symlinks, and xattrs,
# integrates compiled APKs + init.kedar.rc + overlays + dock config + bootanimation.zip,
# repacks system.sfs using the original ISO compression/block size,
# and updates boot configs WITHOUT losing original Bliss kernel/params or EFI files.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
WORK_DIR="${1:-$HOME/KEDAR-OS-BUILD}"
ISO_ROOT="$WORK_DIR/working/iso_root"
LAYOUT_ENV="$WORK_DIR/working/boot_layout.env"
APK_DIR="$WORK_DIR/working/apks"
BACKUP_DIR="$WORK_DIR/backups"
REPORT_DIR="$WORK_DIR/reports"
SFS_WORK="$WORK_DIR/working/sfs_extract"
IMG_MNT="$WORK_DIR/working/system_mnt"

mkdir -p "$BACKUP_DIR" "$REPORT_DIR"

if [ ! -f "$LAYOUT_ENV" ]; then
  echo "ERROR: Missing $LAYOUT_ENV. Run 03_inspect_and_extract_iso.sh first." >&2
  exit 1
fi

# shellcheck disable=SC1090
source "$LAYOUT_ENV"

for req in unsquashfs mksquashfs sha256sum python3 cp mkdir; do
  if ! command -v "$req" >/dev/null 2>&1; then
    echo "ERROR: Required tool '$req' is missing." >&2
    exit 2
  fi
done

if [ "$(id -u)" -ne 0 ]; then
  echo "ERROR: Run this script with sudo/root so Android UID/GID ownership, modes, symlinks, xattrs, and ext4 loop mounts are preserved accurately." >&2
  exit 2
fi

GC_APK="$APK_DIR/KedarGamingCenter.apk"
LN_APK="$APK_DIR/KedarLauncher.apk"
ST_APK="$APK_DIR/KedarStore.apk"
for apk in "$GC_APK" "$LN_APK" "$ST_APK"; do
  if [ ! -s "$apk" ]; then
    python3 "$SCRIPT_DIR/09_build_report.py" --work-dir "$WORK_DIR" \
      --stage system_integration --status FAIL \
      --detail "Compiled APK missing: $apk. Run 04_build_android_apps.sh first."
    echo "ERROR: Required compiled APK missing: $apk" >&2
    exit 1
  fi
done

SYS_SRC="$ISO_ROOT/$SYSTEM_IMAGE_REL"
if [ ! -f "$SYS_SRC" ]; then
  echo "ERROR: Detected system image not found: $SYS_SRC" >&2
  exit 1
fi

MOUNTED=0
cleanup() {
  if [ "$MOUNTED" -eq 1 ]; then
    sync || true
    umount "$IMG_MNT" || umount -l "$IMG_MNT" || true
    MOUNTED=0
  fi
}
trap cleanup EXIT

# Backup original system image once before modifying working copy
SYS_BACKUP="$BACKUP_DIR/$(basename "$SYS_SRC").orig"
if [ ! -f "$SYS_BACKUP" ]; then
  echo "Backing up original $(basename "$SYS_SRC") to $SYS_BACKUP ..."
  cp -p "$SYS_SRC" "$SYS_BACKUP"
  sha256sum "$SYS_BACKUP" > "$SYS_BACKUP.sha256"
fi

# Helper: copy KEDAR APKs, init hook, prop overrides, dock config, SystemUI overlay, and bootanimation
inject_into_android_root() {
  local target_root="$1"
  local android_sys="$target_root"

  # Support both system-as-root ($MNT/system/app) and standalone system ($MNT/app)
  if [ -d "$target_root/system/app" ] && [ -d "$target_root/system/etc" ]; then
    android_sys="$target_root/system"
  fi

  if [ ! -d "$android_sys/app" ] || [ ! -d "$android_sys/etc" ]; then
    echo "ERROR: Could not locate Android app/ and etc/ inside $target_root" >&2
    exit 1
  fi

  echo "Detected Android /system root at: $android_sys"

  # 1. Native APKs (standard Android system app permissions: 0755 dir, 0644 apk, root:root)
  install -d -m 0755 -o 0 -g 0 "$android_sys/app/KedarGamingCenter" "$android_sys/app/KedarLauncher" "$android_sys/app/KedarStore"
  install -m 0644 -o 0 -g 0 "$GC_APK" "$android_sys/app/KedarGamingCenter/KedarGamingCenter.apk"
  install -m 0644 -o 0 -g 0 "$LN_APK" "$android_sys/app/KedarLauncher/KedarLauncher.apk"
  install -m 0644 -o 0 -g 0 "$ST_APK" "$android_sys/app/KedarStore/KedarStore.apk"

  # 2. Init hook, non-spoofing build metadata, dock configuration, SystemUI overlay defaults
  install -d -m 0755 -o 0 -g 0 "$android_sys/etc/init" "$android_sys/etc/kedar_overlay" "$android_sys/media"
  install -m 0644 -o 0 -g 0 "$REPO_ROOT/kedar-os/system/init.kedar.rc" "$android_sys/etc/init/init.kedar.rc"
  install -m 0644 -o 0 -g 0 "$REPO_ROOT/kedar-os/system/kedar_build_overrides.prop" "$android_sys/etc/kedar_build_overrides.prop"
  install -m 0644 -o 0 -g 0 "$REPO_ROOT/kedar-os/system/kedar_dock_config.json" "$android_sys/etc/kedar_dock_config.json"
  install -m 0644 -o 0 -g 0 "$REPO_ROOT/kedar-os/system/overlay/kedar_systemui_defaults.xml" "$android_sys/etc/kedar_overlay/kedar_systemui_defaults.xml"

  # 3. Boot animation (optional until PNG frames are supplied to 08_generate_bootanimation.sh)
  if [ -f "$REPO_ROOT/kedar-os/boot/bootanimation.zip" ]; then
    install -m 0644 -o 0 -g 0 "$REPO_ROOT/kedar-os/boot/bootanimation.zip" "$android_sys/media/bootanimation.zip"
    echo "Integrated bootanimation.zip -> $android_sys/media/bootanimation.zip"
  else
    echo "NOTE: kedar-os/boot/bootanimation.zip not found; keeping original boot animation intact."
  fi

  # 4. Copy preserved wallpaper raster assets if present
  if [ -d "$REPO_ROOT/src/assets/images" ]; then
    install -d -m 0755 -o 0 -g 0 "$android_sys/media/kedar_wallpapers"
    for wp in "$REPO_ROOT/src/assets/images"/kedar_*.jpg; do
      [ -f "$wp" ] && install -m 0644 -o 0 -g 0 "$wp" "$android_sys/media/kedar_wallpapers/$(basename "$wp")"
    done
  fi

  # Apply SELinux labels when host supports it (non-fatal on non-SELinux build hosts)
  if command -v chcon >/dev/null 2>&1; then
    chcon -R u:object_r:system_file:s0 "$android_sys/app/KedarGamingCenter" "$android_sys/app/KedarLauncher" "$android_sys/app/KedarStore" \
      "$android_sys/etc/init/init.kedar.rc" "$android_sys/etc/kedar_build_overrides.prop" \
      "$android_sys/etc/kedar_dock_config.json" "$android_sys/etc/kedar_overlay" 2>/dev/null || true
    [ -f "$android_sys/media/bootanimation.zip" ] && chcon u:object_r:system_file:s0 "$android_sys/media/bootanimation.zip" 2>/dev/null || true
  fi

  # Verify inside target_root before unmounting/repacking
  for must_exist in \
    "$android_sys/app/KedarGamingCenter/KedarGamingCenter.apk" \
    "$android_sys/app/KedarLauncher/KedarLauncher.apk" \
    "$android_sys/app/KedarStore/KedarStore.apk" \
    "$android_sys/etc/init/init.kedar.rc" \
    "$android_sys/etc/kedar_build_overrides.prop" \
    "$android_sys/etc/kedar_dock_config.json" \
    "$android_sys/etc/kedar_overlay/kedar_systemui_defaults.xml"; do
    if [ ! -s "$must_exist" ]; then
      echo "ERROR: Verification failed — missing or empty integrated file: $must_exist" >&2
      exit 1
    fi
  done

  ls -lh "$android_sys/app/KedarGamingCenter/KedarGamingCenter.apk" \
         "$android_sys/app/KedarLauncher/KedarLauncher.apk" \
         "$android_sys/app/KedarStore/KedarStore.apk" \
         "$android_sys/etc/init/init.kedar.rc" \
         "$android_sys/etc/kedar_build_overrides.prop" \
         "$android_sys/etc/kedar_dock_config.json" \
         "$android_sys/etc/kedar_overlay/kedar_systemui_defaults.xml" > "$REPORT_DIR/05_integrated_files_proof.txt"
  [ -f "$android_sys/media/bootanimation.zip" ] && ls -lh "$android_sys/media/bootanimation.zip" >> "$REPORT_DIR/05_integrated_files_proof.txt" || true
}

ensure_ext4_space() {
  local img_path="$1"
  local needed_mb="${KEDAR_EXTRA_MB:-128}"
  if ! command -v e2fsck >/dev/null 2>&1 || ! command -v resize2fs >/dev/null 2>&1; then
    echo "WARN: e2fsck/resize2fs missing; cannot auto-grow ext4 system.img if low on space." >&2
    return 0
  fi
  echo "Checking ext4 image headroom (need >= ${needed_mb} MB free)..."
  mount -o loop,ro "$img_path" "$IMG_MNT"
  MOUNTED=1
  local avail_mb
  avail_mb="$(df -BM --output=avail "$IMG_MNT" | tail -n 1 | tr -dc '0-9')"
  umount "$IMG_MNT"
  MOUNTED=0
  if [ "${avail_mb:-0}" -lt "$needed_mb" ]; then
    echo "Growing working copy of system.img by +${needed_mb}M (avail=${avail_mb}M)..."
    e2fsck -f -y "$img_path"
    truncate -s "+${needed_mb}M" "$img_path"
    resize2fs "$img_path"
    e2fsck -f -y "$img_path"
  fi
}

integrate_ext4_image() {
  local img_path="$1"
  mkdir -p "$IMG_MNT"
  ensure_ext4_space "$img_path"
  mount -o loop,rw "$img_path" "$IMG_MNT"
  MOUNTED=1
  inject_into_android_root "$IMG_MNT"
  sync
  umount "$IMG_MNT"
  MOUNTED=0
  if command -v e2fsck >/dev/null 2>&1; then
    e2fsck -f -y "$img_path"
  fi
}

# Execute integration according to actual system image layout
if [[ "$SYSTEM_IMAGE_REL" == *.sfs ]]; then
  echo "Extracting $SYSTEM_IMAGE_REL (preserving ownership, permissions, symlinks, xattrs)..."
  rm -rf "$SFS_WORK"
  unsquashfs -f -d "$SFS_WORK" "$SYS_SRC"

  if [ -f "$SFS_WORK/system.img" ]; then
    echo "Detected nested SquashFS layout: system.sfs -> ext4 system.img"
    integrate_ext4_image "$SFS_WORK/system.img"
  else
    echo "Detected direct SquashFS Android filesystem layout"
    inject_into_android_root "$SFS_WORK"
  fi

  NEW_SFS="$WORK_DIR/working/system.sfs.new"
  rm -f "$NEW_SFS"
  COMP="${SFS_COMP:-gzip}"
  BLOCK="${SFS_BLOCK:-131072}"
  echo "Repacking system.sfs (compression=$COMP, block=$BLOCK; preserving UID/GID, modes, symlinks, xattrs)..."
  # NOTE: Intentionally do NOT pass -all-root so Android UID/GID ownership stays intact.
  mksquashfs "$SFS_WORK" "$NEW_SFS" -comp "$COMP" -b "$BLOCK" -noappend -xattrs

  # Validate repacked SquashFS superblock before replacing staging copy
  unsquashfs -s "$NEW_SFS" > "$REPORT_DIR/05_repacked_sfs_superblock.txt"
  mv "$NEW_SFS" "$SYS_SRC"
else
  echo "Detected standalone ext4 system image: $SYSTEM_IMAGE_REL"
  integrate_ext4_image "$SYS_SRC"
fi

# Update boot configs NON-DESTRUCTIVELY: keep original Bliss entries & add KEDAR entries using REAL detected paths/params
if [ -n "${GRUB_CFG_REL:-}" ] && [ -f "$ISO_ROOT/$GRUB_CFG_REL" ]; then
  GRUB_FILE="$ISO_ROOT/$GRUB_CFG_REL"
  if [ ! -f "$BACKUP_DIR/original_boot/$GRUB_CFG_REL" ]; then
    mkdir -p "$BACKUP_DIR/original_boot/$(dirname "$GRUB_CFG_REL")"
    cp -p "$GRUB_FILE" "$BACKUP_DIR/original_boot/$GRUB_CFG_REL"
  fi
  if ! grep -q "KEDAR OS 2.0" "$GRUB_FILE"; then
    SAFE_PARAMS="${ORIGINAL_KERNEL_PARAMS:-root=/dev/ram0 androidboot.selinux=enforcing quiet DATA=}"
    {
      echo ""
      echo "# --- Added by KEDAR OS (Original Bliss entries preserved above) ---"
      echo "menuentry \"KEDAR OS 2.0 — Live Mode (Preserved Original Parameters)\" {"
      echo "    search --no-floppy --set=root --file /$KERNEL_REL"
      echo "    linux /$KERNEL_REL $SAFE_PARAMS"
      echo "    initrd /$INITRD_REL"
      echo "}"
      echo "menuentry \"KEDAR OS 2.0 — Live Mode (Safe Graphics / nomodeset)\" {"
      echo "    search --no-floppy --set=root --file /$KERNEL_REL"
      echo "    linux /$KERNEL_REL $SAFE_PARAMS nomodeset xforcevesa"
      echo "    initrd /$INITRD_REL"
      echo "}"
      echo "menuentry \"KEDAR OS 2.0 — Debug Mode (Console Log)\" {"
      echo "    search --no-floppy --set=root --file /$KERNEL_REL"
      echo "    linux /$KERNEL_REL $SAFE_PARAMS DEBUG=2"
      echo "    initrd /$INITRD_REL"
      echo "}"
    } >> "$GRUB_FILE"
    echo "Appended KEDAR Live USB entries to $GRUB_FILE (original entries preserved)."
  fi
fi

if [ -n "${ISOLINUX_CFG_REL:-}" ] && [ -f "$ISO_ROOT/$ISOLINUX_CFG_REL" ]; then
  ISO_CFG_FILE="$ISO_ROOT/$ISOLINUX_CFG_REL"
  if [ ! -f "$BACKUP_DIR/original_boot/$ISOLINUX_CFG_REL" ]; then
    mkdir -p "$BACKUP_DIR/original_boot/$(dirname "$ISOLINUX_CFG_REL")"
    cp -p "$ISO_CFG_FILE" "$BACKUP_DIR/original_boot/$ISOLINUX_CFG_REL"
  fi
  if ! grep -q "kedar_live" "$ISO_CFG_FILE"; then
    SAFE_PARAMS="${ORIGINAL_KERNEL_PARAMS:-root=/dev/ram0 androidboot.selinux=enforcing quiet DATA=}"
    {
      echo ""
      echo "LABEL kedar_live"
      echo "    MENU LABEL KEDAR OS 2.0 - Live Mode (Preserved Original Parameters)"
      echo "    KERNEL /$KERNEL_REL"
      echo "    APPEND initrd=/$INITRD_REL $SAFE_PARAMS"
      echo ""
      echo "LABEL kedar_safe"
      echo "    MENU LABEL KEDAR OS 2.0 - Live Mode (Safe Graphics / nomodeset)"
      echo "    KERNEL /$KERNEL_REL"
      echo "    APPEND initrd=/$INITRD_REL $SAFE_PARAMS nomodeset xforcevesa"
    } >> "$ISO_CFG_FILE"
    echo "Appended KEDAR BIOS entries to $ISO_CFG_FILE (original entries preserved)."
  fi
fi

python3 "$SCRIPT_DIR/09_build_report.py" --work-dir "$WORK_DIR" \
  --stage system_integration --status PASS \
  --detail "Integrated KedarGamingCenter.apk, KedarLauncher.apk, KedarStore.apk, init.kedar.rc, overlays, dock config, and preserved boot configs into $SYSTEM_IMAGE_REL." \
  --evidence "$REPORT_DIR/05_integrated_files_proof.txt"

echo "System integration complete. Proceed to 06_build_iso.sh."
