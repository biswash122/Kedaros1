#!/usr/bin/env bash
set -euo pipefail

# KEDAR OS — Step 2: Strict Build Host Prerequisite Checker
# Exits non-zero if any required tool for APK builds, system.sfs repacking, or ISO mastering is missing.

MISSING=0
WARNED=0

check_cmd() {
  local cmd="$1"
  local pkg="$2"
  if command -v "$cmd" >/dev/null 2>&1; then
    printf "[OK]      %-22s -> %s\n" "$cmd" "$(command -v "$cmd")"
  else
    printf "[MISSING] %-22s (install: %s)\n" "$cmd" "$pkg"
    MISSING=$((MISSING + 1))
  fi
}

echo "=== KEDAR OS Linux Build Host Prerequisite Check ==="
echo "--- Source & Script Validation ---"
check_cmd "bash" "bash"
check_cmd "python3" "python3"
check_cmd "sha256sum" "coreutils"
check_cmd "file" "file"

echo "--- ISO Inspection & Mastering ---"
check_cmd "7z" "p7zip-full"
check_cmd "xorriso" "xorriso"
check_cmd "isoinfo" "genisoimage"
check_cmd "zip" "zip"
check_cmd "unzip" "unzip"

echo "--- System Image (system.sfs / ext4 system.img) ---"
check_cmd "unsquashfs" "squashfs-tools"
check_cmd "mksquashfs" "squashfs-tools"
check_cmd "mount" "mount"
check_cmd "umount" "mount"
check_cmd "e2fsck" "e2fsprogs"
check_cmd "resize2fs" "e2fsprogs"

echo "--- Native Android APK Compilation ---"
check_cmd "java" "openjdk-17-jdk"
check_cmd "gradle" "gradle (or Android Studio)"

if [ -z "${ANDROID_HOME:-}" ] && [ -z "${ANDROID_SDK_ROOT:-}" ]; then
  echo "[MISSING] ANDROID_HOME / ANDROID_SDK_ROOT (required to compile Kotlin APKs)"
  MISSING=$((MISSING + 1))
else
  echo "[OK]      ANDROID_SDK            -> ${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
fi

echo "--- Ownership / Loop-Mount Privilege Check ---"
if [ "$(id -u)" -eq 0 ]; then
  echo "[OK]      Running as root (can loop-mount system.img & preserve Android UID/GID/xattrs)"
else
  echo "[WARN]    Not running as root (UID $(id -u)). Step 5 (system.sfs/system.img integration) & Step 7 (read-only img verification) require sudo/root to preserve ownership and mount ext4."
  WARNED=$((WARNED + 1))
fi

if [ "$MISSING" -gt 0 ]; then
  echo ""
  echo "ERROR: $MISSING prerequisite(s) missing. Refusing to pretend a build can succeed." >&2
  echo "See BUILD_GUIDE.md for Ubuntu/Debian installation commands." >&2
  exit 2
fi

echo ""
echo "All binary prerequisites satisfied (warnings: $WARNED)."
