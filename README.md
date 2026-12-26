# KEDAR OS — Ultimate Gaming Edition

**Power your play.** Built for immersion. Designed for performance.

KEDAR OS is an x86_64 Android desktop operating system engineering project targeted at the **Acer Aspire R3-131T** (Intel Celeron N3050, 2 cores, 2 GB DDR3L-1600 RAM, Intel HD Graphics 400 / Braswell `0x22b1`, 32 GB eMMC, Insyde UEFI BIOS).

> **Honest Build Status:** This repository contains the complete **source code**, **three native Android apps** (`com.kedar.gamingcenter`, `com.kedar.launcher`, `com.kedar.store`), **GRUB/UEFI & BIOS boot configurations**, **system integration overlays**, **reproducible Linux build/validation scripts**, **GitHub Actions CI/CD workflows** (`.github/workflows/build-kedar-os.yml` and `.github/workflows/deploy-website.yml`), **brand/wallpaper assets**, and the **11-page official KEDAR OS website + Engineering Workbench**. No compiled `.apk` or bootable `.iso` was built inside the Google AI Studio sandbox because `java`, `gradle`, Android SDK, `squashfs-tools`, `xorriso`, `qemu-system-x86_64`, and the supplied Bliss OS ISO are absent here.

## Repository Layout

- `src/` — Complete 11-page official KEDAR OS website (Home, Download, Features, Screenshots, Wallpapers, Requirements, Install, Changelog, About, Support, Privacy) plus Engineering Workbench (`#/workbench`)
- `src/assets/images/` — Original generated Crown-and-K logo and 5 raster wallpapers (`wp-01` to `wp-05`)
- `.github/workflows/build-kedar-os.yml` — Automated Ubuntu CI/CD workflow (validates, compiles & verifies all 3 APKs, packages source ZIP, and optionally downloads/verifies/integrates/builds/validates/QEMU-smoke-tests `KEDAR-OS-Ultimate-Gaming-Edition-1.0-x86_64.iso`)
- `.github/workflows/deploy-website.yml` — Automated GitHub Pages workflow building `dist/` with subpath-safe assets and deploying via `actions/deploy-pages@v4`
- `kedar-os/android/` — Native Gradle + Kotlin Android projects:
  - `gaming-center/` (`com.kedar.gamingcenter` — Balanced, Gaming, Battery Saver, Low Memory profiles)
  - `launcher/` (`com.kedar.launcher`)
  - `store/` (`com.kedar.store` — Official F-Droid HTTPS repository, SHA-256 + signing cert check, user-confirmed `PackageInstaller`)
- `kedar-os/boot/` — UEFI GRUB (`grub.cfg`), BIOS ISOLINUX (`isolinux.cfg`), and `desc.txt` bootanimation spec
- `kedar-os/system/` — Safe `init.kedar.rc`, `kedar_build_overrides.prop`, SystemUI overlay defaults, and `kedar_dock_config.json`
- `kedar-os/configuration/` — Reversible 2 GB RAM ZRAM inspection/test script
- `kedar-os/scripts/` — Reproducible bash/Python build & validation scripts (`01` through `10`) + `validate_project.py`

## Quick Start (Least Manual Work)

1. **Automated Build & Website Deploy via GitHub Actions (Recommended):**
   - Push/sync this repository to `https://github.com/biswash122/Kedar-os` (currently empty).
   - Enable **Settings → Pages → Source: GitHub Actions** so `deploy-website.yml` publishes the official website.
   - The **Build KEDAR OS** workflow automatically runs `validate_project.py`, compiles & verifies `KedarGamingCenter.apk`, `KedarLauncher.apk`, and `KedarStore.apk`, and uploads downloadable APK + source ZIP artifacts.
   - To build the real ISO, provide the Bliss OS ISO via `inputs.iso_url`, `secrets.BLISS_ISO_URL`, or a GitHub Release tagged `base-iso`, then run **Actions → Build KEDAR OS** to produce `KEDAR-OS-Ultimate-Gaming-Edition-1.0-x86_64.iso` + `.sha256` + validation reports.
2. **Local Automated Validation (works immediately on Linux/macOS):**
   ```bash
   python3 kedar-os/scripts/validate_project.py
   ```
3. **Verify your local Bliss OS ISO read-only (run on PrimeOS 0.6.1 or Linux):**
   ```bash
   bash kedar-os/scripts/01_verify_iso.sh "/storage/emulated/0/Download/Bliss-v11.13--OFFICIAL-20201113-1525_x86_64_k-k4.19.122-ax86-ga-rmi_m-20.1.0-llvm90_dgc-t3_gms_intelhd.iso"
   ```
4. **Always test via Live USB on your 8 GB drive first** — see `RECOVERY_GUIDE.md`. Never format internal eMMC.

## Documentation Index

1. `PROJECT_STATUS.md` — Phase-by-phase honest status register
2. `FILE_INVENTORY.md` — Phase A inventory of preserved, repaired, and newly added files
3. `ARCHITECTURE.md` — System, app, desktop, and boot architecture
4. `BUILD_GUIDE.md` — External Linux build environment setup and reproducible ISO pipeline
5. `HARDWARE_COMPATIBILITY.md` — Acer Aspire R3-131T / Braswell `0x22b1` engineering profile
6. `ROBLOX_COMPATIBILITY.md` — Official Roblox Android requirements and open verification items
7. `TEST_REPORT.md` — Automated validation results and pending hardware/boot tests
8. `SECURITY.md` — Security guardrails, permissions, and forbidden modifications
9. `RECOVERY_GUIDE.md` — Non-destructive backup, Live USB workflow, and PrimeOS rollback
