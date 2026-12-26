import { useState } from 'react';
import { Download, RotateCcw, Search, ShieldCheck } from 'lucide-react';
import { triggerTextDownload } from '../data/osFiles';
import { INITIAL_TEST_REGISTER, TestStatus } from '../data/projectSpec';

interface Props {
  statuses: Record<number, TestStatus>;
  notes: Record<number, string>;
  onUpdateStatus: (id: number, status: TestStatus) => void;
  onUpdateNote: (id: number, note: string) => void;
  onReset: () => void;
}

const STATUS_OPTIONS: TestStatus[] = ['NOT TESTED', 'PASS', 'FAIL', 'NOT SUPPORTED'];

export function TestRegister({ statuses, notes, onUpdateStatus, onUpdateNote, onReset }: Props) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'ALL' | TestStatus>('ALL');

  const items = INITIAL_TEST_REGISTER.filter((t) => {
    const st = statuses[t.id] || t.defaultStatus;
    const matchFilter = filter === 'ALL' || st === filter;
    const matchQuery =
      t.name.toLowerCase().includes(query.toLowerCase()) ||
      t.category.toLowerCase().includes(query.toLowerCase());
    return matchFilter && matchQuery;
  });

  const counts = INITIAL_TEST_REGISTER.reduce(
    (acc, t) => {
      const st = statuses[t.id] || t.defaultStatus;
      acc[st] = (acc[st] || 0) + 1;
      return acc;
    },
    {} as Record<TestStatus, number>
  );

  function exportMarkdownReport() {
    const lines = [
      '# KEDAR OS — Test Results Register',
      `Generated: ${new Date().toISOString()}`,
      '',
      '| # | Test | Category | Status | Notes |',
      '|---|------|----------|--------|-------|',
      ...INITIAL_TEST_REGISTER.map((t) => {
        const st = statuses[t.id] || t.defaultStatus;
        const note = (notes[t.id] ?? t.notes).replace(/\|/g, '/');
        return `| ${t.id} | ${t.name} | ${t.category} | ${st} | ${note} |`;
      }),
    ];
    triggerTextDownload('KEDAR-OS-TEST-REPORT.md', lines.join('\n'), 'text/markdown;charset=utf-8');
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#1A2542] pb-6">
        <div>
          <p className="text-xs text-[#AAB3CC] mb-1.5 tabular-nums">
            24 Verification Checks · {counts['PASS'] || 0} Pass · {counts['FAIL'] || 0} Fail ·{' '}
            {counts['NOT TESTED'] || 0} Not Tested
          </p>
          <h2 className="text-2xl lg:text-3xl font-semibold text-[#F4F6FF]">
            Test Register & Recovery Plan
          </h2>
          <p className="text-sm text-[#AAB3CC] mt-2 max-w-2xl">
            Every test starts honestly as NOT TESTED. Update statuses only after you actually run the verification on your ISO or Acer Aspire R3-131T.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={exportMarkdownReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#F4F6FF] bg-[#278BFF] rounded-lg hover:bg-[#1E7AE8] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export Report (.md)
          </button>
          <button
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#AAB3CC] border border-[#1E2B4D] rounded-lg hover:text-[#F4F6FF] transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-[#5B698F] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tests..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0D1326] border border-[#1A2542] text-xs text-[#F4F6FF] placeholder-[#5B698F] focus:outline-none focus:border-[#278BFF]"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {(['ALL', ...STATUS_OPTIONS] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filter === s ? 'bg-[#1A2648] text-[#F4F6FF]' : 'text-[#AAB3CC] hover:text-[#F4F6FF]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Register Table */}
      <div className="border border-[#1A2542] bg-[#0D1326] rounded-xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#16203B] text-[#8C98BA]">
            <tr>
              <th className="py-3 px-4 font-medium w-10">#</th>
              <th className="py-3 px-4 font-medium">Test Item</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium">Verification Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#16203B]">
            {items.map((t) => {
              const st = statuses[t.id] || t.defaultStatus;
              const note = notes[t.id] ?? t.notes;
              return (
                <tr key={t.id} className="hover:bg-[#101830]">
                  <td className="py-3 px-4 font-mono text-[#8C98BA] tabular-nums">{t.id}</td>
                  <td className="py-3 px-4 min-w-[230px]">
                    <div className="font-medium text-[#F4F6FF]">{t.name}</div>
                    <div className="text-[11px] text-[#8C98BA] mt-0.5">{t.verificationMethod}</div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <select
                      value={st}
                      onChange={(e) => onUpdateStatus(t.id, e.target.value as TestStatus)}
                      className={`rounded-md bg-[#080B18] border border-[#1E2B4D] px-2.5 py-1.5 text-xs font-medium focus:outline-none focus:border-[#278BFF] ${
                        st === 'PASS'
                          ? 'text-emerald-400'
                          : st === 'FAIL'
                            ? 'text-rose-400'
                            : st === 'NOT SUPPORTED'
                              ? 'text-amber-400'
                              : 'text-[#AAB3CC]'
                      }`}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt} className="text-[#F4F6FF]">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 min-w-[220px]">
                    <input
                      value={note}
                      onChange={(e) => onUpdateNote(t.id, e.target.value)}
                      placeholder="Record real output or note..."
                      className="w-full bg-transparent border-b border-transparent hover:border-[#24335C] focus:border-[#278BFF] focus:outline-none py-1 text-xs text-[#CFD6EA] placeholder-[#5B698F]"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Recovery Guardrails */}
      <div className="border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 flex items-start gap-4">
        <ShieldCheck className="w-5 h-5 text-[#278BFF] shrink-0 mt-0.5" />
        <div className="space-y-1.5 text-xs text-[#AAB3CC]">
          <h3 className="text-sm font-semibold text-[#F4F6FF]">Backup & Rollback Guardrails</h3>
          <p>
            Never overwrite the original Bliss OS ISO in <span className="font-mono text-[#CFD6EA]">/storage/emulated/0/Download/</span>.
            Never alter PrimeOS boot entries or internal 32 GB eMMC partitions. Always test <span className="font-mono text-[#CFD6EA]">KEDAR-OS-ULTIMATE-GAMING-EDITION.iso</span> via Live USB on your 8 GB flash drive first.
          </p>
        </div>
      </div>
    </div>
  );
}
