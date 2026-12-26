import { useState } from 'react';
import {
  BASE_OS_EVALUATION,
  SERVICE_AUDIT_LIST,
  SOFTWARE_AUDIT_TEMPLATE,
  TARGET_HARDWARE,
} from '../data/projectSpec';

type AuditTab = 'hardware' | 'base' | 'software' | 'services' | 'graphics-roblox';

export function AuditsView() {
  const [tab, setTab] = useState<AuditTab>('hardware');

  return (
    <div className="space-y-8">
      <div className="border-b border-[#1A2542] pb-6">
        <p className="text-xs text-[#AAB3CC] mb-1.5">Evidence-First Engineering Specs</p>
        <h2 className="text-2xl lg:text-3xl font-semibold text-[#F4F6FF]">
          Hardware, Software & Service Audits
        </h2>
        <p className="text-sm text-[#AAB3CC] mt-2 max-w-2xl">
          Every constraint is engineered around the Acer Aspire R3-131T (2 GB DDR3L RAM, Intel HD Graphics 400).
          No fictional FPS boosts, no disabled thermal protections, no unverified compatibility claims.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            ['hardware', 'Target Hardware'],
            ['base', 'Android Base Evaluation'],
            ['software', 'Software Audit'],
            ['services', 'System Services'],
            ['graphics-roblox', 'Intel HD 400 & Roblox'],
          ] as Array<[AuditTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === id ? 'bg-[#1A2648] text-[#F4F6FF]' : 'text-[#AAB3CC] hover:text-[#F4F6FF]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'hardware' && (
        <div className="border border-[#1A2542] bg-[#0D1326] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#16203B] text-[#8C98BA]">
              <tr>
                <th className="py-3 px-4 font-medium">Component</th>
                <th className="py-3 px-4 font-medium">Exact Specification</th>
                <th className="py-3 px-4 font-medium">Design Constraint</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#16203B]">
              {TARGET_HARDWARE.map((row) => (
                <tr key={row.component} className="hover:bg-[#101830]">
                  <td className="py-3 px-4 font-medium text-[#F4F6FF] whitespace-nowrap">{row.component}</td>
                  <td className="py-3 px-4 font-mono text-[#DCE2F5] tabular-nums">{row.specification}</td>
                  <td className="py-3 px-4 text-[#AAB3CC]">{row.engineeringNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'base' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {BASE_OS_EVALUATION.map((os) => (
            <div key={os.name} className="border border-[#1A2542] bg-[#0D1326] rounded-xl p-5 space-y-3">
              <div>
                <div className="text-xs text-[#278BFF]">{os.verdict}</div>
                <h3 className="text-base font-semibold text-[#F4F6FF] mt-1">{os.name}</h3>
              </div>
              <div className="text-xs text-[#AAB3CC] space-y-1">
                <div><span className="text-[#F4F6FF]">Base:</span> {os.androidBase}</div>
                <div><span className="text-[#F4F6FF]">Kernel:</span> {os.kernel}</div>
              </div>
              <div className="border-t border-[#16203B] pt-3 text-xs space-y-1.5">
                <p className="text-emerald-400/90">Strengths: <span className="text-[#CFD6EA]">{os.pros}</span></p>
                <p className="text-amber-400/90">Risks: <span className="text-[#CFD6EA]">{os.cons}</span></p>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'software' && (
        <div className="border border-[#1A2542] bg-[#0D1326] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#16203B] text-[#8C98BA]">
              <tr>
                <th className="py-3 px-4 font-medium">Software</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium">Classification</th>
                <th className="py-3 px-4 font-medium">Guidance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#16203B]">
              {SOFTWARE_AUDIT_TEMPLATE.map((item) => (
                <tr key={item.name} className="hover:bg-[#101830]">
                  <td className="py-3 px-4 font-medium text-[#F4F6FF]">{item.name}</td>
                  <td className="py-3 px-4 text-[#AAB3CC] whitespace-nowrap">{item.category}</td>
                  <td className="py-3 px-4 whitespace-nowrap text-[#CFD6EA]">{item.classification}</td>
                  <td className="py-3 px-4 text-[#AAB3CC]">
                    <span className="text-[#F4F6FF]">{item.recommendation}</span> — {item.notes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'services' && (
        <div className="border border-[#1A2542] bg-[#0D1326] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#16203B] text-[#8C98BA]">
              <tr>
                <th className="py-3 px-4 font-medium">Service</th>
                <th className="py-3 px-4 font-medium">Class</th>
                <th className="py-3 px-4 font-medium">Risk if Disabled</th>
                <th className="py-3 px-4 font-medium">Policy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#16203B]">
              {SERVICE_AUDIT_LIST.map((svc) => (
                <tr key={svc.service} className="hover:bg-[#101830]">
                  <td className="py-3 px-4 font-medium text-[#F4F6FF]">{svc.service}</td>
                  <td className="py-3 px-4 text-[#AAB3CC] whitespace-nowrap">{svc.classification}</td>
                  <td
                    className={`py-3 px-4 font-medium whitespace-nowrap ${
                      svc.riskIfDisabled === 'Critical'
                        ? 'text-rose-400'
                        : svc.riskIfDisabled === 'High'
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                    }`}
                  >
                    {svc.riskIfDisabled}
                  </td>
                  <td className="py-3 px-4 text-[#AAB3CC]">{svc.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'graphics-roblox' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-[#F4F6FF]">Intel HD Graphics 400 (Braswell 0x22b1)</h3>
            <ul className="space-y-2.5 text-xs text-[#CFD6EA] leading-relaxed list-disc pl-4">
              <li>Confirm kernel driver <span className="font-mono">i915</span> binds to PCI device <span className="font-mono">8086:22b1</span>.</li>
              <li>Inspect Mesa version inside ISO (filename indicates <span className="font-mono">m-20.1.0-llvm90</span>, unverified).</li>
              <li>Verify OpenGL ES &amp; EGL renderer string via Android <span className="font-mono">dumpsys SurfaceFlinger</span> instead of forcing unsupported APIs.</li>
              <li>Disable expensive live blurs on 2 GB RAM; keep 1366×768 native output.</li>
            </ul>
          </div>

          <div className="border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-[#F4F6FF]">Official Roblox Android Checklist</h3>
            <ul className="space-y-2.5 text-xs text-[#CFD6EA] leading-relaxed list-disc pl-4">
              <li>Status: <span className="text-amber-400 font-medium">NOT TESTED</span>. Use official unmodified APK only.</li>
              <li>Verify actual Android API level in <span className="font-mono">build.prop</span> meets Roblox minimum requirements.</li>
              <li>Check native library ABI support (<span className="font-mono">x86_64</span> / ARM translation layer).</li>
              <li>Measure actual RAM usage while joining a world on 2 GB DDR3L with ZRAM active.</li>
              <li>Target 60 FPS is aspirational — record real frame pacing and temperatures before/after changes.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
