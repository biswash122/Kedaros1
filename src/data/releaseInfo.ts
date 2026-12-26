export type ReleaseCheckStatus = 'PASS' | 'FAIL' | 'BLOCKED' | 'NOT TESTED';

export interface ReleasePhaseRow {
  phase: string;
  item: string;
  status: ReleaseCheckStatus;
  detail: string;
}

/**
 * Resolves static image URLs safely both at root ('/') and under GitHub Pages subpaths ('/Kedar-os/').
 */
export function resolveAssetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = path.startsWith('/') ? path.slice(1) : path;
  return `${normalizedBase}${normalizedPath}`;
}

/**
 * Single source of truth for the official ISO download page.
 * NEVER set `isoReady: true` or add a download URL until the real ISO has been built,
 * verified with 07_validate_iso.sh, hashed with sha256sum, and uploaded to a reliable HTTPS host.
 */
export const OFFICIAL_RELEASE = {
  isoReady: false,
  isoFilename: 'KEDAR-OS-Ultimate-Gaming-Edition-1.0-x86_64.iso',
  version: '1.0',
  edition: 'Ultimate Gaming Edition',
  architecture: 'x86_64',
  targetDevice: 'Acer Aspire R3-131T',
  isoDownloadUrl: '',
  isoSizeLabel: 'Pending ISO build',
  isoSha256: 'Pending ISO build',
  baseIsoFilename:
    'Bliss-v11.13--OFFICIAL-20201113-1525_x86_64_k-k4.19.122-ax86-ga-rmi_m-20.1.0-llvm90_dgc-t3_gms_intelhd.iso',
  baseIsoRefSha256: '8be22c015664f9b4d5209dcf81ae3e7735e727fb14599ccc31b08b7d61f83064',
  baseIsoShaStatus: 'Unverified reference checksum — must be verified against the real ISO file.',
  githubRepoUrl: 'https://github.com/biswash122/Kedar-os',
  githubActionsUrl: 'https://github.com/biswash122/Kedar-os/actions',
  githubPagesExpectedUrl: 'https://biswash122.github.io/Kedar-os/',
  releaseDate: 'Pending first verified ISO build',
};

export const RELEASE_STATUS_MATRIX: ReleasePhaseRow[] = [
  {
    phase: 'Phase 1',
    item: 'Existing project preservation & inventory',
    status: 'PASS',
    detail: 'Logo, 10 wallpapers, 3 Kotlin apps, scripts, and 10 docs preserved intact.',
  },
  {
    phase: 'Phase 2',
    item: 'Base ISO verification & build environment',
    status: 'BLOCKED',
    detail: 'Bliss OS ISO is not attached in this environment; JDK/SDK/xorriso/squashfs-tools/sudo are absent.',
  },
  {
    phase: 'Phase 3',
    item: 'OS source & native Android apps (3 apps)',
    status: 'PASS',
    detail: 'Source validated (13/13 checks, 0 missing Android resource refs). APK compilation is BLOCKED here.',
  },
  {
    phase: 'Phase 4',
    item: 'Real ISO build (KEDAR-OS-Ultimate-Gaming-Edition-1.0-x86_64.iso)',
    status: 'BLOCKED',
    detail: 'Requires verified base ISO + GitHub Actions or Linux host with root/xorriso/squashfs-tools.',
  },
  {
    phase: 'Phase 5',
    item: 'ISO structural validation & QEMU boot test',
    status: 'NOT TESTED',
    detail: 'No final ISO exists yet. Automated proof-of-inclusion and QEMU scripts are ready.',
  },
  {
    phase: 'Phase 6',
    item: 'Official 11-page KEDAR OS website',
    status: 'PASS',
    detail: 'Complete responsive site, wallpaper studio, SEO, favicon, and accessibility built in React/Vite.',
  },
  {
    phase: 'Phase 7',
    item: 'ISO download system connection',
    status: 'PASS',
    detail: 'Displays "ISO BUILD NOT READY" honestly until a real built ISO URL and SHA-256 are supplied.',
  },
  {
    phase: 'Phase 8',
    item: 'GitHub push & public GitHub Pages deployment',
    status: 'BLOCKED',
    detail: 'biswash122/Kedar-os is currently empty and this sandbox has no GitHub write credentials.',
  },
  {
    phase: 'Hardware',
    item: 'Acer Aspire R3-131T Live USB boot & Roblox test',
    status: 'NOT TESTED',
    detail: 'Requires flashing the real ISO to an 8 GB USB drive and testing on the physical laptop.',
  },
];

export const CHANGELOG_ENTRIES = [
  {
    version: '1.0 — Website & Release Architecture',
    date: 'December 2026',
    status: 'PASS' as ReleaseCheckStatus,
    notes: [
      'Built the complete 11-page responsive KEDAR OS official website (Home, Download, Features, Screenshots, Wallpapers, System Requirements, Installation Guide, Changelog, About, Support, Privacy Policy).',
      'Connected honest ISO download system showing "ISO BUILD NOT READY" until a verified ISO is published.',
      'Aligned final target ISO filename to KEDAR-OS-Ultimate-Gaming-Edition-1.0-x86_64.iso and recorded unverified base ISO reference SHA-256.',
      'Added GitHub Pages deployment workflow (.github/workflows/deploy-website.yml) and subpath-safe asset resolution.',
    ],
  },
  {
    version: '1.0 — CI/CD, Base OS Audit & QEMU Smoke Test',
    date: 'December 2026',
    status: 'PASS' as ReleaseCheckStatus,
    notes: [
      'Added GitHub Actions workflow (.github/workflows/build-kedar-os.yml) to compile and verify all 3 APKs and optionally master the hybrid ISO.',
      'Added read-only build.prop, GMS, ARM translation, and Mesa driver inspection in 03_inspect_and_extract_iso.sh.',
      'Added aapt2 package ID and apksigner signature verification in 04_build_android_apps.sh.',
      'Added preliminary headless UEFI/BIOS QEMU smoke test script (10_qemu_smoke_test.sh).',
      'Verified 0 missing Android resource references across all 3 native apps.',
    ],
  },
  {
    version: '1.0 — KEDAR Store & Gaming Center 4-Profile Upgrade',
    date: 'December 2026',
    status: 'PASS' as ReleaseCheckStatus,
    notes: [
      'Implemented native com.kedar.store backed exclusively by official HTTPS F-Droid repository.',
      'Enforced SHA-256 hash verification, package identity matching, signing-certificate continuity, and user-confirmed PackageInstaller flow.',
      'Added the fourth Gaming Center profile (Low Memory) alongside Balanced, Gaming, and Battery Saver.',
    ],
  },
  {
    version: '1.0 — Core OS Integration & Branding Foundation',
    date: 'December 2026',
    status: 'PASS' as ReleaseCheckStatus,
    notes: [
      'Built KEDAR Launcher (com.kedar.launcher), Gaming Center (com.kedar.gamingcenter), safe init.kedar.rc, dock config, and SystemUI overlay defaults.',
      'Preserved Crown-and-K emblem and all 10 wallpapers with 1920x1080, 1600x900, 1366x768, and 1280x720 WebP/PNG export.',
      'Hardened system.sfs nested extraction/repacking to preserve Android UID/GID, modes, symlinks, and xattrs (never passes -all-root).',
    ],
  },
];
