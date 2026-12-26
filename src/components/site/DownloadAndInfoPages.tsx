import { FormEvent, useState } from 'react';
import { Check, Copy, Download, ExternalLink, FileDown, ShieldAlert } from 'lucide-react';
import { triggerTextDownload } from '../../data/osFiles';
import { COLOR_PALETTE, KEDAR_BRAND } from '../../data/projectSpec';
import {
  CHANGELOG_ENTRIES,
  OFFICIAL_RELEASE,
  RELEASE_STATUS_MATRIX,
} from '../../data/releaseInfo';
import { KedarLogoImage } from '../LogoMark';
import { SiteRoute } from './SitePages';

export function DownloadPage({ onNavigate }: { onNavigate: (r: SiteRoute) => void }) {
  const [copiedRef, setCopiedRef] = useState(false);

  async function copyRefSha() {
    try {
      await navigator.clipboard.writeText(OFFICIAL_RELEASE.baseIsoRefSha256);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-5 lg:px-8 py-14 space-y-10">
      <div className="space-y-3 border-b border-[#16203B] pb-8">
        <p className="text-xs text-[#278BFF]">
          Official Release Center · Version {OFFICIAL_RELEASE.version} · {OFFICIAL_RELEASE.architecture}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F4F6FF]">Download KEDAR OS</h1>
        <p className="text-sm sm:text-base text-[#AAB3CC] leading-relaxed max-w-2xl">
          Every download link on this page points strictly to a verified bootable ISO image. No
          renamed base ISOs, APKs, or source ZIP files are ever presented as the OS download.
        </p>
      </div>

      {/* Primary ISO Download Card */}
      <section className="border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 lg:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs text-[#AAB3CC]">
              {OFFICIAL_RELEASE.edition}
              <span className="mx-2" aria-hidden="true">·</span>
              Target: {OFFICIAL_RELEASE.targetDevice}
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#F4F6FF]">
              {OFFICIAL_RELEASE.isoReady ? 'KEDAR OS 1.0 ISO Ready' : 'ISO BUILD NOT READY'}
            </h2>
          </div>

          {OFFICIAL_RELEASE.isoReady && OFFICIAL_RELEASE.isoDownloadUrl ? (
            <a
              href={OFFICIAL_RELEASE.isoDownloadUrl}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-[#F4F6FF] bg-[#278BFF] rounded-lg hover:bg-[#1E7AE8] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>DOWNLOAD KEDAR OS ISO</span>
            </a>
          ) : (
            <button
              disabled
              aria-disabled="true"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-[#8C98BA] bg-[#131C36] border border-[#24335C] rounded-lg cursor-not-allowed whitespace-nowrap shrink-0"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>ISO BUILD NOT READY</span>
            </button>
          )}
        </div>

        <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm border-t border-[#16203B] pt-5">
          <div>
            <dt className="text-xs text-[#8C98BA]">ISO Filename</dt>
            <dd className="text-[#F4F6FF] font-mono text-xs sm:text-sm mt-1 break-all">
              {OFFICIAL_RELEASE.isoFilename}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#8C98BA]">Version &amp; Architecture</dt>
            <dd className="text-[#F4F6FF] mt-1 tabular-nums">
              {OFFICIAL_RELEASE.version} · {OFFICIAL_RELEASE.architecture}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#8C98BA]">File Size</dt>
            <dd className="text-[#CFD6EA] mt-1 tabular-nums">{OFFICIAL_RELEASE.isoSizeLabel}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#8C98BA]">Final ISO SHA-256</dt>
            <dd className="text-[#CFD6EA] font-mono text-xs mt-1 break-all">
              {OFFICIAL_RELEASE.isoSha256}
            </dd>
          </div>
        </dl>

        {!OFFICIAL_RELEASE.isoReady && (
          <p className="text-xs text-[#AAB3CC] leading-relaxed border-t border-[#16203B] pt-4">
            Status: <strong className="text-[#F4F6FF]">BLOCKED</strong> — The GitHub Actions build
            pipeline and native Android source are prepared, but the verified Bliss OS base ISO has
            not yet been supplied to the build runner, and <code className="font-mono">biswash122/Kedar-os</code> is
            currently empty. Once GitHub Actions compiles the three APKs, builds, validates, and
            publishes the ISO, this page will enable the real download link with its verified size
            and SHA-256 hash.
          </p>
        )}

        <div className="flex flex-wrap gap-4 pt-1 text-xs">
          <button
            onClick={() => onNavigate('install')}
            className="font-medium text-[#278BFF] hover:text-[#B15CFF] transition-colors"
          >
            Installation Instructions →
          </button>
          <a
            href={OFFICIAL_RELEASE.githubActionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-[#AAB3CC] hover:text-[#F4F6FF] transition-colors"
          >
            <span>GitHub Actions Pipeline</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>

      {/* Unverified Base ISO Reference Info */}
      <section className="border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 space-y-3">
        <h2 className="text-base font-semibold text-[#F4F6FF]">Base ISO Reference (Unverified)</h2>
        <p className="text-xs text-[#AAB3CC] break-all font-mono">{OFFICIAL_RELEASE.baseIsoFilename}</p>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#080B18] border border-[#1E2B4D] rounded-lg px-4 py-3">
          <code className="text-xs font-mono text-[#CFD6EA] break-all">
            {OFFICIAL_RELEASE.baseIsoRefSha256}
          </code>
          <button
            onClick={copyRefSha}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F4F6FF] hover:text-[#278BFF] transition-colors whitespace-nowrap shrink-0"
          >
            {copiedRef ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedRef ? 'Copied' : 'Copy Reference'}</span>
          </button>
        </div>
        <p className="text-xs text-[#8C98BA]">{OFFICIAL_RELEASE.baseIsoShaStatus}</p>
      </section>

      {/* Honest Build Status Matrix */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-[#F4F6FF]">Release Readiness Matrix</h2>
        <div className="overflow-x-auto border border-[#1A2542] rounded-xl bg-[#0D1326]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#1A2542] text-xs text-[#AAB3CC]">
                <th className="px-5 py-3.5 font-medium">Phase</th>
                <th className="px-5 py-3.5 font-medium">Deliverable</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium">Honest Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#16203B]">
              {RELEASE_STATUS_MATRIX.map((row) => (
                <tr key={row.phase}>
                  <td className="px-5 py-3 text-xs text-[#8C98BA] whitespace-nowrap">{row.phase}</td>
                  <td className="px-5 py-3 text-[#F4F6FF] font-medium">{row.item}</td>
                  <td
                    className={`px-5 py-3 text-xs font-semibold whitespace-nowrap ${
                      row.status === 'PASS'
                        ? 'text-emerald-400'
                        : row.status === 'FAIL'
                          ? 'text-rose-400'
                          : row.status === 'BLOCKED'
                            ? 'text-amber-300'
                            : 'text-[#AAB3CC]'
                    }`}
                  >
                    {row.status}
                  </td>
                  <td className="px-5 py-3 text-xs text-[#8C98BA] leading-relaxed">{row.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function ChangelogPage() {
  return (
    <div className="max-w-4xl mx-auto px-5 lg:px-8 py-14 space-y-10">
      <div className="space-y-3 border-b border-[#16203B] pb-8">
        <p className="text-xs text-[#278BFF]">Development History</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F4F6FF]">Changelog</h1>
        <p className="text-sm sm:text-base text-[#AAB3CC] leading-relaxed">
          Transparent engineering log covering source milestones, CI/CD automation, and verified checks.
        </p>
      </div>

      <div className="space-y-6">
        {CHANGELOG_ENTRIES.map((entry) => (
          <section key={entry.version} className="border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#16203B] pb-3">
              <h2 className="text-lg font-semibold text-[#F4F6FF]">{entry.version}</h2>
              <span className="text-xs text-[#8C98BA]">
                {entry.date} · {entry.status}
              </span>
            </div>
            <ul className="space-y-2 text-sm text-[#CFD6EA] list-disc pl-5">
              {entry.notes.map((n) => (
                <li key={n} className="leading-relaxed">{n}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

export function AboutPage({ onNavigate }: { onNavigate: (r: SiteRoute) => void }) {
  return (
    <div className="max-w-5xl mx-auto px-5 lg:px-8 py-14 space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-center gap-6 border-b border-[#16203B] pb-8">
        <KedarLogoImage className="w-20 h-20 rounded-2xl border border-white/15 shrink-0" />
        <div className="space-y-2">
          <p className="text-xs text-[#278BFF]">KEDAR OS Project</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#F4F6FF]">About KEDAR OS</h1>
          <p className="text-sm sm:text-base text-[#AAB3CC] max-w-2xl leading-relaxed">
            KEDAR OS — Ultimate Gaming Edition is an independent Android-x86 desktop engineering
            project focused on bringing a clean, responsive, honest gaming OS to low-RAM laptops
            like the Acer Aspire R3-131T.
          </p>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-[#F4F6FF]">Brand Color System</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {COLOR_PALETTE.map((c) => (
            <div key={c.hex} className="space-y-1.5">
              <div
                className="h-14 rounded-lg border border-white/10"
                style={{ backgroundColor: c.hex }}
              />
              <div className="text-xs font-medium text-[#F4F6FF]">{c.name}</div>
              <div className="text-[11px] font-mono text-[#8C98BA] tabular-nums">{c.hex}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 space-y-2.5">
          <h2 className="text-base font-semibold text-[#F4F6FF]">Engineering Principles</h2>
          <p className="text-sm text-[#AAB3CC] leading-relaxed">
            No fake FPS counters, no spoofed Android version strings, no silent APK installs, no
            destructive eMMC scripts, and no placeholder files disguised as bootable ISOs.
          </p>
        </div>
        <div className="border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#F4F6FF]">Open Source Repository</h2>
          <p className="text-sm text-[#AAB3CC] leading-relaxed">
            Source code, Kotlin apps, build scripts, and automated workflows live at GitHub.
          </p>
          <div className="flex flex-wrap gap-4 text-xs">
            <a
              href={KEDAR_BRAND.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-[#278BFF] hover:text-[#B15CFF]"
            >
              <span>github.com/biswash122/Kedar-os</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              onClick={() => onNavigate('workbench')}
              className="font-medium text-[#AAB3CC] hover:text-[#F4F6FF]"
            >
              Open Engineering Workbench →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export function SupportPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Hardware Boot / UEFI');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedText, setSubmittedText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please describe your issue or question in at least 10 characters.');
      return;
    }
    setError(null);
    const report = [
      `KEDAR OS Support Report`,
      `Topic: ${topic}`,
      `From: ${name.trim() || 'Anonymous'} <${email.trim()}>`,
      `Target Hardware: Acer Aspire R3-131T (Celeron N3050 / 2 GB RAM / Intel HD 400)`,
      ``,
      message.trim(),
    ].join('\n');
    setSubmittedText(report);
  }

  async function copyReport() {
    if (!submittedText) return;
    try {
      await navigator.clipboard.writeText(submittedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-5 lg:px-8 py-14 space-y-12">
      <div className="space-y-3 border-b border-[#16203B] pb-8">
        <p className="text-xs text-[#278BFF]">Troubleshooting &amp; Issue Reporting</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F4F6FF]">Support &amp; Contact</h1>
        <p className="text-sm sm:text-base text-[#AAB3CC] leading-relaxed max-w-2xl">
          Common Live USB troubleshooting steps and a local report generator formatted for GitHub
          Issues (no data is transmitted by this website).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 space-y-4">
          <h2 className="text-xl font-semibold text-[#F4F6FF]">Common Questions</h2>
          {[
            {
              q: 'Black screen after booting Live USB on Intel HD 400?',
              a: 'Reboot, press F12, and choose KEDAR OS Live Mode (Safe Graphics / nomodeset).',
            },
            {
              q: 'Why does the Download page say "ISO BUILD NOT READY"?',
              a: 'Because we refuse to serve fake or unverified ISOs. The button activates only after a real built ISO passes validation and checksum generation.',
            },
            {
              q: 'Can this damage my existing PrimeOS 0.6.1 installation?',
              a: 'No. Live USB mode never writes to or formats your internal 32 GB eMMC. Unplug the USB and reboot to return to PrimeOS.',
            },
            {
              q: 'Where do I open a bug report or track releases?',
              a: 'Open an issue directly on github.com/biswash122/Kedar-os/issues.',
            },
          ].map((faq) => (
            <div key={faq.q} className="border-b border-[#16203B] pb-4">
              <h3 className="text-sm font-semibold text-[#F4F6FF]">{faq.q}</h3>
              <p className="text-xs text-[#AAB3CC] mt-1.5 leading-relaxed">{faq.a}</p>
            </div>
          ))}
          <a
            href={KEDAR_BRAND.repoIssuesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#278BFF] hover:text-[#B15CFF]"
          >
            <span>Open GitHub Issues</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="lg:col-span-6 border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[#F4F6FF]">Prepare a Support Report</h2>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="sup-name" className="block text-xs text-[#AAB3CC] mb-1.5">
                Name (optional)
              </label>
              <input
                id="sup-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg bg-[#080B18] border border-[#1E2B4D] px-3 py-2 text-sm text-[#F4F6FF] focus:outline-none focus:border-[#278BFF]"
              />
            </div>
            <div>
              <label htmlFor="sup-email" className="block text-xs text-[#AAB3CC] mb-1.5">
                Email address
              </label>
              <input
                id="sup-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg bg-[#080B18] border border-[#1E2B4D] px-3 py-2 text-sm text-[#F4F6FF] focus:outline-none focus:border-[#278BFF]"
              />
            </div>
            <div>
              <label htmlFor="sup-topic" className="block text-xs text-[#AAB3CC] mb-1.5">
                Topic
              </label>
              <select
                id="sup-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-lg bg-[#080B18] border border-[#1E2B4D] px-3 py-2 text-sm text-[#F4F6FF] focus:outline-none focus:border-[#278BFF]"
              >
                <option>Hardware Boot / UEFI</option>
                <option>Graphics / Intel HD 400</option>
                <option>Roblox Compatibility</option>
                <option>KEDAR Store / F-Droid</option>
                <option>General Feedback</option>
              </select>
            </div>
            <div>
              <label htmlFor="sup-msg" className="block text-xs text-[#AAB3CC] mb-1.5">
                Details
              </label>
              <textarea
                id="sup-msg"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-lg bg-[#080B18] border border-[#1E2B4D] px-3 py-2 text-sm text-[#F4F6FF] focus:outline-none focus:border-[#278BFF]"
              />
            </div>
            {error && <p className="text-xs text-rose-400">{error}</p>}
            <button
              type="submit"
              className="w-full py-2.5 text-sm font-medium text-[#F4F6FF] bg-[#278BFF] rounded-lg hover:bg-[#1E7AE8] transition-colors"
            >
              Generate Report for GitHub Issues
            </button>
          </form>

          {submittedText && (
            <div className="space-y-2.5 pt-3 border-t border-[#16203B]">
              <p className="text-xs text-emerald-400">
                Report generated locally. Copy or download it to attach on GitHub Issues.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={copyReport}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F4F6FF] bg-[#131C36] border border-[#24335C] rounded-md hover:border-[#278BFF]"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  onClick={() => triggerTextDownload('kedar-os-support-report.txt', submittedText)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F4F6FF] bg-[#131C36] border border-[#24335C] rounded-md hover:border-[#278BFF]"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Download .txt</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-5 lg:px-8 py-14 space-y-8">
      <div className="space-y-3 border-b border-[#16203B] pb-8">
        <p className="text-xs text-[#278BFF]">Effective December 2026</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F4F6FF]">Privacy Policy</h1>
      </div>

      <div className="space-y-6 text-sm text-[#CFD6EA] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#F4F6FF]">Website Data Collection</h2>
          <p className="text-[#AAB3CC]">
            This official KEDAR OS website does not use advertising trackers, analytics cookies, or
            third-party profiling scripts. Any wallpaper selection, favorite mark, or test register
            note you save is stored locally inside your browser&apos;s <code className="font-mono">localStorage</code> and
            never leaves your device.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#F4F6FF]">KEDAR Store &amp; Native Apps</h2>
          <p className="text-[#AAB3CC]">
            KEDAR Store (<code className="font-mono">com.kedar.store</code>) connects only over HTTPS
            to the official F-Droid repository when you explicitly press Sync or download an app.
            KEDAR Gaming Center (<code className="font-mono">com.kedar.gamingcenter</code>) stores
            diagnostic logs strictly on your local device unless you choose to share them.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#F4F6FF]">Third-Party Services</h2>
          <p className="text-[#AAB3CC]">
            If you visit GitHub, F-Droid, or install third-party software such as the official
            Roblox application, those services operate under their own respective privacy policies.
          </p>
        </section>
      </div>
    </div>
  );
}
