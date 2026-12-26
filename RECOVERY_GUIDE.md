# RECOVERY GUIDE — Safe Live USB Testing & Rollback

## Golden Rule

**Never modify your internal 32 GB eMMC or PrimeOS 0.6.1 boot configuration while developing or testing KEDAR OS.**

## 1. Before You Touch Anything

1. Verify your original Bliss OS ISO SHA-256 hash using `kedar-os/scripts/01_verify_iso.sh` and keep the original untouched in `/storage/emulated/0/Download/`.
2. Save a copy of your working PrimeOS reports and any important personal files off the laptop (e.g., to cloud storage or a second USB stick).
3. Record your current Acer Insyde UEFI BIOS settings (take a phone photo of the Boot tab before changing Secure Boot or Boot Order).

## 2. Writing KEDAR OS to the 8 GB USB Drive (After Real ISO Exists)

1. Confirm `07_validate_iso.sh` passed and the `.sha256` file matches your built `KEDAR-OS-ULTIMATE-GAMING-EDITION.iso`.
2. Double-check the target device letter/path is your **8 GB USB flash drive**, **NOT** your 32 GB internal eMMC (`mmcblk0`).
3. Use a trusted USB imaging tool (e.g., Ventoy, Rufus in DD mode on Windows, or BalenaEtcher) — never guess device paths in `dd`.

## 3. Safe First Boot on Acer Aspire R3-131T

1. Insert the 8 GB USB drive.
2. Power on and press **F12** (or enter **F2** BIOS to enable F12 Boot Menu if hidden).
3. Select the USB UEFI entry (`UEFI: ...`).
4. In GRUB, pick **`KEDAR OS — Live Mode (Hardware Accelerated)`** first.
5. If you get a black screen or garbled display on Intel HD 400 (`0x22b1`), force power off safely, boot again, and pick **`KEDAR OS — Live Mode (Safe Graphics / nomodeset)`**.
6. If boot stalls before Android UI, pick **`KEDAR OS — Debug Mode (Console Log)`** and capture a photo of the last lines printed on screen.

## 4. Rolling Back Instantly

Because Live USB runs entirely from USB and RAM (never touching the 32 GB eMMC):
1. Shut down the laptop.
2. Unplug the 8 GB USB drive.
3. Power back on — **PrimeOS 0.6.1 boots untouched**.

## 5. Rollback During Build Host Modifications

- Before editing any extracted system file, copy it into `$WORK_DIR/backups/<filename>.orig`.
- If a rebuilt ISO fails to validate or boot, restore the backed-up file from `$WORK_DIR/backups/`, re-run `06_build_iso.sh`, and re-validate with `07_validate_iso.sh`.
