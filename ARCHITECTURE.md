# ARCHITECTURE — KEDAR OS (Ultimate Gaming Edition)

## Design Principles

1. **Real Android-x86 Base:** Bootstraps from a verified Android-x86 / Bliss OS x86_64 image (`kernel`, `initrd.img`, `system.sfs` / `system.img`, `ramdisk.img`, `efi.img`). Never replaces or fabricates a kernel.
2. **2 GB RAM Budget:** No heavy background daemons, no Chromium WebView embedded inside launcher/gaming center, no expensive live blurs, zero fake RAM cleaners.
3. **Clear Privilege Boundary:** Ordinary Android app code lives cleanly in `com.kedar.gamingcenter` and `com.kedar.launcher`; OS-level customizations live separately in `kedar-os/system/` and `kedar-os/boot/`.
4. **Safety First:** Preserves PrimeOS 0.6.1 boot entries, never auto-formats eMMC, never disables thermal management, never alters Android security/SELinux/Play Protect.

## Component Layers

### Layer 1: Firmware & Boot (`kedar-os/boot/`)
- **Insyde UEFI (x86_64):** `EFI/BOOT/BOOTx64.EFI` loads `boot/grub/grub.cfg` with safe modes:
  1. Live Mode — Hardware Accelerated (`nomodeset` off, `i915` default)
  2. Live Mode — Safe Graphics (`nomodeset xforcevesa`, fallback if Intel HD 400 fails)
  3. Live Mode — Low Memory Debug (`DEBUG=2`, console log for diagnosing boot/driver issues)
  4. Reboot / UEFI Firmware Settings
  - *Intentional omission:* No unattended auto-install or eMMC auto-format entry.
- **Legacy BIOS:** `boot/isolinux/isolinux.cfg` mirrors safe live entries for portability.
- **Boot Animation:** `boot/desc.txt` specifies `1366 768 30` (native Acer Aspire R3-131T panel) packaged uncompressed (`zip -0`).

### Layer 2: Android-x86 System Integration (`kedar-os/system/`)
- `init.kedar.rc` — Optional `post-fs-data` / `boot` hook inspecting `zram0` with safe `lz4` proposal (never disables `thermald` or SELinux).
- `kedar_build_overrides.prop` — Custom `ro.kedar.*` metadata only. **Never modifies `ro.build.version.release`, `ro.build.version.sdk`, or CPU ABIs.**
- `overlay/kedar_systemui_defaults.xml` — Dark navy/electric blue default theme colors and lightweight animation flags.
- `kedar_dock_config.json` — Default pinned shortcuts for Home, Browser, Files, Roblox, Gaming Center, Settings, Gallery, Music, Terminal.

### Layer 3: Native Android Applications (`kedar-os/android/`)
- **KEDAR Gaming Center (`com.kedar.gamingcenter`)**:
  - `MainActivity.kt` — Native XML UI (`activity_main.xml`), zero heavy libraries, displays real system snapshot, installed game discovery, Roblox shortcut (verified dynamically via `PackageManager`), profile selector, diagnostics export.
  - `SystemDiagnostics.kt` — Reads `ActivityManager.MemoryInfo`, `StatFs`, `/proc/version`, `/proc/cpuinfo`, `/proc/stat` CPU snapshot, `/sys/class/thermal/thermal_zone0/temp`, PCI graphics sysfs info (`/sys/bus/pci/devices`), network connectivity, and Roblox installation state.
  - `PerformanceProfiles.kt` — **Balanced**, **Gaming**, **Battery Saver** (safe reversible settings; clearly warns if `WRITE_SECURE_SETTINGS` is not granted rather than silently pretending it succeeded).
  - `ErrorReporter.kt` — Captures uncaught exceptions and manual diagnostic snapshots into app-private storage (`kedar_diagnostics.txt`) with share/export support.
- **KEDAR Desktop Launcher (`com.kedar.launcher`)**:
  - `LauncherActivity.kt` — `HOME` + `DEFAULT` Android launcher with app discovery (`PackageManager`), live search, category filter, bottom translucent dock, wallpaper trigger, quick settings shortcut, Android power/settings intents.
  - `DockStore.kt` — Persistent pinned dock order in `SharedPreferences` matching `kedar_dock_config.json` defaults.
  - `WallpaperManagerHelper.kt` — Applies real wallpaper images via `android.app.WallpaperManager` with scale crop modes.

### Layer 4: Engineering Workbench (`src/`)
- Existing React 19 + TypeScript + Vite web application preserved as the companion project dashboard, wallpaper multi-resolution exporter, and Stage 1–6 terminal output parser. **Explicitly NOT the OS itself.**
