# FILE INVENTORY — KEDAR OS (Phase A Audit + Phase 2 Additions)

## 1. Preserved Existing Files (Unchanged Core Workbench & Assets)

- `index.html` — HTML entry point with KEDAR OS title/meta and fonts (`Outfit`, `DM Sans`, `JetBrains Mono`)
- `metadata.json` — Project metadata
- `package.json`, `bun.lock`, `tsconfig.json`, `vite.config.ts` — Vite + React 19 + Tailwind CSS v4 config
- `src/main.tsx`, `src/index.css`, `src/App.tsx` — Engineering workbench shell
- `src/components/LogoMark.tsx` — Crown-and-K SVG emblem, raster logo wrapper, wallpaper canvas/image preview
- `src/components/StageInspector.tsx` — Beginner Stage 1–6 terminal workflow and output parser
- `src/components/WallpaperStudio.tsx` — 10-wallpaper gallery with fit/fill/center, favorites, and WebP/PNG export
- `src/components/DesktopWorkspace.tsx` — Interactive UX design preview (clearly labeled as preview, not live OS)
- `src/components/SourceExplorer.tsx` — File browser and script downloader
- `src/components/AuditsView.tsx` — Hardware, Base OS, Software, Service, and Intel HD 400 / Roblox audits
- `src/components/TestRegister.tsx` — 24-item test register with Markdown export
- `src/data/projectSpec.ts`, `src/data/wallpapers.ts`, `src/data/osFiles.ts` — Project data and asset metadata
- `src/assets/images/kedar_crown_logo_1798248189556.jpg` — Primary Crown-and-K emblem
- `src/assets/images/kedar_mountain_prime_1798248191596.jpg` — Wallpaper 01
- `src/assets/images/kedar_neon_valley_1798248191880.jpg` — Wallpaper 02
- `src/assets/images/kedar_midnight_crown_1798248191378.jpg` — Wallpaper 03
- `src/assets/images/kedar_cyber_horizon_1798248193007.jpg` — Wallpaper 04
- `src/assets/images/kedar_purple_aurora_1798248192437.jpg` — Wallpaper 05

## 2. Phase A Gaps & Bugs Found in Original Project

1. **Missing `MainActivity.kt`**: `AndroidManifest.xml` in `src/data/osFiles.ts` declared `.MainActivity`, but no `MainActivity.kt` existed.
2. **Missing Gradle Root & Wrapper Config**: No `settings.gradle.kts`, root `build.gradle.kts`, or `gradle.properties` existed on disk.
3. **Missing Android Resources**: No `res/layout/`, `res/values/strings.xml`, or `res/values/themes.xml` existed.
4. **Missing Native Launcher App**: Only `kedar_dock_config.json` existed; no actual `com.kedar.launcher` Kotlin Android project existed.
5. **Missing Real Boot Configurations**: No `grub.cfg` (UEFI) or `isolinux.cfg` (BIOS) existed on disk.
6. **Missing System Integration Files**: No `init.kedar.rc` or SystemUI overlay defaults existed on disk.
7. **Missing On-Disk Scripts & Docs**: All OS files existed only as JS strings in `src/data/osFiles.ts`, not as real files under `kedar-os/` or root `.md` docs.
8. **Missing ISO Validation Script & Automated Test Suite**: No `07_validate_iso.sh` or `validate_project.py` existed.
9. **Unsupported Assumptions Flagged**: Source Bliss OS 11.13 ISO filename suggests Android 9 Pie / Linux `4.19.122` / Mesa `20.1.0`, **none of which are verified** until inspected locally.
10. **Security Check**: Zero hardcoded API keys, secrets, or destructive `dd`/`mkfs` commands found in existing source.

## 3. Phase 2 Files Added On Disk

### Documentation (Root)
- `README.md`, `PROJECT_STATUS.md`, `FILE_INVENTORY.md`, `ARCHITECTURE.md`, `BUILD_GUIDE.md`
- `HARDWARE_COMPATIBILITY.md`, `ROBLOX_COMPATIBILITY.md`, `TEST_REPORT.md`, `SECURITY.md`, `RECOVERY_GUIDE.md`

### Native Android Projects (`kedar-os/android/`)
- `settings.gradle.kts`, `build.gradle.kts`, `gradle.properties`
- `gaming-center/app/build.gradle.kts`, `gaming-center/app/proguard-rules.pro`
- `gaming-center/app/src/main/AndroidManifest.xml`
- `gaming-center/app/src/main/java/com/kedar/gamingcenter/MainActivity.kt`
- `gaming-center/app/src/main/java/com/kedar/gamingcenter/SystemDiagnostics.kt`
- `gaming-center/app/src/main/java/com/kedar/gamingcenter/PerformanceProfiles.kt`
- `gaming-center/app/src/main/java/com/kedar/gamingcenter/ErrorReporter.kt`
- `gaming-center/app/src/main/res/layout/activity_main.xml`
- `gaming-center/app/src/main/res/values/colors.xml`, `strings.xml`, `themes.xml`
- `launcher/app/build.gradle.kts`, `launcher/app/src/main/AndroidManifest.xml`
- `launcher/app/src/main/java/com/kedar/launcher/LauncherActivity.kt`
- `launcher/app/src/main/java/com/kedar/launcher/DockStore.kt`
- `launcher/app/src/main/java/com/kedar/launcher/WallpaperManagerHelper.kt`
- `launcher/app/src/main/res/layout/activity_launcher.xml`
- `launcher/app/src/main/res/values/colors.xml`, `strings.xml`, `themes.xml`

### Boot, System & Configuration (`kedar-os/`)
- `boot/grub/grub.cfg`
- `boot/isolinux/isolinux.cfg`
- `boot/desc.txt`
- `system/init.kedar.rc`
- `system/kedar_build_overrides.prop`
- `system/kedar_dock_config.json`
- `system/overlay/kedar_systemui_defaults.xml`
- `configuration/zram_2gb_profile.sh`

### Build & Validation Scripts (`kedar-os/scripts/`)
- `01_verify_iso.sh`
- `02_check_build_prerequisites.sh`
- `03_inspect_and_extract_iso.sh`
- `04_build_android_apps.sh`
- `05_integrate_system_overlay.sh`
- `06_build_iso.sh`
- `07_validate_iso.sh`
- `08_generate_bootanimation.sh`
- `09_build_report.py`
- `validate_project.py`

## 4. Phase 3 Additions (`com.kedar.store` — KEDAR STORE)

- `kedar-os/android/store/app/build.gradle.kts`, `proguard-rules.pro`
- `kedar-os/android/store/app/src/main/AndroidManifest.xml`
- `kedar-os/android/store/app/src/main/res/xml/network_security_config.xml`
- `kedar-os/android/store/app/src/main/res/layout/activity_store.xml`
- `kedar-os/android/store/app/src/main/res/values/colors.xml`, `strings.xml`, `themes.xml`
- `kedar-os/android/store/app/src/main/java/com/kedar/store/StoreModels.kt`
- `kedar-os/android/store/app/src/main/java/com/kedar/store/TrustedRepositories.kt`
- `kedar-os/android/store/app/src/main/java/com/kedar/store/RepositoryClient.kt`
- `kedar-os/android/store/app/src/main/java/com/kedar/store/CompatibilityChecker.kt`
- `kedar-os/android/store/app/src/main/java/com/kedar/store/ApkSecurityVerifier.kt`
- `kedar-os/android/store/app/src/main/java/com/kedar/store/ApkInstaller.kt`
- `kedar-os/android/store/app/src/main/java/com/kedar/store/InstalledAppsManager.kt`
- `kedar-os/android/store/app/src/main/java/com/kedar/store/MainActivity.kt`
- `kedar-os/android/store/app/src/test/java/com/kedar/store/StoreSecurityTestSpecs.kt`

## 5. Final CI/CD & Verification Additions

- `.github/workflows/build-kedar-os.yml` — Automated Ubuntu GitHub Actions workflow (validates, builds & verifies all 3 APKs, packages source ZIP, optional ISO build + proof validation + QEMU smoke test)
- `kedar-os/scripts/10_qemu_smoke_test.sh` — Preliminary headless UEFI/BIOS QEMU boot smoke test
- `kedar-os/android/launcher/app/proguard-rules.pro` — ProGuard rules for KEDAR Launcher release builds

## 6. Official 11-Page Website & GitHub Pages Additions

- `.github/workflows/deploy-website.yml` — Automated GitHub Pages build/deploy workflow (`VITE_BASE_PATH` subpath-safe)
- `src/data/releaseInfo.ts` — Single source of truth for `OFFICIAL_RELEASE` (`isoReady: false`), status matrix, changelog, and `resolveAssetUrl()`
- `src/components/site/SitePages.tsx` — `HomePage`, `FeaturesPage`, `ScreenshotsPage`, `RequirementsPage`, `InstallPage`
- `src/components/site/DownloadAndInfoPages.tsx` — `DownloadPage` (`ISO BUILD NOT READY`), `ChangelogPage`, `AboutPage`, `SupportPage`, `PrivacyPolicyPage`
- `src/components/site/WorkbenchShell.tsx` — Preserved Engineering Workbench mounted at `#/workbench`
- `src/App.tsx` — Hash-routed 11-page shell with strict 3-zone header, mobile menu, dynamic SEO meta, skip link, and structured footer
- `index.html` — Crown-and-K inline SVG favicon, `theme-color`, OpenGraph/Twitter cards, and `SoftwareApplication` JSON-LD

## 7. Wallpapers Status

Wallpapers `01`–`05` exist as generated raster `.jpg` assets in `src/assets/images/`. Wallpapers `06`–`10` (`Gaming Grid`, `Dark Minimal`, `Abstract Energy`, `KEDAR Pro`, `Gaming Night`) are rendered procedurally at up to `1920×1080` in `src/data/wallpapers.ts` and can be exported directly as WebP/PNG in the Wallpaper Studio before running `05_integrate_system_overlay.sh`.
