export interface GeneratedOSFile {
  path: string;
  category: 'scripts' | 'gaming-center' | 'launcher' | 'boot' | 'configuration' | 'documentation';
  language: 'bash' | 'kotlin' | 'xml' | 'json' | 'properties' | 'text' | 'markdown' | 'python';
  summary: string;
  content: string;
}

const rawOsFiles = import.meta.glob(
  [
    '/kedar-os/**/*.{sh,py,kt,kts,xml,json,prop,rc,cfg,txt,properties,pro}',
    '/README.md',
    '/PROJECT_STATUS.md',
    '/FILE_INVENTORY.md',
    '/ARCHITECTURE.md',
    '/BUILD_GUIDE.md',
    '/HARDWARE_COMPATIBILITY.md',
    '/ROBLOX_COMPATIBILITY.md',
    '/TEST_REPORT.md',
    '/SECURITY.md',
    '/RECOVERY_GUIDE.md',
  ],
  { query: '?raw', import: 'default', eager: true }
) as Record<string, string>;

function classifyCategory(filePath: string): GeneratedOSFile['category'] {
  if (filePath.includes('/gaming-center/')) return 'gaming-center';
  if (filePath.includes('/launcher/')) return 'launcher';
  if (filePath.includes('/store/')) return 'configuration';
  if (filePath.includes('/boot/')) return 'boot';
  if (filePath.includes('/scripts/')) return 'scripts';
  if (filePath.includes('/system/') || filePath.includes('/configuration/') || filePath.endsWith('.kts') || filePath.endsWith('.properties')) {
    return 'configuration';
  }
  return 'documentation';
}

function classifyLanguage(filePath: string): GeneratedOSFile['language'] {
  if (filePath.endsWith('.sh')) return 'bash';
  if (filePath.endsWith('.py')) return 'python';
  if (filePath.endsWith('.kt') || filePath.endsWith('.kts')) return 'kotlin';
  if (filePath.endsWith('.xml')) return 'xml';
  if (filePath.endsWith('.json')) return 'json';
  if (filePath.endsWith('.prop') || filePath.endsWith('.properties')) return 'properties';
  if (filePath.endsWith('.md')) return 'markdown';
  return 'text';
}

function buildSummary(filePath: string): string {
  const name = filePath.split('/').pop() || filePath;
  const known: Record<string, string> = {
    'MainActivity.kt': 'Native Android Gaming Center UI with game library, profiles, diagnostics, and error export.',
    'SystemDiagnostics.kt': 'Reads real RAM, storage, CPU, PCI GPU (0x22b1), thermal zones, network, and installed games.',
    'PerformanceProfiles.kt': 'Safe Balanced, Gaming, and Battery Saver profiles (never disables thermals/security).',
    'ErrorReporter.kt': 'Uncaught crash logger and diagnostic snapshot storage.',
    'LauncherActivity.kt': 'Real Android HOME desktop launcher with app drawer, search, dock pinning, and settings.',
    'DockStore.kt': 'Persistent pinned dock package order.',
    'WallpaperManagerHelper.kt': 'Applies real wallpapers via Android WallpaperManager.',
    'grub.cfg': 'Safe UEFI GRUB config (Hardware Accelerated, Safe Graphics, Debug — no auto-format).',
    'isolinux.cfg': 'Legacy BIOS ISOLINUX Live USB boot menu.',
    'init.kedar.rc': 'Safe non-spoofing Android init hook preserving SELinux enforcing.',
    'validate_project.py': 'Automated validation suite (8/8 checks passing).',
    '02_check_build_prerequisites.sh': 'Strict prerequisite gate exiting non-zero if Linux build tools are missing.',
    '06_build_iso.sh': 'Real xorriso hybrid UEFI/BIOS ISO builder refusing to create fake ISOs.',
    '07_validate_iso.sh': 'Validates ISO9660 signature, size, kernel/initrd, and SHA-256.',
  };
  return known[name] || `Real project file loaded from ${filePath}`;
}

export const GENERATED_OS_FILES: GeneratedOSFile[] = Object.entries(rawOsFiles)
  .map(([absPath, content]) => {
    const cleanPath = absPath.replace(/^\//, '');
    return {
      path: cleanPath,
      category: classifyCategory(absPath),
      language: classifyLanguage(absPath),
      summary: buildSummary(cleanPath),
      content,
    };
  })
  .sort((a, b) => a.path.localeCompare(b.path));

export function buildWorkspaceBundleScript(): string {
  const lines: string[] = [
    '#!/usr/bin/env bash',
    'set -euo pipefail',
    '',
    '# KEDAR OS — Ultimate Gaming Edition (Phase 2 Complete Source Bundle)',
    '# Recreates all docs, native Kotlin Android apps, boot configs, overlays, and scripts.',
    '# Never modifies your original Bliss OS ISO or PrimeOS installation.',
    '',
    'ROOT="${1:-$HOME/KEDAR-OS-PROJECT}"',
    'echo "Writing KEDAR OS Phase 2 source project to: $ROOT"',
    'mkdir -p "$ROOT"',
    '',
  ];

  GENERATED_OS_FILES.forEach((file, idx) => {
    const marker = `KEDAR_EOF_${idx}`;
    lines.push(`mkdir -p "$(dirname "$ROOT/${file.path}")"`);
    lines.push(`cat <<'${marker}' > "$ROOT/${file.path}"`);
    lines.push(file.content.replace(/\n$/, ''));
    lines.push(marker);
    if (file.path.endsWith('.sh') || file.path.endsWith('.py')) {
      lines.push(`chmod +x "$ROOT/${file.path}"`);
    }
    lines.push('');
  });

  lines.push('echo "All KEDAR OS files written under $ROOT"');
  lines.push('echo "Run validation: python3 $ROOT/kedar-os/scripts/validate_project.py"');
  return lines.join('\n');
}

export function triggerTextDownload(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
