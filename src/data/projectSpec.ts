export type ProjectStatus =
  | 'NOT STARTED'
  | 'IN PROGRESS'
  | 'GENERATED'
  | 'BUILT'
  | 'VERIFIED'
  | 'FAILED'
  | 'NOT SUPPORTED'
  | 'NOT TESTED';

export type TestStatus = 'PASS' | 'FAIL' | 'NOT TESTED' | 'NOT SUPPORTED';

export const KEDAR_BRAND = {
  name: 'KEDAR OS',
  edition: 'Ultimate Gaming Edition',
  version: '1.0',
  arch: 'x86_64',
  packageId: 'com.kedar.gamingcenter',
  expectedIso: 'KEDAR-OS-Ultimate-Gaming-Edition-1.0-x86_64.iso',
  tagline: 'Power your play.',
  secondaryTagline: 'Built for immersion. Designed for performance.',
  sourceIsoPath:
    '/storage/emulated/0/Download/Bliss-v11.13--OFFICIAL-20201113-1525_x86_64_k-k4.19.122-ax86-ga-rmi_m-20.1.0-llvm90_dgc-t3_gms_intelhd.iso',
  sourceIsoFilename:
    'Bliss-v11.13--OFFICIAL-20201113-1525_x86_64_k-k4.19.122-ax86-ga-rmi_m-20.1.0-llvm90_dgc-t3_gms_intelhd.iso',
  sourceIsoRefSha256: '8be22c015664f9b4d5209dcf81ae3e7735e727fb14599ccc31b08b7d61f83064',
  sourceIsoReportedSize: '~1.5 GB (unverified)',
  repoUrl: 'https://github.com/biswash122/Kedar-os',
  repoIssuesUrl: 'https://github.com/biswash122/Kedar-os/issues',
  logoPath: '/src/assets/images/kedar_crown_logo_1798248189556.jpg',
};

export const COLOR_PALETTE = [
  { name: 'Midnight Navy', hex: '#080B18', role: 'Primary background canvas' },
  { name: 'Deep Blue', hex: '#101A35', role: 'Elevated structural surfaces' },
  { name: 'Electric Blue', hex: '#278BFF', role: 'Primary interactive accents' },
  { name: 'Neon Purple', hex: '#873CFF', role: 'Secondary gaming accents' },
  { name: 'Violet', hex: '#B15CFF', role: 'Highlights & rim lighting' },
  { name: 'Ice White', hex: '#F4F6FF', role: 'Primary legible typography' },
  { name: 'Silver', hex: '#AAB3CC', role: 'Muted metadata & captions' },
];

export interface HardwareSpec {
  component: string;
  specification: string;
  engineeringNote: string;
}

export const TARGET_HARDWARE: HardwareSpec[] = [
  {
    component: 'Laptop',
    specification: 'Acer Aspire R3-131T',
    engineeringNote: '11.6-inch convertible; native display typically 1366x768',
  },
  {
    component: 'CPU',
    specification: 'Intel Celeron N3050 (2 cores, x86_64)',
    engineeringNote: '1.60 GHz base / 2.16 GHz burst; low TDP, strict thermal limits',
  },
  {
    component: 'Memory',
    specification: '2 GB DDR3L-1600',
    engineeringNote: 'Primary bottleneck; avoid heavy animations, configure ZRAM carefully',
  },
  {
    component: 'GPU',
    specification: 'Intel HD Graphics 400 (Braswell, 0x22b1)',
    engineeringNote: 'Verify i915 kernel driver and Mesa OpenGL ES support before tuning',
  },
  {
    component: 'Storage',
    specification: '32 GB eMMC',
    engineeringNote: 'Limited space; never store duplicate full builds on internal eMMC',
  },
  {
    component: 'Firmware',
    specification: 'Insyde UEFI BIOS',
    engineeringNote: 'Preserve EFI boot entries; never modify PrimeOS boot config',
  },
  {
    component: 'Install Media',
    specification: '8 GB USB Flash Drive',
    engineeringNote: 'Sufficient for full x86_64 ISO; sub-1 GB ISO is optional',
  },
  {
    component: 'Current OS',
    specification: 'PrimeOS 0.6.1',
    engineeringNote: 'Use for safe read-only inspection; verify tools before extracting ISO',
  },
];

export interface StageStep {
  id: string;
  stageNumber: number;
  title: string;
  goal: string;
  command: string;
  explanation: string;
  whatToExpect: string;
  safetyNote: string;
  status: ProjectStatus;
}

export const WORKFLOW_STAGES: StageStep[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    title: 'Verify Source ISO Integrity',
    goal: 'Calculate the real SHA-256 checksum of the Bliss OS ISO without modifying it.',
    command:
      'sha256sum "/storage/emulated/0/Download/Bliss-v11.13--OFFICIAL-20201113-1525_x86_64_k-k4.19.122-ax86-ga-rmi_m-20.1.0-llvm90_dgc-t3_gms_intelhd.iso"',
    explanation:
      'This command reads your Bliss OS ISO file and prints a unique 64-character fingerprint (SHA-256) plus the filename. It only reads the file—it cannot delete or change anything.',
    whatToExpect:
      'Wait 20–60 seconds while the eMMC reads ~1.5 GB. You will see one line starting with 64 letters and numbers.',
    safetyNote: 'Safe read-only command. Does not touch PrimeOS or overwrite the ISO.',
    status: 'NOT STARTED',
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    title: 'Check Exact ISO File Size & Timestamp',
    goal: 'Confirm the ISO path exists and measure its exact byte size.',
    command:
      'ls -lh "/storage/emulated/0/Download/Bliss-v11.13--OFFICIAL-20201113-1525_x86_64_k-k4.19.122-ax86-ga-rmi_m-20.1.0-llvm90_dgc-t3_gms_intelhd.iso"',
    explanation:
      'Displays the human-readable file size, permissions, and last modified date so we confirm the download is complete and not truncated.',
    whatToExpect: 'Output similar to "-rw-rw---- 1 ... 1.5G ... Bliss-v11.13...".',
    safetyNote: 'Safe read-only command.',
    status: 'NOT STARTED',
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    title: 'Inspect PrimeOS RAM & Free Storage',
    goal: 'See how much free memory and internal storage are actually available right now.',
    command: 'free -m && df -h /storage/emulated/0',
    explanation:
      'Shows available RAM in megabytes and free space on your 32 GB eMMC so we know whether ISO extraction should happen on PrimeOS or on an external Linux PC/USB.',
    whatToExpect: 'Total RAM near ~1800–2000 MB and a line showing Size, Used, and Avail for /storage/emulated/0.',
    safetyNote: 'Safe read-only command. Does not change memory settings.',
    status: 'NOT STARTED',
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    title: 'Check Kernel & CPU Architecture',
    goal: 'Verify your running kernel version and confirm x86_64 execution.',
    command: 'uname -a',
    explanation:
      'Prints the active PrimeOS Linux kernel version and CPU architecture (x86_64). Useful for comparing against the Bliss OS ISO kernel later.',
    whatToExpect: 'A single line containing Linux, kernel version (e.g. 4.19.x or 5.x), and x86_64.',
    safetyNote: 'Safe read-only command.',
    status: 'NOT STARTED',
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    title: 'Check Available Inspection & Build Tools',
    goal: 'Find out which ISO, SquashFS, and scripting tools exist on PrimeOS.',
    command:
      'for t in sh bash python3 java git unsquashfs mksquashfs xorriso isoinfo 7z qemu-system-x86_64; do command -v "$t" >/dev/null 2>&1 && echo "$t: FOUND" || echo "$t: MISSING"; done',
    explanation:
      'Checks whether PrimeOS has the programs needed to inspect or rebuild ISO and SquashFS images. Missing tools simply tell us what must run on a separate Linux host.',
    whatToExpect: 'One line per tool marking it FOUND or MISSING.',
    safetyNote: 'Safe read-only check. Installs nothing.',
    status: 'NOT STARTED',
  },
  {
    id: 'stage-6',
    stageNumber: 6,
    title: 'Create Safe KEDAR-OS Working Folder',
    goal: 'Run the generated workspace script to create folders without touching your original ISO.',
    command: 'mkdir -p "$HOME/KEDAR-OS"/{original,working,extracted,source,system,vendor,boot,branding,wallpapers,icons,launcher,gaming-center,applications,scripts,configuration,backups,reports,tests,output,documentation}',
    explanation:
      'Creates the clean folder tree inside your user home directory so all KEDAR OS scripts, backups, and reports stay completely separate from the original Download ISO.',
    whatToExpect: 'No output if successful. Folders are created empty inside ~/KEDAR-OS.',
    safetyNote: 'Non-destructive directory creation. Never overwrites existing files.',
    status: 'NOT STARTED',
  },
];

export interface SoftwareAuditItem {
  name: string;
  category: string;
  classification: 'Essential' | 'Useful' | 'Optional' | 'Duplicate' | 'Unnecessary' | 'Unknown';
  recommendation: string;
  notes: string;
}

export const SOFTWARE_AUDIT_TEMPLATE: SoftwareAuditItem[] = [
  {
    name: 'Android System UI / Settings',
    category: 'System',
    classification: 'Essential',
    recommendation: 'Keep untouched',
    notes: 'Core framework; theme cleanly via overlays instead of replacing system APKs.',
  },
  {
    name: 'Package Manager / Play Services (if GMS)',
    category: 'System',
    classification: 'Essential',
    recommendation: 'Inspect in ISO first',
    notes: 'Filename contains "_gms_", suggesting Google Mobile Services. Verify actual APK list.',
  },
  {
    name: 'KEDAR Gaming Center',
    category: 'Gaming',
    classification: 'Essential',
    recommendation: 'Build from generated source',
    notes: 'Package com.kedar.gamingcenter. Lightweight Kotlin app targeting API 28+.',
  },
  {
    name: 'Official Roblox Android APK',
    category: 'Gaming',
    classification: 'Useful',
    recommendation: 'Install official release only',
    notes: 'Never modify APK or bypass anti-cheat. Requires Android version & GLES verification.',
  },
  {
    name: 'FOSS Lightweight Browser (e.g. Via / Bromite-fork)',
    category: 'Internet',
    classification: 'Useful',
    recommendation: 'Choose low-RAM option',
    notes: 'Full Chrome can consume 600–900 MB RAM on 2 GB hardware; audit WebView usage.',
  },
  {
    name: 'Lightweight File Manager',
    category: 'Utilities',
    classification: 'Useful',
    recommendation: 'Verify built-in Files app',
    notes: 'Must support USB OTG/storage access without background indexing daemons.',
  },
  {
    name: 'Terminal Emulator (Termux or built-in)',
    category: 'Development',
    classification: 'Useful',
    recommendation: 'Keep single terminal app',
    notes: 'Remove duplicates only after confirming which version is installed in ISO.',
  },
  {
    name: 'Preinstalled Demo/Duplicate Launchers',
    category: 'System',
    classification: 'Unknown',
    recommendation: 'Audit after ISO extraction',
    notes: 'Do not remove any launcher until KEDAR Desktop Launcher passes boot testing.',
  },
  {
    name: 'Heavy Live Wallpapers / Unused Telemetry Apps',
    category: 'Media',
    classification: 'Unnecessary',
    recommendation: 'Disable safely if verified',
    notes: 'Saves background RAM on Celeron N3050 / 2 GB DDR3L.',
  },
];

export interface ServiceAuditItem {
  service: string;
  group: string;
  classification: 'Essential Android' | 'Hardware' | 'Graphics' | 'Network' | 'Audio' | 'Optional' | 'Unknown';
  riskIfDisabled: 'Critical' | 'High' | 'Medium' | 'Low';
  action: string;
}

export const SERVICE_AUDIT_LIST: ServiceAuditItem[] = [
  {
    service: 'SurfaceFlinger',
    group: 'Graphics',
    classification: 'Graphics',
    riskIfDisabled: 'Critical',
    action: 'Never disable — drives display composition and hardware acceleration.',
  },
  {
    service: 'ActivityManager / WindowManager / PackageManager',
    group: 'Core',
    classification: 'Essential Android',
    riskIfDisabled: 'Critical',
    action: 'Never disable — core Android app lifecycle, windows, and APK installs.',
  },
  {
    service: 'Graphics HAL & i915 / Mesa DRI',
    group: 'Graphics',
    classification: 'Graphics',
    riskIfDisabled: 'Critical',
    action: 'Never disable — Intel HD Graphics 400 (0x22b1) depends on this stack.',
  },
  {
    service: 'AudioFlinger / ALSA HAL',
    group: 'Audio',
    classification: 'Audio',
    riskIfDisabled: 'High',
    action: 'Keep enabled — verify Braswell audio codec on actual Acer hardware.',
  },
  {
    service: 'wpa_supplicant / ConnectivityService',
    group: 'Network',
    classification: 'Network',
    riskIfDisabled: 'High',
    action: 'Keep enabled — required for Wi-Fi and Roblox networking.',
  },
  {
    service: 'Thermal Engine / CPU Governors',
    group: 'Hardware',
    classification: 'Hardware',
    riskIfDisabled: 'Critical',
    action: 'Never disable thermal protection — prevents N3050 overheating.',
  },
  {
    service: 'InputManager / Touchpad / HID',
    group: 'Hardware',
    classification: 'Hardware',
    riskIfDisabled: 'Critical',
    action: 'Keep enabled — required for keyboard, mouse, touchpad, and USB.',
  },
  {
    service: 'Print Spooler / Unused Sync Adapters',
    group: 'Optional',
    classification: 'Optional',
    riskIfDisabled: 'Low',
    action: 'Audit inside extracted ISO before toggling; always make changes reversible.',
  },
];

export interface TestCase {
  id: number;
  name: string;
  category: string;
  verificationMethod: string;
  defaultStatus: TestStatus;
  notes: string;
}

export const INITIAL_TEST_REGISTER: TestCase[] = [
  { id: 1, name: 'Source ISO Integrity (SHA-256)', category: 'Source', verificationMethod: 'Run sha256sum in Stage 1 and record hash', defaultStatus: 'NOT TESTED', notes: '' },
  { id: 2, name: 'Source Architecture (x86_64)', category: 'Source', verificationMethod: 'Inspect ISO kernel/EFI binaries', defaultStatus: 'NOT TESTED', notes: '' },
  { id: 3, name: 'Actual Android Version', category: 'Source', verificationMethod: 'Read ro.build.version.release from system build.prop', defaultStatus: 'NOT TESTED', notes: 'Filename suggests Bliss 11.13 (Android 9 Pie); unverified.' },
  { id: 4, name: 'Kernel Version & Modules', category: 'Source', verificationMethod: 'Check kernel image & /lib/modules in ISO', defaultStatus: 'NOT TESTED', notes: 'Filename suggests k4.19.122; unverified.' },
  { id: 5, name: 'Bootloader (GRUB/ISOLINUX)', category: 'Boot', verificationMethod: 'Verify boot config inside extracted ISO', defaultStatus: 'NOT TESTED', notes: '' },
  { id: 6, name: 'EFI Boot Compatibility (Insyde)', category: 'Boot', verificationMethod: 'Inspect EFI/BOOT/BOOTx64.EFI and test on USB', defaultStatus: 'NOT TESTED', notes: '' },
  { id: 7, name: 'System Image Integrity (SquashFS/img)', category: 'Source', verificationMethod: 'Verify system.sfs or system.img mounts cleanly', defaultStatus: 'NOT TESTED', notes: '' },
  { id: 8, name: 'Required Native Libraries (lib/lib64)', category: 'System', verificationMethod: 'Inventory OpenGL ES, Mesa, bionic, Houdini/ARM translation', defaultStatus: 'NOT TESTED', notes: '' },
  { id: 9, name: 'Preinstalled Application Inventory', category: 'Apps', verificationMethod: 'List /system/app and /system/priv-app APKs', defaultStatus: 'NOT TESTED', notes: '' },
  { id: 10, name: 'KEDAR Desktop Launcher', category: 'UI', verificationMethod: 'Install launcher APK & test home navigation', defaultStatus: 'NOT TESTED', notes: '' },
  { id: 11, name: 'Custom Application Dock', category: 'UI', verificationMethod: 'Test pinning, unpinning, reordering, launch intents', defaultStatus: 'NOT TESTED', notes: '' },
  { id: 12, name: 'KEDAR Gaming Center APK', category: 'Apps', verificationMethod: 'Compile Kotlin source & verify real diagnostics on device', defaultStatus: 'NOT TESTED', notes: 'Source code generated; APK not compiled yet.' },
  { id: 13, name: 'Wallpaper Collection & Export', category: 'Assets', verificationMethod: 'Test all 10 wallpapers at 1366x768 WebP/PNG', defaultStatus: 'NOT TESTED', notes: 'Interactive studio generated; device apply pending.' },
  { id: 14, name: 'Intel HD 400 Graphics / Mesa', category: 'Hardware', verificationMethod: 'Verify i915 loaded, EGL/OpenGL ES renderer string', defaultStatus: 'NOT TESTED', notes: '' },
  { id: 15, name: '2 GB Memory Behavior & ZRAM', category: 'Performance', verificationMethod: 'Measure free RAM idle and with browser + game', defaultStatus: 'NOT TESTED', notes: '' },
  { id: 16, name: 'CPU Scheduling & Thermals (N3050)', category: 'Performance', verificationMethod: 'Log clocks and temperature under sustained load', defaultStatus: 'NOT TESTED', notes: '' },
  { id: 17, name: 'Wi-Fi & Networking', category: 'Hardware', verificationMethod: 'Connect to Wi-Fi, verify DNS, latency, stability', defaultStatus: 'NOT TESTED', notes: '' },
  { id: 18, name: 'Audio & Microphone', category: 'Hardware', verificationMethod: 'Verify speakers, headphone jack, mic input', defaultStatus: 'NOT TESTED', notes: '' },
  { id: 19, name: 'Keyboard, Mouse & Touchpad', category: 'Hardware', verificationMethod: 'Verify gestures, shortcuts, scrolling, right-click', defaultStatus: 'NOT TESTED', notes: '' },
  { id: 20, name: 'USB Flash & Storage Access', category: 'Hardware', verificationMethod: 'Test 8 GB USB boot & removable storage mounting', defaultStatus: 'NOT TESTED', notes: '' },
  { id: 21, name: 'Full Boot Test on Aspire R3-131T', category: 'Boot', verificationMethod: 'Boot rebuilt KEDAR-OS ISO from 8 GB USB', defaultStatus: 'NOT TESTED', notes: 'Never mark PASS until physical laptop boots.' },
  { id: 22, name: 'Official Roblox Installation & Launch', category: 'Gaming', verificationMethod: 'Install official APK, test login, input, rendering', defaultStatus: 'NOT TESTED', notes: 'Requires Android API & CPU ABI check first.' },
  { id: 23, name: 'In-Game FPS & Frame Pacing', category: 'Performance', verificationMethod: 'Record real FPS before/after optimization (target 60 FPS)', defaultStatus: 'NOT TESTED', notes: 'No fake benchmarks allowed.' },
  { id: 24, name: 'Backup & PrimeOS Recovery Check', category: 'Safety', verificationMethod: 'Confirm original ISO & PrimeOS boot remain intact', defaultStatus: 'NOT TESTED', notes: '' },
];

export const BASE_OS_EVALUATION = [
  {
    name: 'Bliss OS 11.13 (Your Local ISO)',
    androidBase: 'Likely Android 9 Pie (verify build.prop)',
    kernel: 'Likely Linux 4.19.122 (from filename)',
    pros: 'Already downloaded locally; includes Intel HD Mesa 20.1.0 LLVM build; lightweight for 2 GB RAM.',
    cons: 'Android 9 is older; official Roblox minimum Android API and 64-bit native library support must be verified.',
    verdict: 'Inspect first before investing in full build',
  },
  {
    name: 'Bliss OS 14 / 15 / 16',
    androidBase: 'Android 11 / 12L / 13',
    kernel: 'Linux 5.4 – 6.1+',
    pros: 'Newer Android APIs and better compatibility with current Play Store apps like Roblox.',
    cons: 'Heavier RAM baseline on 2 GB DDR3L; requires verifying Intel Braswell (i915/Mesa) stability.',
    verdict: 'Recommended fallback if Roblox drops Android 9 support',
  },
  {
    name: 'Android-x86 9.0-r2',
    androidBase: 'Android 9 Pie',
    kernel: 'Linux 4.19',
    pros: 'Very lightweight reference base with simple bootloader structure.',
    cons: 'Less desktop polish and older graphics stack than newer Bliss builds.',
    verdict: 'Fallback reference only',
  },
  {
    name: 'PrimeOS 0.6.1 (Current Installed)',
    androidBase: 'Android 7.1 / 11 depending on branch',
    kernel: 'Existing working installation',
    pros: 'Currently running safely on your Acer Aspire R3-131T; ideal for read-only inspection.',
    cons: 'Do not modify PrimeOS directly while building KEDAR OS.',
    verdict: 'Keep untouched as safe fallback OS',
  },
];
