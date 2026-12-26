# SECURITY — KEDAR OS Engineering Rules

## Baseline Protections

1. **Preserve Android Security Model:**
   - Never disable SELinux (`setenforce 0`), Android app sandboxing, Google Play Protect, or APK signature verification.
   - Never spoof `ro.build.version.release`, `ro.build.version.sdk`, or CPU ABI properties.
2. **Preserve Hardware Safety:**
   - Never disable thermal protection (`thermald`, kernel thermal zones, CPU frequency ceilings).
   - Never attempt unsafe overclocking or undervolting on the Acer Aspire R3-131T.
3. **Storage & Boot Safety:**
   - Scripts never run `mkfs`, `fdisk`, `parted`, or `dd of=/dev/...` automatically.
   - Original Bliss OS ISO is treated as strictly read-only (`01_verify_iso.sh` and `03_inspect_and_extract_iso.sh`).
   - GRUB/ISOLINUX configs intentionally omit unattended install / auto-format entries.
4. **Application Permissions (`com.kedar.gamingcenter`, `com.kedar.launcher`, `com.kedar.store`):**
   - `com.kedar.gamingcenter`: requests only `ACCESS_NETWORK_STATE`; `WRITE_SECURE_SETTINGS` is never bypassed.
   - `com.kedar.launcher`: requests only `SET_WALLPAPER` and launcher `<queries>`.
   - `com.kedar.store`: enforces HTTPS-only (`cleartextTrafficPermitted="false"`, `usesCleartextTraffic="false"`), official F-Droid allowlist only, redirect downgrade protection, mandatory SHA-256 hash verification, `PackageManager` package identity & signing-certificate continuity on updates, and Android `PackageInstaller` user-confirmed installs (`USER_ACTION_REQUIRED`). Zero silent installs, zero root required, zero arbitrary untrusted APK sites, zero redistributed Google Play binaries.
5. **No Secrets or Suspicious Binaries:**
   - No hardcoded API keys, tokens, or third-party unsigned APKs.
   - Official Roblox APK must only be installed directly from official trusted distribution (Google Play Store or verified official source).
6. **Known Security Trade-offs to Note:**
   - If the base ISO turns out to be Android 9 Pie (Bliss OS 11.13 from 2020), it no longer receives Android upstream security patches. Keep this documented clearly and avoid storing sensitive banking/personal credentials on an unpatched legacy OS.
