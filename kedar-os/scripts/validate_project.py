#!/usr/bin/env python3
"""Automated source, manifest, XML, JSON, script, pipeline, and safety validator for KEDAR OS."""

import json
import py_compile
import re
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RESULTS = []


def record(name: str, expected: str, actual: str, passed: bool, error: str = ""):
    RESULTS.append({
        "name": name,
        "expected": expected,
        "actual": actual,
        "status": "PASS" if passed else "FAIL",
        "error": error,
    })


def check_required_files():
    required = [
        "README.md",
        "PROJECT_STATUS.md",
        "FILE_INVENTORY.md",
        "ARCHITECTURE.md",
        "BUILD_GUIDE.md",
        "HARDWARE_COMPATIBILITY.md",
        "ROBLOX_COMPATIBILITY.md",
        "TEST_REPORT.md",
        "SECURITY.md",
        "RECOVERY_GUIDE.md",
        "kedar-os/android/settings.gradle.kts",
        "kedar-os/android/build.gradle.kts",
        "kedar-os/android/gradle.properties",
        "kedar-os/android/gaming-center/app/src/main/AndroidManifest.xml",
        "kedar-os/android/gaming-center/app/src/main/java/com/kedar/gamingcenter/MainActivity.kt",
        "kedar-os/android/gaming-center/app/src/main/java/com/kedar/gamingcenter/SystemDiagnostics.kt",
        "kedar-os/android/gaming-center/app/src/main/java/com/kedar/gamingcenter/PerformanceProfiles.kt",
        "kedar-os/android/gaming-center/app/src/main/java/com/kedar/gamingcenter/ErrorReporter.kt",
        "kedar-os/android/launcher/app/src/main/AndroidManifest.xml",
        "kedar-os/android/launcher/app/src/main/java/com/kedar/launcher/LauncherActivity.kt",
        "kedar-os/android/launcher/app/src/main/java/com/kedar/launcher/DockStore.kt",
        "kedar-os/android/launcher/app/src/main/java/com/kedar/launcher/WallpaperManagerHelper.kt",
        "kedar-os/android/store/app/build.gradle.kts",
        "kedar-os/android/store/app/src/main/AndroidManifest.xml",
        "kedar-os/android/store/app/src/main/res/xml/network_security_config.xml",
        "kedar-os/android/store/app/src/main/java/com/kedar/store/MainActivity.kt",
        "kedar-os/android/store/app/src/main/java/com/kedar/store/TrustedRepositories.kt",
        "kedar-os/android/store/app/src/main/java/com/kedar/store/RepositoryClient.kt",
        "kedar-os/android/store/app/src/main/java/com/kedar/store/CompatibilityChecker.kt",
        "kedar-os/android/store/app/src/main/java/com/kedar/store/ApkSecurityVerifier.kt",
        "kedar-os/android/store/app/src/main/java/com/kedar/store/ApkInstaller.kt",
        "kedar-os/android/store/app/src/main/java/com/kedar/store/InstalledAppsManager.kt",
        "kedar-os/android/store/app/src/test/java/com/kedar/store/StoreSecurityTestSpecs.kt",
        "kedar-os/boot/grub/grub.cfg",
        "kedar-os/boot/isolinux/isolinux.cfg",
        "kedar-os/boot/desc.txt",
        "kedar-os/system/init.kedar.rc",
        "kedar-os/system/kedar_build_overrides.prop",
        "kedar-os/system/kedar_dock_config.json",
        "kedar-os/android/launcher/app/proguard-rules.pro",
        "kedar-os/scripts/09_build_report.py",
        "kedar-os/scripts/10_qemu_smoke_test.sh",
        ".github/workflows/build-kedar-os.yml",
    ]
    missing = [p for p in required if not (ROOT / p).is_file()]
    record(
        "Required project structure & 10 docs",
        f"All {len(required)} required files exist",
        f"{len(required) - len(missing)}/{len(required)} found",
        len(missing) == 0,
        f"Missing: {', '.join(missing)}" if missing else "",
    )


def check_xml_files():
    xml_files = list((ROOT / "kedar-os").rglob("*.xml"))
    bad = []
    for f in xml_files:
        try:
            ET.parse(f)
        except ET.ParseError as e:
            bad.append(f"{f.relative_to(ROOT)}: {e}")
    record(
        "XML manifests & Android resources validity",
        f"All {len(xml_files)} XML files parse cleanly",
        f"{len(xml_files) - len(bad)}/{len(xml_files)} valid",
        len(bad) == 0,
        "; ".join(bad),
    )


def check_json_dock():
    dock_path = ROOT / "kedar-os/system/kedar_dock_config.json"
    try:
        data = json.loads(dock_path.read_text(encoding="utf-8"))
        ok = isinstance(data.get("pinnedShortcuts"), list) and len(data["pinnedShortcuts"]) >= 5
        record(
            "Dock configuration JSON validity",
            "Valid JSON with >= 5 pinnedShortcuts",
            f"Valid JSON with {len(data.get('pinnedShortcuts', []))} shortcuts",
            ok,
        )
    except Exception as e:
        record("Dock configuration JSON validity", "Valid JSON", "Parse failed", False, str(e))


def check_bash_syntax():
    scripts = sorted((ROOT / "kedar-os").rglob("*.sh"))
    errors = []
    for s in scripts:
        proc = subprocess.run(["bash", "-n", str(s)], capture_output=True, text=True)
        if proc.returncode != 0:
            errors.append(f"{s.relative_to(ROOT)}: {proc.stderr.strip()}")
    record(
        "Shell script syntax (bash -n)",
        f"All {len(scripts)} shell scripts pass bash -n",
        f"{len(scripts) - len(errors)}/{len(scripts)} passed",
        len(errors) == 0,
        "; ".join(errors),
    )


def check_python_syntax():
    py_files = sorted((ROOT / "kedar-os").rglob("*.py"))
    errors = []
    for p in py_files:
        try:
            py_compile.compile(str(p), doraise=True)
        except py_compile.PyCompileError as e:
            errors.append(f"{p.relative_to(ROOT)}: {e}")
    record(
        "Python script syntax (py_compile)",
        f"All {len(py_files)} Python scripts compile cleanly",
        f"{len(py_files) - len(errors)}/{len(py_files)} passed",
        len(errors) == 0,
        "; ".join(errors),
    )


def check_boot_safety():
    grub = (ROOT / "kedar-os/boot/grub/grub.cfg").read_text(encoding="utf-8")
    iso_cfg = (ROOT / "kedar-os/boot/isolinux/isolinux.cfg").read_text(encoding="utf-8")
    combined = (grub + "\n" + iso_cfg).lower()
    has_enforcing = "androidboot.selinux=enforcing" in combined
    has_safe_gfx = "nomodeset" in combined
    has_auto_install = bool(re.search(r"\bauto_install\b|\binstall=1\b|\bmkfs\b", combined))
    ok = has_enforcing and has_safe_gfx and not has_auto_install
    record(
        "GRUB/ISOLINUX safety & fallback rules",
        "SELinux enforcing, nomodeset fallback, zero auto-install/mkfs",
        f"selinux={has_enforcing}, safe_gfx={has_safe_gfx}, auto_install={has_auto_install}",
        ok,
    )


def check_prop_integrity():
    prop = (ROOT / "kedar-os/system/kedar_build_overrides.prop").read_text(encoding="utf-8")
    active_lines = [ln.strip() for ln in prop.splitlines() if ln.strip() and not ln.strip().startswith("#")]
    spoof = [ln for ln in active_lines if "ro.build.version." in ln or "ro.product.cpu.abi" in ln]
    record(
        "No fake Android version/ABI spoofing",
        "Zero active ro.build.version.* or ABI overrides",
        f"{len(spoof)} spoof lines found",
        len(spoof) == 0,
        ", ".join(spoof),
    )


def check_security_scan():
    targets = list((ROOT / "kedar-os").rglob("*"))
    dangerous = []
    patterns = [r"\bdd\s+[^\n]*of=/dev/", r"\bmkfs\.", r"\bparted\b", r"setenforce\s+0", r"AIza[0-9A-Za-z_-]{20,}"]
    for p in targets:
        if not p.is_file() or p.suffix in {".jpg", ".png", ".webp", ".zip", ".iso"}:
            continue
        text = p.read_text(encoding="utf-8", errors="ignore")
        for pat in patterns:
            for line in text.splitlines():
                if re.search(pat, line) and not line.strip().startswith("#") and p.suffix in {".sh", ".kt", ".rc", ".cfg"}:
                    dangerous.append(f"{p.relative_to(ROOT)} matched {pat}")
    record(
        "Security & destructive command scan",
        "No dd of=/dev/, mkfs, parted, setenforce 0, or hardcoded API keys",
        f"{len(dangerous)} findings",
        len(dangerous) == 0,
        "; ".join(dangerous),
    )


def check_pipeline_contracts():
    s03 = (ROOT / "kedar-os/scripts/03_inspect_and_extract_iso.sh").read_text(encoding="utf-8")
    s05 = (ROOT / "kedar-os/scripts/05_integrate_system_overlay.sh").read_text(encoding="utf-8")
    s06 = (ROOT / "kedar-os/scripts/06_build_iso.sh").read_text(encoding="utf-8")
    s07 = (ROOT / "kedar-os/scripts/07_validate_iso.sh").read_text(encoding="utf-8")

    issues = []
    if "report_el_torito" not in s03 or "boot_layout.env" not in s03:
        issues.append("03 missing El Torito detection / boot_layout.env")
    if "KedarGamingCenter.apk" not in s05 or "KedarLauncher.apk" not in s05 or "KedarStore.apk" not in s05:
        issues.append("05 missing real APK integration (Gaming Center / Launcher / Store)")
    if "unsquashfs" not in s05 or "mksquashfs" not in s05 or "system.img" not in s05:
        issues.append("05 missing nested system.sfs/system.img repack")
    if re.search(r"^\s*mksquashfs[^\n]*-all-root", s05, flags=re.MULTILINE):
        issues.append("05 must NOT pass -all-root to mksquashfs")
    if "source \"$LAYOUT_ENV\"" not in s06 or "$EFI_IMG_REL" not in s06:
        issues.append("06 must use detected EFI_IMG_REL from boot_layout.env")
    if "ISO built successfully" in s06:
        issues.append("06 must not prematurely claim ISO built successfully / bootable")
    if (
        "app/KedarGamingCenter/KedarGamingCenter.apk" not in s07
        or "app/KedarLauncher/KedarLauncher.apk" not in s07
        or "app/KedarStore/KedarStore.apk" not in s07
    ):
        issues.append("07 missing proof-of-inclusion checks for all 3 APKs inside final ISO")

    record(
        "Build pipeline contracts (Steps 03, 05, 06, 07)",
        "Dynamic boot detection, real system.sfs 3-APK integration, proof-of-inclusion, honest reporting",
        "All contracts satisfied" if not issues else f"{len(issues)} issue(s)",
        len(issues) == 0,
        "; ".join(issues),
    )


def check_store_security():
    net_cfg = (ROOT / "kedar-os/android/store/app/src/main/res/xml/network_security_config.xml").read_text(encoding="utf-8")
    manifest = (ROOT / "kedar-os/android/store/app/src/main/AndroidManifest.xml").read_text(encoding="utf-8")
    settings = (ROOT / "kedar-os/android/settings.gradle.kts").read_text(encoding="utf-8")
    installer = (ROOT / "kedar-os/android/store/app/src/main/java/com/kedar/store/ApkInstaller.kt").read_text(encoding="utf-8")
    verifier = (ROOT / "kedar-os/android/store/app/src/main/java/com/kedar/store/ApkSecurityVerifier.kt").read_text(encoding="utf-8")
    repos = (ROOT / "kedar-os/android/store/app/src/main/java/com/kedar/store/TrustedRepositories.kt").read_text(encoding="utf-8")

    issues = []
    if 'cleartextTrafficPermitted="false"' not in net_cfg or 'usesCleartextTraffic="false"' not in manifest:
        issues.append("HTTPS-only cleartext blocking missing")
    if 'include(":store:app")' not in settings:
        issues.append(":store:app not included in settings.gradle.kts")
    if "https://f-droid.org/repo" not in repos:
        issues.append("Official F-Droid repository URL missing")
    if "computeSha256" not in verifier or "extractCertSha256Set" not in verifier:
        issues.append("SHA-256 or signing certificate verification missing")
    if "USER_ACTION_REQUIRED" not in installer or "STATUS_PENDING_USER_ACTION" not in installer:
        issues.append("User-confirmed PackageInstaller flow missing")

    record(
        "KEDAR STORE security & Gradle integration",
        "HTTPS-only, F-Droid repo, SHA-256 + cert check, user-confirmed PackageInstaller, :store:app registered",
        "All store checks passed" if not issues else f"{len(issues)} issue(s)",
        len(issues) == 0,
        "; ".join(issues),
    )


def check_ci_and_gaming_center():
    wf = (ROOT / ".github/workflows/build-kedar-os.yml").read_text(encoding="utf-8")
    gc_profiles = (ROOT / "kedar-os/android/gaming-center/app/src/main/java/com/kedar/gamingcenter/PerformanceProfiles.kt").read_text(encoding="utf-8")
    s04 = (ROOT / "kedar-os/scripts/04_build_android_apps.sh").read_text(encoding="utf-8")
    s03 = (ROOT / "kedar-os/scripts/03_inspect_and_extract_iso.sh").read_text(encoding="utf-8")

    issues = []
    for p in ("BALANCED", "GAMING", "BATTERY_SAVER", "LOW_MEMORY"):
        if p not in gc_profiles:
            issues.append(f"Missing Gaming Center profile: {p}")
    if "aapt2" not in s04 or "apksigner" not in s04 or "04_apk_verification.txt" not in s04:
        issues.append("04 missing aapt2/apksigner verification report")
    if "03_base_os_verification.txt" not in s03 or "build.prop" not in s03:
        issues.append("03 missing real build.prop inspection")
    if "iso_url" not in wf or "upload-artifact@v4" not in wf or "10_qemu_smoke_test.sh" not in wf:
        issues.append("GitHub Actions workflow missing iso_url input, artifacts, or QEMU step")
    if "blissos.org/downloads" in wf.lower() or "sourceforge.net/projects" in wf.lower():
        issues.append("Workflow must not hardcode/invent a base ISO download URL")

    record(
        "CI workflow, 4 Gaming Center profiles & base OS checks",
        "4 profiles, aapt2/apksigner, build.prop check, no hardcoded ISO URL",
        "All checks passed" if not issues else f"{len(issues)} issue(s)",
        len(issues) == 0,
        "; ".join(issues),
    )


def check_build_report_smoke():
    script = ROOT / "kedar-os/scripts/09_build_report.py"
    with tempfile.TemporaryDirectory() as td:
        p1 = subprocess.run(
            [sys.executable, str(script), "--work-dir", td, "--stage", "iso_creation", "--status", "PASS", "--detail", "smoke"],
            capture_output=True,
            text=True,
        )
        p2 = subprocess.run(
            [sys.executable, str(script), "--work-dir", td, "--stage", "hardware_boot_testing", "--status", "PASS"],
            capture_output=True,
            text=True,
        )
        data = json.loads((Path(td) / "reports/build_status.json").read_text(encoding="utf-8"))
        hw_status = data["stages"]["hardware_boot_testing"]["status"]
        ok = p1.returncode == 0 and p2.returncode != 0 and hw_status == "NOT TESTED"
        record(
            "6-stage build report generator smoke test",
            "Separates iso_creation from hardware_boot_testing; refuses unproven PASS",
            f"p1={p1.returncode}, p2_rejected={p2.returncode != 0}, hw_status={hw_status}",
            ok,
            p1.stderr.strip(),
        )


def check_assets():
    img_dir = ROOT / "src/assets/images"
    imgs = sorted(img_dir.glob("*.jpg")) if img_dir.is_dir() else []
    record(
        "Generated KEDAR branding & wallpaper assets",
        "At least 6 raster assets preserved in src/assets/images/",
        f"{len(imgs)} image assets found",
        len(imgs) >= 6,
    )


def main():
    check_required_files()
    check_xml_files()
    check_json_dock()
    check_bash_syntax()
    check_python_syntax()
    check_boot_safety()
    check_prop_integrity()
    check_security_scan()
    check_pipeline_contracts()
    check_store_security()
    check_ci_and_gaming_center()
    check_build_report_smoke()
    check_assets()

    failed = 0
    for r in RESULTS:
        print(f"[{r['status']}] {r['name']}: {r['actual']}")
        if r["error"]:
            print(f"       Detail: {r['error']}")
        if r["status"] != "PASS":
            failed += 1

    print(f"\nSummary: {len(RESULTS) - failed}/{len(RESULTS)} checks passed, {failed} failed.")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
