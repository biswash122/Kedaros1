#!/usr/bin/env bash
set -euo pipefail

# KEDAR OS — Step 10: Preliminary Headless QEMU Boot Smoke Test
# IMPORTANT: A QEMU smoke test verifies basic ISO/kernel/initrd boot initialization ONLY.
# It is NOT proof that the Acer Aspire R3-131T (Braswell HD 400 / eMMC / Insyde UEFI) will boot.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ISO_FILE="${1:-$HOME/KEDAR-OS-BUILD/output/KEDAR-OS-Ultimate-Gaming-Edition-1.0-x86_64.iso}"
WORK_DIR="${2:-$HOME/KEDAR-OS-BUILD}"
MODE="${3:-auto}" # auto | uefi | bios
TIMEOUT_SEC="${KEDAR_QEMU_TIMEOUT_SEC:-40}"
REPORT_DIR="$WORK_DIR/reports"
SERIAL_LOG="$REPORT_DIR/10_qemu_serial.log"
QEMU_ERR="$REPORT_DIR/10_qemu_stderr.log"

mkdir -p "$REPORT_DIR"

if [ ! -f "$ISO_FILE" ]; then
  echo "ERROR: ISO file not found: $ISO_FILE" >&2
  exit 1
fi

if ! command -v qemu-system-x86_64 >/dev/null 2>&1; then
  echo "WARN: qemu-system-x86_64 is not installed. Skipping preliminary QEMU smoke test." >&2
  exit 2
fi

OVMF_CODE=""
for candidate in \
  /usr/share/OVMF/OVMF_CODE.fd \
  /usr/share/OVMF/OVMF_CODE_4M.fd \
  /usr/share/ovmf/OVMF.fd \
  /usr/share/qemu/OVMF.fd; do
  if [ -f "$candidate" ]; then
    OVMF_CODE="$candidate"
    break
  fi
done

USE_UEFI=0
if [ "$MODE" = "uefi" ] || { [ "$MODE" = "auto" ] && [ -n "$OVMF_CODE" ]; }; then
  if [ -z "$OVMF_CODE" ]; then
    echo "ERROR: UEFI mode requested, but OVMF firmware was not found." >&2
    exit 2
  fi
  USE_UEFI=1
fi

rm -f "$SERIAL_LOG" "$QEMU_ERR"
touch "$SERIAL_LOG"

QEMU_ARGS=(
  -m 2048
  -smp 2
  -machine pc
  -cpu max
  -cdrom "$ISO_FILE"
  -boot d
  -display none
  -no-reboot
  -serial "file:$SERIAL_LOG"
  -monitor none
)

if [ "$USE_UEFI" -eq 1 ]; then
  QEMU_ARGS+=( -bios "$OVMF_CODE" )
  BOOT_DESC="UEFI (OVMF: $OVMF_CODE)"
else
  BOOT_DESC="Legacy BIOS"
fi

echo "=== KEDAR OS Preliminary QEMU Smoke Test ($BOOT_DESC, timeout=${TIMEOUT_SEC}s) ==="
echo "ISO: $ISO_FILE"
echo "NOTE: This does NOT verify Acer Aspire R3-131T physical hardware compatibility."

# Run headless QEMU for up to TIMEOUT_SEC; exit code 124 (timeout reached cleanly) is expected for Live ISO
set +e
timeout "${TIMEOUT_SEC}s" qemu-system-x86_64 "${QEMU_ARGS[@]}" 2>"$QEMU_ERR"
RC=$?
set -e

SERIAL_BYTES="$(wc -c < "$SERIAL_LOG" | tr -dc '0-9')"
{
  echo "QEMU mode: $BOOT_DESC"
  echo "Exit code: $RC (124 = ran for full ${TIMEOUT_SEC}s timeout without crashing/exiting)"
  echo "Serial log bytes: ${SERIAL_BYTES:-0}"
  echo "Physical hardware boot testing: NOT TESTED"
} | tee "$REPORT_DIR/10_qemu_summary.txt"

if [ "$RC" -ne 0 ] && [ "$RC" -ne 124 ]; then
  echo "FAIL: QEMU exited abnormally with code $RC. See $QEMU_ERR" >&2
  cat "$QEMU_ERR" >&2 || true
  exit 1
fi

python3 "$SCRIPT_DIR/09_build_report.py" --work-dir "$WORK_DIR" \
  --artifact "qemu_smoke_test=$BOOT_DESC exit=$RC serial_bytes=${SERIAL_BYTES:-0} (preliminary only)"

echo "Preliminary QEMU smoke test completed. Physical Acer Aspire R3-131T test remains NOT TESTED."
