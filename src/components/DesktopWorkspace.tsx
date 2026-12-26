import { ComponentType, useEffect, useState } from 'react';
import {
  BatteryCharging,
  ChevronLeft,
  ChevronRight,
  Folder,
  Gamepad2,
  Globe,
  Grid,
  Home,
  Image as ImageIcon,
  Music,
  Pin,
  PinOff,
  Power,
  RotateCw,
  Search,
  Settings,
  SlidersHorizontal,
  Terminal,
  Volume2,
  Wifi,
  X,
} from 'lucide-react';
import { KEDAR_BRAND } from '../data/projectSpec';
import { KEDAR_WALLPAPERS } from '../data/wallpapers';
import { KedarEmblem, KedarLogoImage, WallpaperPreview } from './LogoMark';

interface DockApp {
  id: string;
  label: string;
  category: 'Gaming' | 'Internet' | 'System' | 'Media' | 'Productivity' | 'Development' | 'Utilities';
  icon: ComponentType<{ className?: string }>;
  pinned: boolean;
  packageName?: string;
}

const DEFAULT_APPS: DockApp[] = [
  { id: 'home', label: 'Home', category: 'System', icon: Home, pinned: true },
  { id: 'browser', label: 'Browser', category: 'Internet', icon: Globe, pinned: true },
  { id: 'files', label: 'Files', category: 'Utilities', icon: Folder, pinned: true },
  { id: 'roblox', label: 'Roblox', category: 'Gaming', icon: Gamepad2, pinned: true, packageName: 'com.roblox.client' },
  { id: 'gaming-center', label: 'Gaming Center', category: 'Gaming', icon: KedarIconProxy, pinned: true, packageName: 'com.kedar.gamingcenter' },
  { id: 'settings', label: 'Settings', category: 'System', icon: Settings, pinned: true },
  { id: 'gallery', label: 'Gallery', category: 'Media', icon: ImageIcon, pinned: true },
  { id: 'music', label: 'Music', category: 'Media', icon: Music, pinned: true },
  { id: 'terminal', label: 'Terminal', category: 'Development', icon: Terminal, pinned: true },
];

function KedarIconProxy({ className }: { className?: string }) {
  return <KedarEmblem size={20} className={className} />;
}

interface Props {
  selectedWallpaperId: string;
  fitMode: 'cover' | 'contain' | 'center';
  recordedSha?: string;
  recordedAndroid?: string;
}

export function DesktopWorkspace({ selectedWallpaperId, fitMode, recordedSha, recordedAndroid }: Props) {
  const [viewMode, setViewMode] = useState<'desktop' | 'boot'>('desktop');
  const [apps, setApps] = useState<DockApp[]>(DEFAULT_APPS);
  const [activeAppId, setActiveAppId] = useState<string>('gaming-center');
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [powerOpen, setPowerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [launcherCategory, setLauncherCategory] = useState<string>('All');
  const [gcTab, setGcTab] = useState<'HOME' | 'GAMES' | 'PERFORMANCE' | 'SYSTEM' | 'SETTINGS' | 'ABOUT'>('HOME');
  const [profile, setProfile] = useState<'BALANCED' | 'GAMING' | 'LOW MEMORY' | 'DESKTOP'>('BALANCED');
  const [darkShell, setDarkShell] = useState(true);
  const [brightness, setBrightness] = useState(78);
  const [volume, setVolume] = useState(65);
  const [clockText, setClockText] = useState('');
  const [wifiOn, setWifiOn] = useState(true);
  const [nightMode, setNightMode] = useState(false);
  const [bootProgress, setBootProgress] = useState(0);

  const wallpaper = KEDAR_WALLPAPERS.find((w) => w.id === selectedWallpaperId) || KEDAR_WALLPAPERS[0];

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateClock();
    const t = setInterval(updateClock, 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (viewMode !== 'boot') return;
    setBootProgress(8);
    const id = setInterval(() => {
      setBootProgress((p) => (p >= 100 ? 100 : p + 8));
    }, 240);
    return () => clearInterval(id);
  }, [viewMode]);

  const pinnedApps = apps.filter((a) => a.pinned);
  const filteredLauncherApps = apps.filter((a) => {
    const matchesCat = launcherCategory === 'All' || a.category === launcherCategory;
    const matchesQuery = a.label.toLowerCase().includes(searchQuery.trim().toLowerCase());
    return matchesCat && matchesQuery;
  });

  function togglePin(id: string) {
    setApps((prev) => prev.map((a) => (a.id === id ? { ...a, pinned: !a.pinned } : a)));
  }

  function moveDockApp(id: string, dir: -1 | 1) {
    setApps((prev) => {
      const idx = prev.findIndex((a) => a.id === id);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  }

  const shellText = darkShell ? 'text-[#F4F6FF]' : 'text-slate-900';
  const shellPanel = darkShell
    ? 'bg-[#080B18]/88 border-[#1E2B4D] text-[#F4F6FF]'
    : 'bg-white/92 border-slate-300 text-slate-900';

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#1A2542] pb-6">
        <div>
          <p className="text-xs text-[#AAB3CC] mb-1.5">
            Interactive UX Design Preview · Not a Live Android Kernel
          </p>
          <h2 className="text-2xl lg:text-3xl font-semibold text-[#F4F6FF]">
            Desktop & Boot Experience
          </h2>
          <p className="text-sm text-[#AAB3CC] mt-2 max-w-2xl">
            Explore the planned KEDAR OS desktop, translucent dock (pin, unpin, reorder), launcher drawer,
            quick settings, boot animation concept, and the <span className="font-mono text-[#F4F6FF]">com.kedar.gamingcenter</span> interface.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#0D1326] border border-[#1A2542] p-1 rounded-lg self-start lg:self-auto shrink-0">
          <button
            onClick={() => setViewMode('desktop')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              viewMode === 'desktop' ? 'bg-[#278BFF] text-[#F4F6FF]' : 'text-[#AAB3CC] hover:text-[#F4F6FF]'
            }`}
          >
            Desktop Shell
          </button>
          <button
            onClick={() => setViewMode('boot')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              viewMode === 'boot' ? 'bg-[#278BFF] text-[#F4F6FF]' : 'text-[#AAB3CC] hover:text-[#F4F6FF]'
            }`}
          >
            Boot Animation
          </button>
        </div>
      </div>

      {/* 16:9 Aspire-like Canvas */}
      {viewMode === 'boot' ? (
        <div className="relative aspect-video w-full max-w-5xl mx-auto rounded-xl border border-[#1A2542] bg-[#060913] overflow-hidden flex flex-col items-center justify-center">
          <div className="relative z-10 flex flex-col items-center">
            <div className="relative w-28 h-28 rounded-2xl overflow-hidden border border-[#24335C] bg-[#080B18]">
              <KedarLogoImage className="w-full h-full" />
              <div className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#278BFF]/35 to-transparent kedar-sweep" />
            </div>
            <h3 className="mt-6 text-2xl font-semibold tracking-wider text-[#F4F6FF]">
              KEDAR OS
            </h3>
            <p className="text-xs text-[#AAB3CC] mt-1 tracking-wide">{KEDAR_BRAND.tagline}</p>

            {/* Minimal loading bar */}
            <div className="mt-8 w-56 h-1 bg-[#131C36] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#278BFF] via-[#873CFF] to-[#B15CFF] transition-all duration-200"
                style={{ width: `${bootProgress}%` }}
              />
            </div>
            <p className="mt-3 text-[11px] font-mono text-[#8C98BA] tabular-nums">
              {bootProgress < 100
                ? '1366×768 · 30fps bootanimation.zip concept'
                : 'Press Replay to preview sequence again'}
            </p>
            <button
              onClick={() => setBootProgress(4)}
              className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs text-[#F4F6FF] bg-[#131C36] border border-[#24335C] rounded-md hover:border-[#278BFF] transition-colors"
            >
              <RotateCw className="w-3.5 h-3.5" />
              Replay Boot
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`relative aspect-video min-h-[480px] w-full rounded-xl border border-[#1A2542] overflow-hidden select-none`}
          style={{ filter: nightMode ? 'sepia(0.18) brightness(0.92)' : `brightness(${0.65 + (brightness / 100) * 0.35})` }}
        >
          {/* Wallpaper Layer */}
          <div className="absolute inset-0">
            <WallpaperPreview wallpaper={wallpaper} fit={fitMode} width={1280} height={720} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/65 pointer-events-none" />

          {/* Top Status Bar */}
          <div className={`relative z-20 h-9 px-4 flex items-center justify-between text-xs border-b backdrop-blur-md ${shellPanel}`}>
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => {
                  setLauncherOpen((o) => !o);
                  setQuickOpen(false);
                  setPowerOpen(false);
                }}
                className="inline-flex items-center gap-1.5 font-medium hover:text-[#278BFF] transition-colors whitespace-nowrap"
              >
                <KedarEmblem size={18} />
                <span>KEDAR OS</span>
              </button>
              <span className="opacity-40" aria-hidden="true">|</span>
              <span className="text-[11px] opacity-80 truncate">
                {apps.find((a) => a.id === activeAppId)?.label || 'Desktop'}
              </span>
            </div>

            <div className="flex items-center gap-3 shrink-0 tabular-nums">
              <button
                onClick={() => {
                  setQuickOpen((o) => !o);
                  setLauncherOpen(false);
                  setPowerOpen(false);
                }}
                aria-label="Quick settings"
                className="inline-flex items-center gap-2 hover:text-[#278BFF] transition-colors"
              >
                <Wifi className={`w-3.5 h-3.5 ${wifiOn ? '' : 'opacity-35'}`} />
                <Volume2 className="w-3.5 h-3.5" />
                <BatteryCharging className="w-3.5 h-3.5" />
                <SlidersHorizontal className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-[11px]">{clockText || '12:00'}</span>
              <button
                onClick={() => {
                  setPowerOpen((o) => !o);
                  setQuickOpen(false);
                  setLauncherOpen(false);
                }}
                aria-label="Power menu"
                className="hover:text-rose-400 transition-colors"
              >
                <Power className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Active Window Surface (Gaming Center preview) */}
          <div className="relative z-10 h-[calc(100%-6.75rem)] p-4 lg:p-6 flex items-center justify-center">
            {activeAppId === 'gaming-center' && (
              <div className={`w-full max-w-4xl h-full max-h-[380px] rounded-xl border backdrop-blur-md flex overflow-hidden ${shellPanel}`}>
                {/* GC Nav */}
                <div className="w-40 shrink-0 border-r border-current/10 p-3 flex flex-col gap-1">
                  <div className="flex items-center gap-2 px-2 py-2 mb-1">
                    <KedarEmblem size={22} />
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold truncate">Gaming Center</div>
                      <div className="text-[10px] opacity-60 truncate">{profile}</div>
                    </div>
                  </div>
                  {(['HOME', 'GAMES', 'PERFORMANCE', 'SYSTEM', 'SETTINGS', 'ABOUT'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setGcTab(tab)}
                      className={`text-left px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-colors ${
                        gcTab === tab
                          ? 'bg-[#278BFF] text-[#F4F6FF]'
                          : 'opacity-75 hover:opacity-100 hover:bg-white/5'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {/* GC Body */}
                <div className="flex-1 p-5 overflow-y-auto text-xs space-y-4">
                  {gcTab === 'HOME' && (
                    <>
                      <div>
                        <div className="text-[11px] opacity-65">Welcome to KEDAR OS · Design Preview</div>
                        <h3 className={`text-lg font-semibold mt-0.5 ${shellText}`}>{KEDAR_BRAND.tagline}</h3>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {(['BALANCED', 'GAMING', 'LOW MEMORY', 'DESKTOP'] as const).map((m) => (
                          <button
                            key={m}
                            onClick={() => setProfile(m)}
                            className={`text-left p-2.5 rounded-lg border transition-colors ${
                              profile === m
                                ? 'border-[#278BFF] bg-[#278BFF]/15'
                                : 'border-current/12 hover:border-current/30'
                            }`}
                          >
                            <div className="font-semibold text-[11px]">{m}</div>
                            <div className="text-[10px] opacity-65 mt-0.5">
                              {m === 'GAMING'
                                ? '0x animations'
                                : m === 'LOW MEMORY'
                                  ? '2 GB profile'
                                  : m === 'DESKTOP'
                                    ? '0.5x scale'
                                    : 'Default'}
                            </div>
                          </button>
                        ))}
                      </div>
                      <div className="border-t border-current/10 pt-3 flex items-center justify-between">
                        <div>
                          <div className="font-medium">Official Roblox Shortcut</div>
                          <div className="text-[11px] opacity-65">Status: NOT TESTED on Aspire R3-131T</div>
                        </div>
                        <button
                          onClick={() => setGcTab('GAMES')}
                          className="px-3 py-1.5 rounded-md bg-[#873CFF] text-[#F4F6FF] font-medium whitespace-nowrap"
                        >
                          Open Library
                        </button>
                      </div>
                    </>
                  )}

                  {gcTab === 'GAMES' && (
                    <div className="space-y-3">
                      <h3 className="text-sm font-semibold">Game Library</h3>
                      <div className="flex items-center justify-between p-3 rounded-lg border border-current/12">
                        <div>
                          <div className="font-medium">Roblox (Official APK Only)</div>
                          <div className="text-[11px] opacity-65 font-mono">com.roblox.client · Compatibility NOT TESTED</div>
                        </div>
                        <span className="text-[11px] text-amber-400">Pending ISO check</span>
                      </div>
                      <p className="text-[11px] opacity-70">
                        Real APK discovery uses Android PackageManager inside <span className="font-mono">SystemDiagnostics.kt</span>.
                        No unverified games are pre-bundled.
                      </p>
                    </div>
                  )}

                  {gcTab === 'PERFORMANCE' && (
                    <div className="space-y-3">
                      <h3 className="text-sm font-semibold">Target Hardware Constraints</h3>
                      <div className="grid grid-cols-2 gap-3 tabular-nums">
                        <MiniStat label="RAM Capacity" value="2 GB DDR3L-1600" />
                        <MiniStat label="CPU" value="Celeron N3050 (2 cores)" />
                        <MiniStat label="GPU" value="Intel HD 400 (0x22b1)" />
                        <MiniStat label="Active Profile" value={profile} />
                      </div>
                      <p className="text-[11px] opacity-70">
                        Live RAM, storage, and temperature readings populate on device via real Android APIs. Thermal protection is never disabled.
                      </p>
                    </div>
                  )}

                  {gcTab === 'SYSTEM' && (
                    <div className="grid grid-cols-2 gap-3 tabular-nums text-[11px]">
                      <MiniStat label="Android Base" value={recordedAndroid ? `Android ${recordedAndroid}` : 'Unverified (inspect ISO)'} />
                      <MiniStat label="Architecture" value="x86_64" />
                      <MiniStat label="Source ISO SHA-256" value={recordedSha ? `${recordedSha.slice(0, 14)}...` : 'Not verified'} />
                      <MiniStat label="Storage" value="32 GB eMMC / 8 GB USB" />
                    </div>
                  )}

                  {gcTab === 'SETTINGS' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between py-1.5 border-b border-current/10">
                        <span>Desktop Shell Theme</span>
                        <button
                          onClick={() => setDarkShell((d) => !d)}
                          className="px-3 py-1 rounded-md border border-current/20 hover:border-[#278BFF]"
                        >
                          {darkShell ? 'Dark' : 'Light'}
                        </button>
                      </div>
                      <div className="flex items-center justify-between py-1.5 border-b border-current/10">
                        <span>Night Light Filter</span>
                        <button
                          onClick={() => setNightMode((n) => !n)}
                          className="px-3 py-1 rounded-md border border-current/20 hover:border-[#278BFF]"
                        >
                          {nightMode ? 'On' : 'Off'}
                        </button>
                      </div>
                      <div className="flex items-center justify-between py-1.5">
                        <span>Active Wallpaper</span>
                        <span className="opacity-75">{wallpaper.name}</span>
                      </div>
                    </div>
                  )}

                  {gcTab === 'ABOUT' && (
                    <div className="space-y-2 text-[11px]">
                      <div className="text-sm font-semibold">KEDAR OS — Ultimate Gaming Edition</div>
                      <div className="opacity-75">Version 1.0 · Package com.kedar.gamingcenter</div>
                      <div className="opacity-75">Target: Acer Aspire R3-131T (Insyde UEFI BIOS)</div>
                      <div className="opacity-75">
                        Source ISO: Bliss OS 11.13 (reported, not yet verified). Never claims bootability until physically tested.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeAppId !== 'gaming-center' && activeAppId !== 'home' && (
              <div className={`w-full max-w-md rounded-xl border backdrop-blur-md p-6 text-center space-y-2 ${shellPanel}`}>
                <h3 className="text-base font-semibold">
                  {apps.find((a) => a.id === activeAppId)?.label}
                </h3>
                <p className="text-xs opacity-75">
                  Interactive desktop placeholder for the native Android app shortcut. Actual package launches run via Android Intent on the target OS.
                </p>
                <button
                  onClick={() => setActiveAppId('gaming-center')}
                  className="mt-2 px-3.5 py-1.5 text-xs font-medium bg-[#278BFF] text-[#F4F6FF] rounded-md"
                >
                  Open Gaming Center
                </button>
              </div>
            )}
          </div>

          {/* Launcher Drawer */}
          {launcherOpen && (
            <div className={`absolute bottom-16 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-lg rounded-xl border backdrop-blur-xl p-4 space-y-3 ${shellPanel}`}>
              <div className="flex items-center gap-2 border border-current/15 rounded-lg px-3 py-1.5">
                <Search className="w-3.5 h-3.5 opacity-60" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search installed apps..."
                  className="w-full bg-transparent text-xs focus:outline-none"
                />
                <button onClick={() => setLauncherOpen(false)} aria-label="Close launcher">
                  <X className="w-3.5 h-3.5 opacity-60 hover:opacity-100" />
                </button>
              </div>
              <div className="flex items-center gap-1 overflow-x-auto text-[11px]">
                {['All', 'Gaming', 'Internet', 'System', 'Media', 'Development', 'Utilities'].map((c) => (
                  <button
                    key={c}
                    onClick={() => setLauncherCategory(c)}
                    className={`px-2 py-1 rounded whitespace-nowrap ${
                      launcherCategory === c ? 'bg-[#278BFF] text-[#F4F6FF]' : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                {filteredLauncherApps.map((app) => {
                  const Icon = app.icon;
                  return (
                    <div
                      key={app.id}
                      className="flex flex-col items-center p-2.5 rounded-lg border border-current/10 hover:border-[#278BFF]/60 transition-colors"
                    >
                      <button
                        onClick={() => {
                          setActiveAppId(app.id);
                          setLauncherOpen(false);
                        }}
                        className="flex flex-col items-center gap-1.5 w-full"
                      >
                        <Icon className="w-5 h-5" />
                        <span className="text-[11px] truncate max-w-full">{app.label}</span>
                      </button>
                      <div className="flex items-center gap-1.5 mt-1.5 opacity-60">
                        <button onClick={() => moveDockApp(app.id, -1)} aria-label="Move left">
                          <ChevronLeft className="w-3 h-3 hover:text-[#278BFF]" />
                        </button>
                        <button onClick={() => togglePin(app.id)} aria-label={app.pinned ? 'Unpin' : 'Pin'}>
                          {app.pinned ? <PinOff className="w-3 h-3" /> : <Pin className="w-3 h-3" />}
                        </button>
                        <button onClick={() => moveDockApp(app.id, 1)} aria-label="Move right">
                          <ChevronRight className="w-3 h-3 hover:text-[#278BFF]" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick Settings Panel */}
          {quickOpen && (
            <div className={`absolute top-11 right-4 z-30 w-64 rounded-xl border backdrop-blur-xl p-4 space-y-3 text-xs ${shellPanel}`}>
              <div className="font-semibold">Quick Settings</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setWifiOn((w) => !w)}
                  className={`p-2 rounded-lg border text-left ${wifiOn ? 'border-[#278BFF] bg-[#278BFF]/20' : 'border-current/15 opacity-70'}`}
                >
                  Wi-Fi: {wifiOn ? 'On' : 'Off'}
                </button>
                <button
                  onClick={() => setNightMode((n) => !n)}
                  className={`p-2 rounded-lg border text-left ${nightMode ? 'border-[#873CFF] bg-[#873CFF]/20' : 'border-current/15 opacity-70'}`}
                >
                  Night: {nightMode ? 'On' : 'Off'}
                </button>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] tabular-nums">
                  <span>Brightness</span>
                  <span>{brightness}%</span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={100}
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-full accent-[#278BFF]"
                />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] tabular-nums">
                  <span>Volume</span>
                  <span>{volume}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="w-full accent-[#873CFF]"
                />
              </div>
            </div>
          )}

          {/* Power Dialog */}
          {powerOpen && (
            <div className={`absolute top-11 right-4 z-30 w-48 rounded-xl border backdrop-blur-xl p-3 space-y-1.5 text-xs ${shellPanel}`}>
              <div className="px-2 py-1 font-semibold opacity-75">Power Options</div>
              {['Sleep (if supported)', 'Restart', 'Shut down'].map((label) => (
                <button
                  key={label}
                  onClick={() => setPowerOpen(false)}
                  className="w-full text-left px-2 py-1.5 rounded-md hover:bg-white/10"
                >
                  {label}
                </button>
              ))}
              <button
                onClick={() => setPowerOpen(false)}
                className="w-full text-left px-2 py-1.5 rounded-md opacity-70 hover:opacity-100 border-t border-current/10 mt-1 pt-2"
              >
                Cancel
              </button>
            </div>
          )}

          {/* Bottom Dock */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 max-w-[95%]">
            <div className={`flex items-center gap-1 px-2.5 py-1.5 rounded-2xl border backdrop-blur-md overflow-x-auto ${shellPanel}`}>
              <button
                onClick={() => {
                  setLauncherOpen((o) => !o);
                  setQuickOpen(false);
                }}
                title="App Launcher"
                className="p-2 rounded-xl hover:bg-white/10 transition-colors shrink-0"
              >
                <Grid className="w-4 h-4" />
              </button>
              <div className="w-px h-5 bg-current/15 mx-0.5 shrink-0" />
              {pinnedApps.map((app) => {
                const Icon = app.icon;
                const isRunning = activeAppId === app.id;
                return (
                  <button
                    key={app.id}
                    onClick={() => setActiveAppId(app.id)}
                    title={app.label}
                    className={`relative p-2 rounded-xl transition-colors shrink-0 ${
                      isRunning ? 'bg-[#278BFF]/25 text-[#278BFF]' : 'hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {isRunning && (
                      <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#278BFF]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-2.5 rounded-lg border border-current/12">
      <div className="text-[10px] opacity-65">{label}</div>
      <div className="text-xs font-medium mt-0.5 truncate">{value}</div>
    </div>
  );
}
