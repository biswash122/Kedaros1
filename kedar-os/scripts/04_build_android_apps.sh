#!/usr/bin/env bash
set -euo pipefail

# KEDAR OS — Step 4: Compile Native Kotlin Android Applications & Verify APKs
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
ANDROID_DIR="$REPO_ROOT/kedar-os/android"
WORK_DIR="${1:-$HOME/KEDAR-OS-BUILD}"
APK_OUT_DIR="$WORK_DIR/working/apks"
mkdir -p "$APK_OUT_DIR"

if ! command -v java >/dev/null 2>&1; then
  echo "ERROR: java (JDK 17) is required to build KEDAR Android apps." >&2
  exit 2
fi

if [ -z "${ANDROID_HOME:-}" ] && [ -z "${ANDROID_SDK_ROOT:-}" ]; then
  echo "ERROR: ANDROID_HOME or ANDROID_SDK_ROOT is not set." >&2
  exit 2
fi

if ! command -v unzip >/dev/null 2>&1; then
  echo "ERROR: unzip is required to verify compiled APK archives." >&2
  exit 2
fi

if command -v gradle >/dev/null 2>&1; then
  GRADLE_BIN="gradle"
elif [ -x "$ANDROID_DIR/gradlew" ]; then
  GRADLE_BIN="$ANDROID_DIR/gradlew"
else
  echo "ERROR: Neither gradle nor gradlew found in $ANDROID_DIR." >&2
  exit 2
fi

BUILD_VARIANT="${KEDAR_BUILD_VARIANT:-debug}"
if [ "$BUILD_VARIANT" = "release" ]; then
  TASK_SUFFIX="assembleRelease"
  APK_GLOB="release/*.apk"
else
  TASK_SUFFIX="assembleDebug"
  APK_GLOB="debug/app-debug.apk"
fi

echo "Compiling :gaming-center:app:$TASK_SUFFIX, :launcher:app:$TASK_SUFFIX, and :store:app:$TASK_SUFFIX ..."
if ! (cd "$ANDROID_DIR" && "$GRADLE_BIN" ":gaming-center:app:$TASK_SUFFIX" ":launcher:app:$TASK_SUFFIX" ":store:app:$TASK_SUFFIX" --stacktrace); then
  python3 "$SCRIPT_DIR/09_build_report.py" --work-dir "$WORK_DIR" \
    --stage apk_compilation --status FAIL \
    --detail "Gradle failed to compile KEDAR Android apps ($BUILD_VARIANT)."
  exit 1
fi

GC_APK="$(find "$ANDROID_DIR/gaming-center/app/build/outputs/apk" -path "*/$APK_GLOB" -print | head -n 1 || true)"
LN_APK="$(find "$ANDROID_DIR/launcher/app/build/outputs/apk" -path "*/$APK_GLOB" -print | head -n 1 || true)"
ST_APK="$(find "$ANDROID_DIR/store/app/build/outputs/apk" -path "*/$APK_GLOB" -print | head -n 1 || true)"

for pair in "KedarGamingCenter.apk:$GC_APK" "KedarLauncher.apk:$LN_APK" "KedarStore.apk:$ST_APK"; do
  name="${pair%%:*}"
  src="${pair#*:}"
  if [ -z "$src" ] || [ ! -s "$src" ]; then
    python3 "$SCRIPT_DIR/09_build_report.py" --work-dir "$WORK_DIR" \
      --stage apk_compilation --status FAIL \
      --detail "Expected compiled APK missing or empty: $name"
    echo "ERROR: Expected compiled APK missing or empty: $name" >&2
    exit 1
  fi
  if ! unzip -l "$src" | grep -q "AndroidManifest.xml"; then
    python3 "$SCRIPT_DIR/09_build_report.py" --work-dir "$WORK_DIR" \
      --stage apk_compilation --status FAIL \
      --detail "$name is not a valid APK (missing AndroidManifest.xml)."
    echo "ERROR: $name does not contain AndroidManifest.xml!" >&2
    exit 1
  fi
  cp "$src" "$APK_OUT_DIR/$name"
done

REPORT_DIR="$WORK_DIR/reports"
VERIFY_REPORT="$REPORT_DIR/04_apk_verification.txt"
mkdir -p "$REPORT_DIR"

BUILD_TOOLS_DIR=""
SDK_ROOT="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
if [ -n "$SDK_ROOT" ] && [ -d "$SDK_ROOT/build-tools" ]; then
  BUILD_TOOLS_DIR="$(find "$SDK_ROOT/build-tools" -mindepth 1 -maxdepth 1 -type d | sort -V | tail -n 1 || true)"
fi
AAPT2_BIN=""
APKSIGNER_BIN=""
if [ -n "$BUILD_TOOLS_DIR" ]; then
  [ -x "$BUILD_TOOLS_DIR/aapt2" ] && AAPT2_BIN="$BUILD_TOOLS_DIR/aapt2"
  [ -x "$BUILD_TOOLS_DIR/apksigner" ] && APKSIGNER_BIN="$BUILD_TOOLS_DIR/apksigner"
fi

{
  echo "=== KEDAR OS APK Verification Report ($BUILD_VARIANT) ==="
  echo "Build tools: ${BUILD_TOOLS_DIR:-not detected}"
  echo ""
} > "$VERIFY_REPORT"

verify_apk_meta() {
  local apk_path="$1"
  local expected_pkg="$2"
  local sha
  sha="$(sha256sum "$apk_path" | awk '{print $1}')"
  echo "File: $(basename "$apk_path") ($(wc -c < "$apk_path") bytes)" >> "$VERIFY_REPORT"
  echo "  SHA-256: $sha" >> "$VERIFY_REPORT"

  if [ -n "$AAPT2_BIN" ]; then
    local badging pkg_actual
    badging="$("$AAPT2_BIN" dump badging "$apk_path" 2>&1 || true)"
    pkg_actual="$(echo "$badging" | head -n 1 | grep -oE "name='[^']+'" | head -n 1 | sed "s/name='//;s/'//" || true)"
    echo "  Package ID: ${pkg_actual:-unknown} (expected: $expected_pkg)" >> "$VERIFY_REPORT"
    if [ "$pkg_actual" != "$expected_pkg" ]; then
      python3 "$SCRIPT_DIR/09_build_report.py" --work-dir "$WORK_DIR" \
        --stage apk_compilation --status FAIL \
        --detail "Package ID mismatch for $(basename "$apk_path"): got '$pkg_actual', expected '$expected_pkg'"
      echo "ERROR: Package ID mismatch for $apk_path ($pkg_actual != $expected_pkg)" >&2
      exit 1
    fi
  else
    echo "  Package ID check: skipped (aapt2 not found)" >> "$VERIFY_REPORT"
  fi

  if [ -n "$APKSIGNER_BIN" ]; then
    if "$APKSIGNER_BIN" verify --print-certs "$apk_path" >> "$VERIFY_REPORT" 2>&1; then
      echo "  Signature verify: PASS" >> "$VERIFY_REPORT"
    else
      if [ "$BUILD_VARIANT" = "release" ]; then
        echo "  Signature verify: UNSIGNED (configure release keystore to sign)" >> "$VERIFY_REPORT"
      else
        python3 "$SCRIPT_DIR/09_build_report.py" --work-dir "$WORK_DIR" \
          --stage apk_compilation --status FAIL \
          --detail "Debug APK signature verification failed for $(basename "$apk_path")."
        exit 1
      fi
    fi
  else
    echo "  Signature verify: skipped (apksigner not found)" >> "$VERIFY_REPORT"
  fi
  echo "" >> "$VERIFY_REPORT"
}

verify_apk_meta "$APK_OUT_DIR/KedarGamingCenter.apk" "com.kedar.gamingcenter"
verify_apk_meta "$APK_OUT_DIR/KedarLauncher.apk" "com.kedar.launcher"
verify_apk_meta "$APK_OUT_DIR/KedarStore.apk" "com.kedar.store"

GC_SHA="$(sha256sum "$APK_OUT_DIR/KedarGamingCenter.apk" | awk '{print $1}')"
LN_SHA="$(sha256sum "$APK_OUT_DIR/KedarLauncher.apk" | awk '{print $1}')"
ST_SHA="$(sha256sum "$APK_OUT_DIR/KedarStore.apk" | awk '{print $1}')"

python3 "$SCRIPT_DIR/09_build_report.py" --work-dir "$WORK_DIR" \
  --stage apk_compilation --status PASS \
  --detail "Compiled and verified KedarGamingCenter.apk, KedarLauncher.apk, and KedarStore.apk ($BUILD_VARIANT)." \
  --evidence "$VERIFY_REPORT" \
  --artifact "gaming_center_apk_sha256=$GC_SHA" \
  --artifact "launcher_apk_sha256=$LN_SHA" \
  --artifact "store_apk_sha256=$ST_SHA"

echo "Verified APKs staged in: $APK_OUT_DIR"
cat "$VERIFY_REPORT"
ls -lh "$APK_OUT_DIR"
