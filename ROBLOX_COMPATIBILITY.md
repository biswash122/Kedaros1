# ROBLOX COMPATIBILITY — Honest Engineering Assessment

## Policy

- Use **only** the official unmodified Roblox Android application (`com.roblox.client`).
- **Never** modify Roblox APKs, bypass anti-cheat, spoof hardware/OS versions in `build.prop`, or disable Android security.
- **Do not claim Roblox works** until installed, launched, and played on the physical Acer Aspire R3-131T.

## Verified Official Roblox Android Requirements (Checked 2026)

| Requirement | Official Roblox Spec | Base OS / Target Laptop Assessment |
|---|---|---|
| Minimum Android OS | **Android 8.0 (Oreo)** | Bliss OS 11.13 is nominally **Android 9 Pie (API 28)** — meets minimum API 26 **once verified** from extracted `build.prop`. |
| Minimum API Level | **API Level 26+** | `03_inspect_and_extract_iso.sh` reads real `ro.build.version.sdk` from `system/build.prop` and reports PASS/FAIL. |
| Graphics API | **OpenGL ES 3.0+** | Intel HD Graphics 400 (Braswell `0x22b1`) supports GLES 3.0+ under Mesa `i915`/`i965`/`crocus`, **NOT TESTED** on Live USB yet. |
| Practical RAM | **2–3 GB RAM** | **2 GB DDR3L** is right at the bare minimum; throttling or OOM kills are likely under heavy experiences. |
| CPU ABI & Anti-Cheat | **ARM64 focus** (+ selective x86/x86_64 builds); **Hyperion (Byfron)** anti-tamper | Mismatched sideloads or incompatible ARM translation layers can crash on launch. Verify real `libhoudini`/`libndk_translation` and GMS inside the extracted ISO. |

## Bliss OS Version Trade-Off (Intel Celeron N3050 + 2 GB RAM)

| Base ISO | Android Version | Default Kernel | Fit for 2 GB DDR3L / N3050 |
|---|---|---|---|
| **Bliss OS 11.13** (supplied filename) | Android 9 Pie (API 28) | Linux `4.19.x` | **Best practical fit** — lowest RAM/CPU overhead, mature Braswell `4.19` support; still unverified until extracted. |
| Bliss OS 14.x | Android 11 | Linux `5.4`/`5.10` | **Poor fit** — noticeably higher baseline RAM pressure on 2 GB DDR3L. |
| Bliss OS 15.x / 16.x | Android 12L / 13 | Linux `5.10`/`5.15`/`6.1` | **Not recommended** — heavy OOM swapping and sluggishness on N3050 + 2 GB RAM. |

## Open Verification Checklist (Pending Extracted ISO & Live USB)

| Check | Status | How to Verify |
|---|---|---|
| Base ISO actual Android version & API | NOT VERIFIED | Run `03_inspect_and_extract_iso.sh` (reads `03_base_os_verification.txt`). |
| GMS / Google Play certification | NOT VERIFIED | Check `Phonesky`/`GmsCore` in `03_base_os_verification.txt`; Play Integrity status on Live USB. |
| CPU ABI & translation (`x86_64`, `libhoudini`) | NOT VERIFIED | Inspect `ro.product.cpu.abilist` and `/system/lib64` via `03_base_os_verification.txt`. |
| Hardware GLES 3.0 (`i915` / Mesa) | NOT TESTED | Run `dumpsys SurfaceFlinger` on Live USB (must NOT fall back to `llvmpipe`). |
| Official Roblox install, Hyperion startup & gameplay | NOT TESTED | Install official unmodified Roblox (`com.roblox.client`) and test on Acer Aspire R3-131T. |
| 2 GB RAM stability, controls & thermals | NOT TESTED | Measure PSS memory, keyboard/mouse/touchpad controls, and temperature. |

## Performance Expectations

- **Target:** Stable, honest measured frame pacing (60 FPS is **not promised** on Celeron N3050 / Intel HD 400 / 2 GB RAM).
- Record real FPS, frame drops, free RAM, resolution (`1366×768` or `1280×720`), and temperature before reporting any result.
