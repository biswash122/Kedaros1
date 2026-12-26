# BUILD GUIDE — KEDAR OS (GitHub Actions CI/CD & Linux Build Host)

## Option A — Recommended: Automated GitHub Actions Pipeline (Least Manual Work)

Because the Google AI Studio sandbox lacks JDK 17, Android SDK, `xorriso`, `squashfs-tools`, `qemu-system-x86_64`, root loop-mount, and the Bliss OS ISO, this project includes a ready-to-run workflow: **`.github/workflows/build-kedar-os.yml`**.

1. Push/sync this repository to GitHub.
2. On every push to `main`, GitHub Actions automatically:
   - Runs `python3 kedar-os/scripts/validate_project.py`
   - Compiles `KedarGamingCenter.apk`, `KedarLauncher.apk`, and `KedarStore.apk` (JDK 17 + Android SDK 34 + Gradle 8.5)
   - Verifies package IDs (`aapt2 dump badging`), signatures (`apksigner verify`), and SHA-256 (`04_apk_verification.txt`)
   - Uploads downloadable artifacts **`kedar-os-apks`** and **`kedar-os-source-and-reports`**
3. To build the final ISO, open **Actions → Build KEDAR OS → Run workflow**:
   - `build_variant`: `debug` (pre-signed for testing) or `release`
   - `iso_url`: HTTPS URL to your exact approved Bliss OS ISO (never invented or substituted by the workflow)
   - `iso_sha256`: expected SHA-256 checksum (recommended)
   - `run_qemu_smoke_test`: `true` (runs preliminary headless QEMU boot check)
4. Download **`kedar-os-final-iso`** (`KEDAR-OS-ULTIMATE-GAMING-EDITION.iso` + `.sha256` + full validation reports).
5. Flash the ISO to your **8 GB USB drive** (using Rufus on Windows in DD/ISO mode, BalenaEtcher, or Ventoy), enter Acer Aspire R3-131T UEFI boot menu (**F12** / **F2**), select the USB drive, and choose **Live Mode** (never format internal eMMC).

---

## Option B — Manual External Linux Build Host

1. Ubuntu 22.04 LTS or 24.04 LTS (`x86_64`), **8 GB RAM minimum**, **30 GB free disk**.
2. Install required tools:

```bash
sudo apt update
sudo apt install -y \
  p7zip-full squashfs-tools e2fsprogs xorriso isolinux genisoimage \
  grub-pc-bin grub-efi-amd64-bin mtools zip unzip jq python3 \
  openjdk-17-jdk file curl qemu-system-x86 ovmf
```

Install the **Android SDK Command-Line Tools** (`ANDROID_HOME`), installing `platform-tools`, `platforms;android-34`, and `build-tools;34.0.0`, plus **Gradle 8.5**.

### Step 1: Validate Source & Check Prerequisites

```bash
python3 kedar-os/scripts/validate_project.py
bash kedar-os/scripts/02_check_build_prerequisites.sh
```

### Step 2: Verify & Inspect Actual Bliss OS ISO Structure (Read-Only)

Never modify your original ISO:

```bash
export SOURCE_ISO="/path/to/Bliss-v11.13--OFFICIAL-20201113-1525_x86_64_k-k4.19.122-ax86-ga-rmi_m-20.1.0-llvm90_dgc-t3_gms_intelhd.iso"
export WORK_DIR="$HOME/KEDAR-OS-BUILD"

bash kedar-os/scripts/01_verify_iso.sh "$SOURCE_ISO" "$WORK_DIR/reports"
sudo bash kedar-os/scripts/03_inspect_and_extract_iso.sh "$SOURCE_ISO" "$WORK_DIR"
```

Outputs `03_base_os_verification.txt` (real `build.prop` version/API/ABI, GMS/Play, ARM translation, Mesa DRI drivers), `05_boot_and_efi.txt`, `boot_layout.env`, and untouched boot backups.

### Step 3: Compile & Verify All 3 Native Android APKs

```bash
bash kedar-os/scripts/04_build_android_apps.sh "$WORK_DIR"
```

Compiles `com.kedar.gamingcenter`, `com.kedar.launcher`, and `com.kedar.store`, verifies `AndroidManifest.xml`, package IDs (`aapt2`), signatures (`apksigner`), and SHA-256 into `$WORK_DIR/reports/04_apk_verification.txt`.

### Step 4: Optional Boot Animation

Place `1366×768` PNG frames in `kedar-os/boot/part0/` (and optional `part1/`), then run:

```bash
bash kedar-os/scripts/08_generate_bootanimation.sh kedar-os/boot
```

### Step 5: Real `system.sfs` Integration (Requires `sudo` / Root)

```bash
sudo bash kedar-os/scripts/05_integrate_system_overlay.sh "$WORK_DIR"
```

Safely extracts and repacks `system.sfs` (nested ext4 `system.img`, direct SquashFS, or standalone `system.img`), preserving UID/GID, modes, symlinks, and xattrs (never passes `-all-root`), embedding all 3 APKs, `init.kedar.rc`, `kedar_build_overrides.prop`, `kedar_dock_config.json`, `kedar_systemui_defaults.xml`, `bootanimation.zip` (when built), and preserved wallpapers.

### Step 6: Master Hybrid UEFI/BIOS ISO (`xorriso`)

```bash
bash kedar-os/scripts/06_build_iso.sh "$WORK_DIR"
```

Uses `boot_layout.env` (never assumes root `efi.img`). Creating an ISO file does **NOT** prove it is bootable.

### Step 7: Structural Validation & Proof-of-Inclusion

```bash
sudo bash kedar-os/scripts/07_validate_iso.sh "$WORK_DIR/output/KEDAR-OS-Ultimate-Gaming-Edition-1.0-x86_64.iso" "$WORK_DIR"
```

Verifies ISO9660, El Torito boot records, and extracts the final ISO's `system.sfs`/`system.img` read-only to prove all 3 APKs and KEDAR system files are physically embedded.

### Step 8: Preliminary Headless QEMU Smoke Test (Optional)

```bash
bash kedar-os/scripts/10_qemu_smoke_test.sh "$WORK_DIR/output/KEDAR-OS-Ultimate-Gaming-Edition-1.0-x86_64.iso" "$WORK_DIR" auto
```

Verifies basic kernel/initrd initialization under QEMU only. **Physical Acer Aspire R3-131T boot testing remains `NOT TESTED` until performed via Live USB** (see `RECOVERY_GUIDE.md`).
