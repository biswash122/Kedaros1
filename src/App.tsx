import { useEffect, useState } from 'react';
import { ExternalLink, Menu, X } from 'lucide-react';
import { KedarEmblem } from './components/LogoMark';
import { ParsedInspectionData } from './components/StageInspector';
import {
  AboutPage,
  ChangelogPage,
  DownloadPage,
  PrivacyPolicyPage,
  SupportPage,
} from './components/site/DownloadAndInfoPages';
import {
  FeaturesPage,
  HomePage,
  InstallPage,
  RequirementsPage,
  ScreenshotsPage,
  SiteRoute,
} from './components/site/SitePages';
import { WorkbenchShell } from './components/site/WorkbenchShell';
import { WallpaperStudio } from './components/WallpaperStudio';
import { KEDAR_BRAND, TestStatus } from './data/projectSpec';
import { OFFICIAL_RELEASE } from './data/releaseInfo';

const STORAGE_KEY = 'kedar_os_workbench_v1';

interface StoredState {
  selectedWallpaperId: string;
  fitMode: 'cover' | 'contain' | 'center';
  favorites: string[];
  inspection: ParsedInspectionData;
  testStatuses: Record<number, TestStatus>;
  testNotes: Record<number, string>;
}

const DEFAULT_STATE: StoredState = {
  selectedWallpaperId: 'wp-01',
  fitMode: 'cover',
  favorites: ['wp-01', 'wp-03'],
  inspection: {
    toolsFound: [],
    toolsMissing: [],
    rawOutputs: {},
    stageStatuses: {},
  },
  testStatuses: {},
  testNotes: {},
};

const VALID_ROUTES: SiteRoute[] = [
  'home',
  'download',
  'features',
  'screenshots',
  'wallpapers',
  'requirements',
  'install',
  'changelog',
  'about',
  'support',
  'privacy',
  'workbench',
];

const HEADER_NAV: Array<{ id: SiteRoute; label: string }> = [
  { id: 'features', label: 'Features' },
  { id: 'wallpapers', label: 'Wallpapers' },
  { id: 'requirements', label: 'Requirements' },
  { id: 'install', label: 'Install' },
  { id: 'support', label: 'Support' },
];

const ALL_SITE_PAGES: Array<{ id: SiteRoute; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'download', label: 'Download' },
  { id: 'features', label: 'Features' },
  { id: 'screenshots', label: 'Screenshots' },
  { id: 'wallpapers', label: 'Wallpapers' },
  { id: 'requirements', label: 'System Requirements' },
  { id: 'install', label: 'Installation Guide' },
  { id: 'changelog', label: 'Changelog' },
  { id: 'about', label: 'About KEDAR OS' },
  { id: 'support', label: 'Support & Contact' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'workbench', label: 'Engineering Workbench' },
];

const ROUTE_META: Record<SiteRoute, { title: string; description: string }> = {
  home: {
    title: 'KEDAR OS — Ultimate Gaming Edition | Gaming Android OS',
    description:
      'KEDAR OS — Ultimate Gaming Edition is a lightweight x86_64 Android desktop OS built for 2 GB RAM laptops like the Acer Aspire R3-131T.',
  },
  download: {
    title: 'Download — KEDAR OS Ultimate Gaming Edition',
    description:
      'Official KEDAR OS 1.0 ISO download center with honest build status, target filename, architecture, and SHA-256 checksum verification.',
  },
  features: {
    title: 'Features — KEDAR OS Ultimate Gaming Edition',
    description:
      'Explore KEDAR Desktop Launcher, Gaming Center with 4 performance profiles, F-Droid-backed KEDAR Store, and 2 GB RAM optimizations.',
  },
  screenshots: {
    title: 'Screenshots & Previews — KEDAR OS',
    description:
      'Interactive KEDAR OS desktop design preview, boot animation concept, and master Crown-and-K artwork.',
  },
  wallpapers: {
    title: 'Wallpapers — KEDAR OS Ultimate Gaming Edition',
    description:
      'Browse and export all 10 official KEDAR OS wallpapers in 1920×1080, 1600×900, 1366×768, and 1280×720 WebP or PNG.',
  },
  requirements: {
    title: 'System Requirements — KEDAR OS',
    description:
      'Acer Aspire R3-131T hardware profile, Bliss OS 11.13 evaluation, and verified Roblox Android compatibility requirements.',
  },
  install: {
    title: 'Installation Guide — KEDAR OS Live USB',
    description:
      'Safe, non-destructive 8 GB Live USB boot instructions for the Acer Aspire R3-131T with UEFI F12 boot and nomodeset graphics fallback.',
  },
  changelog: {
    title: 'Changelog — KEDAR OS Ultimate Gaming Edition',
    description:
      'Transparent release and engineering history for KEDAR OS 1.0, native Android apps, CI/CD workflows, and website milestones.',
  },
  about: {
    title: 'About — KEDAR OS Ultimate Gaming Edition',
    description:
      'Engineering principles, Midnight Navy brand system, and open-source GitHub repository for KEDAR OS.',
  },
  support: {
    title: 'Support & Contact — KEDAR OS',
    description:
      'Live USB troubleshooting answers and a local support report generator formatted for GitHub Issues.',
  },
  privacy: {
    title: 'Privacy Policy — KEDAR OS',
    description:
      'Privacy commitments for the KEDAR OS website, local browser storage, F-Droid-backed KEDAR Store, and Gaming Center.',
  },
  workbench: {
    title: 'Engineering Workbench — KEDAR OS',
    description:
      'Stage 1–6 ISO inspection parser, source explorer, hardware audits, and 24-item test register for KEDAR OS.',
  },
};

function readRouteFromHash(): SiteRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (VALID_ROUTES.includes(raw as SiteRoute)) {
    return raw as SiteRoute;
  }
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<SiteRoute>(() => readRouteFromHash());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [state, setState] = useState<StoredState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_STATE, ...JSON.parse(saved) };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readRouteFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const meta = ROUTE_META[route];
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', meta.description);
  }, [route]);

  function navigate(next: SiteRoute) {
    setMobileMenuOpen(false);
    const targetHash = `#/${next}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      setRoute(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  return (
    <div className="min-h-screen bg-[#080B18] text-[#F4F6FF] flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#278BFF] focus:text-[#F4F6FF] focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>

      {/* Strict 3-Zone Header */}
      <header className="sticky top-0 z-40 h-16 border-b border-[#16203B] bg-[#080B18]/92 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-full px-5 lg:px-8 flex items-center justify-between gap-6">
          {/* Zone 1: Brand */}
          <a
            href="#/home"
            onClick={(e) => {
              e.preventDefault();
              navigate('home');
            }}
            className="inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#278BFF] rounded-md"
          >
            <KedarEmblem size={28} />
            <span className="font-display text-sm font-semibold tracking-wide text-[#F4F6FF]">
              KEDAR OS
            </span>
          </a>

          {/* Zone 2: 5 Primary Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
            {HEADER_NAV.map((item) => {
              const active = route === item.id;
              return (
                <a
                  key={item.id}
                  href={`#/${item.id}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(item.id);
                  }}
                  className={`text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#278BFF] rounded-sm ${
                    active ? 'text-[#278BFF]' : 'text-[#AAB3CC] hover:text-[#F4F6FF]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#/download"
              aria-current={route === 'download' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                navigate('download');
              }}
              className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-medium text-[#F4F6FF] bg-[#278BFF] rounded-lg hover:bg-[#1E7AE8] transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B15CFF]"
            >
              Download
            </a>
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden p-2 -mr-2 text-[#AAB3CC] hover:text-[#F4F6FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#278BFF] rounded-md"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#0A0F20] border-l border-[#16203B] flex flex-col h-full">
            <div className="h-16 px-5 border-b border-[#16203B] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <KedarEmblem size={24} />
                <span className="font-display text-sm font-semibold text-[#F4F6FF]">KEDAR OS</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 text-[#AAB3CC] hover:text-[#F4F6FF]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto" aria-label="Mobile navigation">
              {ALL_SITE_PAGES.map((item) => {
                const active = route === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#/${item.id}`}
                    aria-current={active ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(item.id);
                    }}
                    className={`block px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#15203E] text-[#278BFF]'
                        : 'text-[#CFD6EA] hover:bg-[#101830] hover:text-[#F4F6FF]'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main id="main-content" className="flex-1 w-full">
        {route === 'home' && (
          <HomePage onNavigate={navigate} selectedWallpaperId={state.selectedWallpaperId} />
        )}
        {route === 'download' && <DownloadPage onNavigate={navigate} />}
        {route === 'features' && <FeaturesPage onNavigate={navigate} />}
        {route === 'screenshots' && (
          <ScreenshotsPage
            selectedWallpaperId={state.selectedWallpaperId}
            fitMode={state.fitMode}
          />
        )}
        {route === 'wallpapers' && (
          <div className="max-w-7xl mx-auto px-5 lg:px-8 py-14">
            <WallpaperStudio
              selectedId={state.selectedWallpaperId}
              fitMode={state.fitMode}
              favorites={state.favorites}
              onApply={(id) => setState((prev) => ({ ...prev, selectedWallpaperId: id }))}
              onChangeFit={(fitMode) => setState((prev) => ({ ...prev, fitMode }))}
              onToggleFavorite={(id) =>
                setState((prev) => ({
                  ...prev,
                  favorites: prev.favorites.includes(id)
                    ? prev.favorites.filter((x) => x !== id)
                    : [...prev.favorites, id],
                }))
              }
              onReset={() =>
                setState((prev) => ({
                  ...prev,
                  selectedWallpaperId: 'wp-01',
                  fitMode: 'cover',
                }))
              }
            />
          </div>
        )}
        {route === 'requirements' && <RequirementsPage onNavigate={navigate} />}
        {route === 'install' && <InstallPage />}
        {route === 'changelog' && <ChangelogPage />}
        {route === 'about' && <AboutPage onNavigate={navigate} />}
        {route === 'support' && <SupportPage />}
        {route === 'privacy' && <PrivacyPolicyPage />}
        {route === 'workbench' && (
          <WorkbenchShell
            inspection={state.inspection}
            testStatuses={state.testStatuses}
            testNotes={state.testNotes}
            onUpdateInspection={(inspection) => setState((prev) => ({ ...prev, inspection }))}
            onUpdateStatus={(id, status) =>
              setState((prev) => ({
                ...prev,
                testStatuses: { ...prev.testStatuses, [id]: status },
              }))
            }
            onUpdateNote={(id, note) =>
              setState((prev) => ({
                ...prev,
                testNotes: { ...prev.testNotes, [id]: note },
              }))
            }
            onResetTests={() =>
              setState((prev) => ({
                ...prev,
                testStatuses: {},
                testNotes: {},
              }))
            }
            onBackToSite={() => navigate('home')}
          />
        )}
      </main>

      {/* Quiet Structured Multi-Column Footer */}
      <footer className="border-t border-[#16203B] bg-[#060913] mt-auto">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-xs">
          <div className="col-span-2 md:col-span-1 space-y-3">
            <div className="flex items-center gap-2.5">
              <KedarEmblem size={24} />
              <span className="font-display text-sm font-semibold text-[#F4F6FF]">KEDAR OS</span>
            </div>
            <p className="text-[#8C98BA] leading-relaxed">
              {KEDAR_BRAND.tagline} Ultimate Gaming Edition {OFFICIAL_RELEASE.version} for x86_64
              Acer Aspire R3-131T systems.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="font-semibold text-[#F4F6FF]">Operating System</div>
            <ul className="space-y-2 text-[#8C98BA]">
              {(['home', 'download', 'features', 'screenshots', 'wallpapers'] as SiteRoute[]).map((id) => (
                <li key={id}>
                  <a
                    href={`#/${id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(id);
                    }}
                    className="hover:text-[#F4F6FF] transition-colors"
                  >
                    {ALL_SITE_PAGES.find((p) => p.id === id)?.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <div className="font-semibold text-[#F4F6FF]">Documentation</div>
            <ul className="space-y-2 text-[#8C98BA]">
              {(['requirements', 'install', 'changelog', 'workbench'] as SiteRoute[]).map((id) => (
                <li key={id}>
                  <a
                    href={`#/${id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(id);
                    }}
                    className="hover:text-[#F4F6FF] transition-colors"
                  >
                    {ALL_SITE_PAGES.find((p) => p.id === id)?.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <div className="font-semibold text-[#F4F6FF]">Project</div>
            <ul className="space-y-2 text-[#8C98BA]">
              {(['about', 'support', 'privacy'] as SiteRoute[]).map((id) => (
                <li key={id}>
                  <a
                    href={`#/${id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(id);
                    }}
                    className="hover:text-[#F4F6FF] transition-colors"
                  >
                    {ALL_SITE_PAGES.find((p) => p.id === id)?.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={KEDAR_BRAND.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#F4F6FF] transition-colors"
                >
                  <span>GitHub</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#111930] px-5 lg:px-8 py-5">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#6A78A0]">
            <span>© 2026 KEDAR OS Project. Independent Android-x86 desktop engineering build.</span>
            <span>
              ISO status: {OFFICIAL_RELEASE.isoReady ? 'Verified & Ready' : 'ISO BUILD NOT READY'}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
