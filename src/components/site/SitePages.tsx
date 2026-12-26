import { useState } from 'react';
import { ArrowRight, Check, Copy, ExternalLink, Shield, Terminal } from 'lucide-react';
import { BASE_OS_EVALUATION, KEDAR_BRAND, TARGET_HARDWARE } from '../../data/projectSpec';
import { OFFICIAL_RELEASE } from '../../data/releaseInfo';
import { KEDAR_WALLPAPERS } from '../../data/wallpapers';
import { DesktopWorkspace } from '../DesktopWorkspace';
import { KedarLogoImage, WallpaperPreview } from '../LogoMark';

export type SiteRoute =
  | 'home'
  | 'download'
  | 'features'
  | 'screenshots'
  | 'wallpapers'
  | 'requirements'
  | 'install'
  | 'changelog'
  | 'about'
  | 'support'
  | 'privacy'
  | 'workbench';

export function HomePage({
  onNavigate,
  selectedWallpaperId,
}: {
  onNavigate: (r: SiteRoute) => void;
  selectedWallpaperId: string;
}) {
  const heroWp =
    KEDAR_WALLPAPERS.find((w) => w.id === selectedWallpaperId) || KEDAR_WALLPAPERS[0];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero */}
      <section className="relative w-full min-h-[540px] lg:min-h-[600px] flex items-end overflow-hidden border-b border-[#16203B]">
        <div className="absolute inset-0">
          <WallpaperPreview wallpaper={heroWp} fit="cover" width={1920} height={1080} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#080B18] via-[#080B18]/72 to-[#080B18]/30" />

        <div className="relative z-10 max-w-6xl mx-auto w-full px-5 lg:px-8 pt-28 pb-14 lg:pb-16">
          <div className="flex items-start gap-5 max-w-3xl">
            <KedarLogoImage className="w-16 h-16 lg:w-20 lg:h-20 rounded-xl border border-white/15 shrink-0 hidden sm:block" />
            <div className="space-y-4">
              <p className="text-xs text-[#CFD6EA]">
                Android x86_64 Desktop OS
                <span className="mx-2" aria-hidden="true">·</span>
                Version {OFFICIAL_RELEASE.version}
                <span className="mx-2" aria-hidden="true">·</span>
                Acer Aspire R3-131T
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F4F6FF] leading-[1.06]">
                KEDAR OS — Ultimate Gaming Edition
              </h1>
              <p className="text-lg sm:text-xl font-medium text-[#278BFF]">
                POWER YOUR PLAY.
              </p>
              <p className="text-sm sm:text-base text-[#CFD6EA] max-w-2xl leading-relaxed">
                BUILT FOR IMMERSION. DESIGNED FOR PERFORMANCE. A lightweight Android desktop
                operating system engineered for 2 GB RAM Intel Braswell laptops with native
                Gaming Center, Launcher, and F-Droid-backed KEDAR Store.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  onClick={() => onNavigate('download')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-[#F4F6FF] bg-[#278BFF] rounded-lg hover:bg-[#1E7AE8] transition-colors whitespace-nowrap"
                >
                  <span>{OFFICIAL_RELEASE.isoReady ? 'Download KEDAR OS ISO' : 'View ISO Release Status'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onNavigate('features')}
                  className="px-5 py-3 text-sm font-medium text-[#F4F6FF] border border-[#2C3E6B] bg-[#0B1124]/80 rounded-lg hover:border-[#873CFF] transition-colors whitespace-nowrap"
                >
                  Explore Features
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hardware Target Strip */}
      <section className="max-w-6xl mx-auto px-5 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#16203B] border border-[#16203B] rounded-xl overflow-hidden">
          {[
            { label: 'Target Laptop', value: 'Acer Aspire R3-131T', note: 'Insyde UEFI · 1366×768' },
            { label: 'Processor', value: 'Intel Celeron N3050', note: 'x86_64 · 2 Cores · 1.60 GHz' },
            { label: 'Memory & Storage', value: '2 GB DDR3L RAM', note: '32 GB eMMC · ZRAM tuned' },
            { label: 'Graphics', value: 'Intel HD 400', note: 'Braswell 0x22b1 · Mesa' },
          ].map((item) => (
            <div key={item.label} className="bg-[#0D1326] p-5 lg:p-6">
              <div className="text-xs text-[#AAB3CC]">{item.label}</div>
              <div className="text-base lg:text-lg font-semibold text-[#F4F6FF] mt-1 tabular-nums">
                {item.value}
              </div>
              <div className="text-xs text-[#8C98BA] mt-1 tabular-nums">{item.note}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Asymmetric Capabilities Showcase */}
      <section className="max-w-6xl mx-auto px-5 lg:px-8 space-y-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#F4F6FF]">
            Built around three native Android apps
          </h2>
          <p className="text-sm sm:text-base text-[#AAB3CC] mt-2 leading-relaxed">
            Pure Android SDK Kotlin applications with zero heavy frameworks, designed specifically
            for 1366×768 desktop displays and tight 2 GB memory budgets.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <article className="lg:col-span-7 border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 lg:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs text-[#278BFF]">01 · com.kedar.gamingcenter</p>
              <h3 className="text-xl lg:text-2xl font-semibold text-[#F4F6FF]">
                KEDAR Gaming Center
              </h3>
              <p className="text-sm text-[#AAB3CC] leading-relaxed max-w-xl">
                Four safe, reversible performance profiles (Balanced, Gaming, Battery Saver, and
                Low Memory), live RAM/CPU/storage/thermal diagnostics, installed game detection,
                crash log export, and an honest Roblox API 26 check. Never displays fake FPS.
              </p>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#CFD6EA] border-t border-[#16203B] pt-4">
              <span>Balanced</span>
              <span>Gaming</span>
              <span>Battery Saver</span>
              <span>Low Memory</span>
            </div>
          </article>

          <article className="lg:col-span-5 border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 lg:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs text-[#B15CFF]">02 · com.kedar.launcher</p>
              <h3 className="text-xl font-semibold text-[#F4F6FF]">KEDAR Desktop Launcher</h3>
              <p className="text-sm text-[#AAB3CC] leading-relaxed">
                Clean desktop home screen with customizable bottom dock, instant app search,
                system wallpaper picker, quick Wi-Fi and display settings, and mouse/keyboard/touch
                navigation.
              </p>
            </div>
            <button
              onClick={() => onNavigate('screenshots')}
              className="self-start text-xs font-medium text-[#278BFF] hover:text-[#B15CFF] transition-colors whitespace-nowrap"
            >
              Preview desktop layout →
            </button>
          </article>

          <article className="lg:col-span-5 border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 lg:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs text-[#278BFF]">03 · com.kedar.store</p>
              <h3 className="text-xl font-semibold text-[#F4F6FF]">KEDAR Store</h3>
              <p className="text-sm text-[#AAB3CC] leading-relaxed">
                Backed strictly by the official HTTPS F-Droid repository. Verifies SHA-256 hashes,
                package identity, API/ABI compatibility, and update signing certificates before
                asking Android for user-confirmed installation.
              </p>
            </div>
            <div className="text-xs text-[#8C98BA]">
              HTTPS only · Zero silent installs · No fake Play Store
            </div>
          </article>

          <article className="lg:col-span-7 border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 lg:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs text-[#B15CFF]">04 · Safe Live USB Architecture</p>
              <h3 className="text-xl font-semibold text-[#F4F6FF]">
                Non-destructive system integration
              </h3>
              <p className="text-sm text-[#AAB3CC] leading-relaxed max-w-xl">
                Build scripts inspect the real base ISO boot layout, preserve original kernel
                parameters, keep SELinux enforcing, and integrate APKs and overlays into
                <code className="mx-1 font-mono text-xs text-[#CFD6EA]">system.sfs</code>
                without erasing your laptop&apos;s internal 32 GB eMMC.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-5 text-xs">
              <button
                onClick={() => onNavigate('install')}
                className="font-medium text-[#278BFF] hover:text-[#B15CFF] transition-colors whitespace-nowrap"
              >
                Read Installation Guide →
              </button>
              <button
                onClick={() => onNavigate('requirements')}
                className="font-medium text-[#AAB3CC] hover:text-[#F4F6FF] transition-colors whitespace-nowrap"
              >
                Check Roblox &amp; Hardware Specs →
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* Honest Status Band */}
      <section className="max-w-6xl mx-auto px-5 lg:px-8">
        <div className="border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs text-[#AAB3CC]">Current Build Status · {OFFICIAL_RELEASE.isoFilename}</p>
            <h2 className="text-xl font-semibold text-[#F4F6FF]">
              {OFFICIAL_RELEASE.isoReady ? 'Official ISO Ready to Download' : 'ISO BUILD NOT READY'}
            </h2>
            <p className="text-sm text-[#AAB3CC] leading-relaxed">
              Source code, branding, 10 wallpapers, build scripts, and GitHub Actions workflows are
              complete. Real APK compilation, base ISO verification, ISO mastering, and Acer Aspire
              R3-131T boot testing remain pending. We never substitute mock files or renamed base ISOs.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              onClick={() => onNavigate('download')}
              className="px-5 py-2.5 text-xs font-medium text-[#F4F6FF] bg-[#278BFF] rounded-lg hover:bg-[#1E7AE8] transition-colors whitespace-nowrap"
            >
              Open Download Page
            </button>
            <button
              onClick={() => onNavigate('workbench')}
              className="px-5 py-2.5 text-xs font-medium text-[#F4F6FF] border border-[#24335C] bg-[#131C36] rounded-lg hover:border-[#278BFF] transition-colors whitespace-nowrap"
            >
              Engineering Workbench
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export function FeaturesPage({ onNavigate }: { onNavigate: (r: SiteRoute) => void }) {
  const features = [
    {
      num: '01',
      title: 'KEDAR Desktop Launcher',
      pkg: 'com.kedar.launcher',
      desc: 'Desktop home screen, bottom pinned dock, instant app drawer search, wallpaper selector, quick Wi-Fi & Display links, and keyboard/mouse/touch support.',
    },
    {
      num: '02',
      title: 'KEDAR Gaming Center',
      pkg: 'com.kedar.gamingcenter',
      desc: 'Game library detection, Balanced / Gaming / Battery Saver / Low Memory profiles, real RAM/CPU/storage/thermal diagnostics, crash log export, and Roblox API 26 checks. Zero fake FPS numbers.',
    },
    {
      num: '03',
      title: 'KEDAR Store',
      pkg: 'com.kedar.store',
      desc: '11-section marketplace backed strictly by the official HTTPS F-Droid repository. Verifies SHA-256, package identity, signing-certificate continuity, and always prompts Android user confirmation.',
    },
    {
      num: '04',
      title: 'Quick Settings, Notifications & Power',
      pkg: 'Android SystemUI overlay',
      desc: 'Preserves core Android SystemUI, notification panel, Quick Settings, Settings app, file manager access, and safe reboot/power menu without breaking essential services.',
    },
    {
      num: '05',
      title: 'Crown-and-K Boot Branding',
      pkg: 'bootanimation.zip · grub.cfg',
      desc: 'Custom 1366×768 boot animation spec, Midnight Navy GRUB/ISOLINUX Live USB menu entries, hardware-accelerated default, and nomodeset safe-graphics fallback.',
    },
    {
      num: '06',
      title: '2 GB RAM Optimization',
      pkg: 'zram_2gb_profile.sh · init.kedar.rc',
      desc: 'Zero background store daemons, bounded memory caching with onTrimMemory cleanup, pure Android SDK UI with no heavy runtime frameworks, and safe ZRAM configuration.',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-5 lg:px-8 py-14 space-y-12">
      <div className="max-w-2xl space-y-3 border-b border-[#16203B] pb-8">
        <p className="text-xs text-[#278BFF]">Operating System Architecture</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F4F6FF]">Features</h1>
        <p className="text-sm sm:text-base text-[#AAB3CC] leading-relaxed">
          Every component is designed for real Android-x86 integration and low memory consumption on
          the Acer Aspire R3-131T without disabling Android security protections.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {features.map((f) => (
          <article key={f.num} className="border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 space-y-3">
            <div className="text-xs text-[#AAB3CC] tabular-nums">
              <span>{f.num}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span className="font-mono text-[#278BFF]">{f.pkg}</span>
            </div>
            <h2 className="text-lg font-semibold text-[#F4F6FF]">{f.title}</h2>
            <p className="text-sm text-[#AAB3CC] leading-relaxed">{f.desc}</p>
          </article>
        ))}
      </div>

      <div className="flex flex-wrap gap-4 pt-2">
        <button
          onClick={() => onNavigate('screenshots')}
          className="px-5 py-2.5 text-xs font-medium text-[#F4F6FF] bg-[#278BFF] rounded-lg hover:bg-[#1E7AE8] transition-colors whitespace-nowrap"
        >
          Open Interactive Desktop Preview
        </button>
        <button
          onClick={() => onNavigate('wallpapers')}
          className="px-5 py-2.5 text-xs font-medium text-[#F4F6FF] border border-[#24335C] bg-[#131C36] rounded-lg hover:border-[#873CFF] transition-colors whitespace-nowrap"
        >
          Browse All 10 Wallpapers
        </button>
      </div>
    </div>
  );
}

export function ScreenshotsPage({
  selectedWallpaperId,
  fitMode,
}: {
  selectedWallpaperId: string;
  fitMode: 'cover' | 'contain' | 'center';
}) {
  const artwork = KEDAR_WALLPAPERS.filter((w) => w.source.type === 'image');

  return (
    <div className="max-w-6xl mx-auto px-5 lg:px-8 py-14 space-y-12">
      <div className="max-w-2xl space-y-3 border-b border-[#16203B] pb-8">
        <p className="text-xs text-[#278BFF]">Interactive Design Previews · Not Live OS Captures</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F4F6FF]">Screenshots &amp; Previews</h1>
        <p className="text-sm sm:text-base text-[#AAB3CC] leading-relaxed">
          Real physical screenshots will be published after KEDAR OS boots on the Acer Aspire
          R3-131T. Below is the interactive desktop design preview and master visual artwork.
        </p>
      </div>

      <DesktopWorkspace selectedWallpaperId={selectedWallpaperId} fitMode={fitMode} />

      <div className="space-y-5">
        <h2 className="text-xl font-semibold text-[#F4F6FF]">Master Brand &amp; Desktop Artwork</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {artwork.map((wp) => (
            <figure key={wp.id} className="border border-[#1A2542] bg-[#0D1326] rounded-xl overflow-hidden">
              <div className="aspect-video bg-[#060913]">
                <WallpaperPreview wallpaper={wp} fit="cover" width={640} height={360} />
              </div>
              <figcaption className="p-4">
                <div className="text-xs text-[#8C98BA] tabular-nums">Artwork {wp.number}</div>
                <div className="text-sm font-medium text-[#F4F6FF] mt-0.5">{wp.name}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}

export function RequirementsPage({ onNavigate }: { onNavigate: (r: SiteRoute) => void }) {
  return (
    <div className="max-w-6xl mx-auto px-5 lg:px-8 py-14 space-y-12">
      <div className="max-w-2xl space-y-3 border-b border-[#16203B] pb-8">
        <p className="text-xs text-[#278BFF]">Hardware, Base OS &amp; Roblox Compatibility</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F4F6FF]">System Requirements</h1>
        <p className="text-sm sm:text-base text-[#AAB3CC] leading-relaxed">
          Honest hardware profile for the primary Acer Aspire R3-131T target alongside verified
          official Roblox Android requirements.
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-[#F4F6FF]">Target Hardware Profile</h2>
        <div className="overflow-x-auto border border-[#1A2542] rounded-xl bg-[#0D1326]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#1A2542] text-xs text-[#AAB3CC]">
                <th className="px-5 py-3.5 font-medium">Component</th>
                <th className="px-5 py-3.5 font-medium">Specification</th>
                <th className="px-5 py-3.5 font-medium">Engineering Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#16203B]">
              {TARGET_HARDWARE.map((row) => (
                <tr key={row.component}>
                  <td className="px-5 py-3.5 font-medium text-[#F4F6FF] whitespace-nowrap">{row.component}</td>
                  <td className="px-5 py-3.5 text-[#CFD6EA] tabular-nums">{row.specification}</td>
                  <td className="px-5 py-3.5 text-[#8C98BA] text-xs leading-relaxed">{row.engineeringNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[#F4F6FF]">Official Roblox Android Requirements</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-[#16203B] pb-2.5">
              <dt className="text-[#AAB3CC]">Minimum Android OS</dt>
              <dd className="text-[#F4F6FF] font-medium tabular-nums">Android 8.0 (API 26+)</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#16203B] pb-2.5">
              <dt className="text-[#AAB3CC]">Graphics API</dt>
              <dd className="text-[#F4F6FF] font-medium tabular-nums">OpenGL ES 3.0+</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#16203B] pb-2.5">
              <dt className="text-[#AAB3CC]">Practical RAM</dt>
              <dd className="text-[#F4F6FF] font-medium tabular-nums">2–3 GB RAM (tight at 2 GB)</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#AAB3CC]">Hardware Test Status</dt>
              <dd className="text-[#AAB3CC] font-medium">NOT TESTED</dd>
            </div>
          </dl>
          <p className="text-xs text-[#8C98BA] leading-relaxed">
            Roblox targets ARM64 natively with selective x86/x86_64 builds, and enforces Hyperion
            anti-tamper checks. Compatibility depends on the real extracted base ISO&apos;s API level,
            GMS certification, ARM translation libraries, and Mesa Intel HD 400 drivers. 60 FPS is not
            guaranteed on Celeron N3050.
          </p>
        </section>

        <section className="border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[#F4F6FF]">Base OS Evaluation</h2>
          <div className="space-y-3">
            {BASE_OS_EVALUATION.map((os) => (
              <div key={os.name} className="border-b border-[#16203B] pb-3 last:border-b-0 last:pb-0">
                <div className="text-sm font-medium text-[#F4F6FF]">{os.name}</div>
                <div className="text-xs text-[#278BFF] mt-0.5 tabular-nums">
                  {os.androidBase} · {os.kernel}
                </div>
                <p className="text-xs text-[#8C98BA] mt-1">{os.verdict}. {os.cons}</p>
              </div>
            ))}
          </div>
          <button
            onClick={() => onNavigate('install')}
            className="text-xs font-medium text-[#278BFF] hover:text-[#B15CFF] transition-colors"
          >
            Continue to Installation Guide →
          </button>
        </section>
      </div>
    </div>
  );
}

export function InstallPage() {
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const shaCmd = `sha256sum "${OFFICIAL_RELEASE.isoFilename}"`;
  const baseShaCmd = `sha256sum "/storage/emulated/0/Download/${OFFICIAL_RELEASE.baseIsoFilename}"`;

  async function copy(text: string, id: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCmd(id);
      setTimeout(() => setCopiedCmd(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  }

  const steps = [
    {
      num: '01',
      title: 'Wait for a Verified ISO & Check SHA-256',
      body: 'Only flash KEDAR-OS-Ultimate-Gaming-Edition-1.0-x86_64.iso once the Download page publishes a real file and SHA-256 checksum. Verify the downloaded file before writing it to USB.',
      cmd: shaCmd,
      cmdId: 'final-sha',
    },
    {
      num: '02',
      title: 'Write to an 8 GB USB Flash Drive',
      body: 'Use Rufus (Windows, ISO/DD mode), BalenaEtcher, or Ventoy. Double-check you select your 8 GB USB drive — never your internal 32 GB eMMC.',
    },
    {
      num: '03',
      title: 'Boot Acer Aspire R3-131T into Live Mode',
      body: 'Insert the USB drive, power on, and press F12 to open the Acer Insyde UEFI Boot Menu. Select the UEFI USB entry and choose KEDAR OS Live Mode (Hardware Accelerated).',
    },
    {
      num: '04',
      title: 'Graphics Fallback & Instant Rollback',
      body: 'If Intel HD 400 displays a black screen, reboot and select Safe Graphics (nomodeset). Because Live Mode runs from USB and RAM, simply unplugging the USB restores PrimeOS 0.6.1 untouched.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-5 lg:px-8 py-14 space-y-10">
      <div className="space-y-3 border-b border-[#16203B] pb-8">
        <p className="text-xs text-[#278BFF]">Safe Live USB Workflow · Non-Destructive</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F4F6FF]">Installation Guide</h1>
        <p className="text-sm sm:text-base text-[#AAB3CC] leading-relaxed">
          Always test KEDAR OS from an 8 GB USB flash drive in Live Mode first. Do not erase or
          overwrite your laptop&apos;s internal 32 GB eMMC.
        </p>
      </div>

      <div className="space-y-6">
        {steps.map((s) => (
          <section key={s.num} className="border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 space-y-3">
            <div className="text-xs text-[#278BFF] tabular-nums">Step {s.num}</div>
            <h2 className="text-lg font-semibold text-[#F4F6FF]">{s.title}</h2>
            <p className="text-sm text-[#AAB3CC] leading-relaxed">{s.body}</p>
            {s.cmd && (
              <div className="bg-[#080B18] border border-[#1E2B4D] rounded-lg overflow-hidden mt-2">
                <div className="flex items-center justify-between px-4 py-2 border-b border-[#16203B] text-xs text-[#8C98BA]">
                  <span className="inline-flex items-center gap-2">
                    <Terminal className="w-3.5 h-3.5 text-[#278BFF]" />
                    SHA-256 Verification Command
                  </span>
                  <button
                    onClick={() => copy(s.cmd!, s.cmdId!)}
                    className="inline-flex items-center gap-1.5 text-[#F4F6FF] hover:text-[#278BFF] transition-colors"
                  >
                    {copiedCmd === s.cmdId ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCmd === s.cmdId ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="p-4 text-xs font-mono text-[#F4F6FF] overflow-x-auto">{s.cmd}</pre>
              </div>
            )}
          </section>
        ))}
      </div>

      <section className="border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#F4F6FF]">
          <Shield className="w-4 h-4 text-[#278BFF]" />
          Verify Your Original Bliss OS Base ISO (Read-Only)
        </div>
        <p className="text-xs text-[#AAB3CC] leading-relaxed">
          Reference checksum provided (unverified):{' '}
          <code className="font-mono text-[#F4F6FF] break-all">{OFFICIAL_RELEASE.baseIsoRefSha256}</code>
        </p>
        <div className="bg-[#080B18] border border-[#1E2B4D] rounded-lg overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 border-b border-[#16203B] text-xs text-[#8C98BA]">
            <span>PrimeOS / Linux Command</span>
            <button
              onClick={() => copy(baseShaCmd, 'base-sha')}
              className="inline-flex items-center gap-1.5 text-[#F4F6FF] hover:text-[#278BFF] transition-colors"
            >
              {copiedCmd === 'base-sha' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCmd === 'base-sha' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="p-4 text-xs font-mono text-[#F4F6FF] overflow-x-auto">{baseShaCmd}</pre>
        </div>
        <a
          href={`${KEDAR_BRAND.repoUrl}/blob/main/RECOVERY_GUIDE.md`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#278BFF] hover:text-[#B15CFF] transition-colors"
        >
          <span>Full Recovery Guide on GitHub</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </section>
    </div>
  );
}
