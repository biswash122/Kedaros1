import { useState } from 'react';
import { Check, ChevronRight, Copy, RotateCcw, ShieldAlert, Terminal } from 'lucide-react';
import { ProjectStatus, StageStep, WORKFLOW_STAGES } from '../data/projectSpec';

export interface ParsedInspectionData {
  sha256?: string;
  fileSize?: string;
  ramTotalMb?: string;
  ramAvailMb?: string;
  storageAvail?: string;
  kernelLine?: string;
  toolsFound: string[];
  toolsMissing: string[];
  androidRelease?: string;
  rawOutputs: Record<string, string>;
  stageStatuses: Record<string, ProjectStatus>;
}

interface Props {
  inspection: ParsedInspectionData;
  onUpdateInspection: (next: ParsedInspectionData) => void;
}

function parseOutputForStage(stageId: string, text: string, current: ParsedInspectionData): ParsedInspectionData {
  const next: ParsedInspectionData = {
    ...current,
    toolsFound: [...current.toolsFound],
    toolsMissing: [...current.toolsMissing],
    rawOutputs: { ...current.rawOutputs, [stageId]: text },
    stageStatuses: { ...current.stageStatuses },
  };

  const trimmed = text.trim();
  if (!trimmed) {
    next.stageStatuses[stageId] = 'NOT STARTED';
    return next;
  }

  if (stageId === 'stage-1') {
    const hashMatch = trimmed.match(/\b[a-fA-F0-9]{64}\b/);
    if (hashMatch) {
      next.sha256 = hashMatch[0].toLowerCase();
      next.stageStatuses[stageId] = 'VERIFIED';
    } else if (/no such file|not found|error/i.test(trimmed)) {
      next.stageStatuses[stageId] = 'FAILED';
    } else {
      next.stageStatuses[stageId] = 'IN PROGRESS';
    }
  } else if (stageId === 'stage-2') {
    const sizeMatch = trimmed.match(/\b(\d+(?:\.\d+)?[GMK]i?B?)\b/i);
    if (sizeMatch && /bliss|\.iso/i.test(trimmed)) {
      next.fileSize = sizeMatch[1];
      next.stageStatuses[stageId] = 'VERIFIED';
    } else if (/no such file|error/i.test(trimmed)) {
      next.stageStatuses[stageId] = 'FAILED';
    } else {
      next.stageStatuses[stageId] = 'IN PROGRESS';
    }
  } else if (stageId === 'stage-3') {
    const memMatch = trimmed.match(/Mem:\s+(\d+)\s+\d+\s+(\d+)/i);
    if (memMatch) {
      next.ramTotalMb = memMatch[1];
      next.ramAvailMb = memMatch[2];
    }
    const dfMatch = trimmed.match(/\S+\s+\S+\s+\S+\s+(\S+)\s+\d+%\s+\//);
    if (dfMatch) {
      next.storageAvail = dfMatch[1];
    }
    next.stageStatuses[stageId] = memMatch || dfMatch ? 'VERIFIED' : 'IN PROGRESS';
  } else if (stageId === 'stage-4') {
    if (/linux/i.test(trimmed)) {
      next.kernelLine = trimmed.split('\n')[0].trim();
      next.stageStatuses[stageId] = 'VERIFIED';
    } else {
      next.stageStatuses[stageId] = 'IN PROGRESS';
    }
  } else if (stageId === 'stage-5') {
    const found: string[] = [];
    const missing: string[] = [];
    trimmed.split('\n').forEach((line) => {
      const mFound = line.match(/^\s*([a-z0-9_.-]+):\s*FOUND/i);
      const mMissing = line.match(/^\s*([a-z0-9_.-]+):\s*MISSING/i);
      if (mFound) found.push(mFound[1]);
      if (mMissing) missing.push(mMissing[1]);
    });
    if (found.length > 0 || missing.length > 0) {
      next.toolsFound = found;
      next.toolsMissing = missing;
      next.stageStatuses[stageId] = 'VERIFIED';
    } else {
      next.stageStatuses[stageId] = 'IN PROGRESS';
    }
  } else if (stageId === 'stage-6') {
    if (/error|permission denied|cannot/i.test(trimmed)) {
      next.stageStatuses[stageId] = 'FAILED';
    } else {
      next.stageStatuses[stageId] = 'VERIFIED';
    }
  }

  const releaseMatch = trimmed.match(/ro\.build\.version\.release=([^\s]+)/i);
  if (releaseMatch) {
    next.androidRelease = releaseMatch[1];
  }

  return next;
}

export function StageInspector({ inspection, onUpdateInspection }: Props) {
  const [activeStageId, setActiveStageId] = useState<string>('stage-1');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<string>(inspection.rawOutputs['stage-1'] || '');

  const activeStage: StageStep =
    WORKFLOW_STAGES.find((s) => s.id === activeStageId) || WORKFLOW_STAGES[0];
  const currentStatus: ProjectStatus = inspection.stageStatuses[activeStage.id] || activeStage.status;

  function selectStage(stage: StageStep) {
    setActiveStageId(stage.id);
    setDraft(inspection.rawOutputs[stage.id] || '');
  }

  async function copyCommand(stage: StageStep) {
    try {
      await navigator.clipboard.writeText(stage.command);
      setCopiedId(stage.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard API may be blocked in some contexts
    }
  }

  function handleAnalyze() {
    const updated = parseOutputForStage(activeStage.id, draft, inspection);
    onUpdateInspection(updated);
  }

  function handleClearAll() {
    setDraft('');
    onUpdateInspection({
      toolsFound: [],
      toolsMissing: [],
      rawOutputs: {},
      stageStatuses: {},
    });
  }

  return (
    <div className="space-y-8">
      {/* Header row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#1A2542] pb-6">
        <div>
          <p className="text-xs text-[#AAB3CC] mb-1.5">Guided Local Inspection · One Command at a Time</p>
          <h2 className="text-2xl lg:text-3xl font-semibold text-[#F4F6FF]">
            Terminal Inspection Workflow
          </h2>
          <p className="text-sm text-[#AAB3CC] mt-2 max-w-2xl">
            Run one safe read-only command in your PrimeOS 0.6.1 terminal, paste the exact output below,
            and the parser records real facts locally. No results are ever guessed.
          </p>
        </div>
        <button
          onClick={handleClearAll}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#AAB3CC] border border-[#1E2B4D] rounded-lg hover:text-[#F4F6FF] hover:border-[#2E4170] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Inspection Logs
        </button>
      </div>

      {/* Main split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Stage rail */}
        <div className="lg:col-span-4 border border-[#1A2542] bg-[#0D1326] rounded-xl divide-y divide-[#16203B]">
          {WORKFLOW_STAGES.map((stage) => {
            const st = inspection.stageStatuses[stage.id] || stage.status;
            const active = stage.id === activeStage.id;
            return (
              <button
                key={stage.id}
                onClick={() => selectStage(stage)}
                className={`w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 transition-colors ${
                  active ? 'bg-[#131C36] text-[#F4F6FF]' : 'text-[#AAB3CC] hover:bg-[#101830] hover:text-[#F4F6FF]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-[#8C98BA] tabular-nums">
                    <span>Stage {stage.stageNumber}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        st === 'VERIFIED'
                          ? 'text-emerald-400'
                          : st === 'FAILED'
                            ? 'text-rose-400'
                            : st === 'IN PROGRESS'
                              ? 'text-[#278BFF]'
                              : 'text-[#8C98BA]'
                      }
                    >
                      {st}
                    </span>
                  </div>
                  <div className="text-sm font-medium mt-0.5 truncate">{stage.title}</div>
                </div>
                <ChevronRight className={`w-4 h-4 shrink-0 ${active ? 'text-[#278BFF]' : 'text-[#4F5D82]'}`} />
              </button>
            );
          })}
        </div>

        {/* Active stage detail */}
        <div className="lg:col-span-8 space-y-6">
          <div className="border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs text-[#AAB3CC] tabular-nums">
                  Stage {activeStage.stageNumber} of {WORKFLOW_STAGES.length}
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span
                    className={
                      currentStatus === 'VERIFIED'
                        ? 'text-emerald-400'
                        : currentStatus === 'FAILED'
                          ? 'text-rose-400'
                          : currentStatus === 'IN PROGRESS'
                            ? 'text-[#278BFF]'
                            : 'text-[#AAB3CC]'
                    }
                  >
                    {currentStatus}
                  </span>
                </div>
                <h3 className="text-xl font-semibold text-[#F4F6FF] mt-1">{activeStage.title}</h3>
              </div>
            </div>

            <p className="text-sm text-[#CFD6EA] leading-relaxed">{activeStage.goal}</p>

            {/* Command block */}
            <div className="bg-[#080B18] border border-[#1E2B4D] rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#16203B] text-xs text-[#AAB3CC]">
                <span className="inline-flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5 text-[#278BFF]" />
                  Single Terminal Command
                </span>
                <button
                  onClick={() => copyCommand(activeStage)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#F4F6FF] bg-[#131C36] border border-[#24335C] rounded-md hover:border-[#278BFF] transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedId === activeStage.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Command
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 text-xs font-mono text-[#F4F6FF] overflow-x-auto leading-relaxed select-all whitespace-pre-wrap break-all">
                {activeStage.command}
              </pre>
            </div>

            {/* Plain-English explanation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1 text-sm">
              <div>
                <h4 className="text-xs font-semibold text-[#F4F6FF] mb-1.5">What this command does</h4>
                <p className="text-[#AAB3CC] leading-relaxed">{activeStage.explanation}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-[#F4F6FF] mb-1.5">What to expect</h4>
                <p className="text-[#AAB3CC] leading-relaxed">{activeStage.whatToExpect}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-xs text-[#AAB3CC] border-t border-[#16203B] pt-4">
              <ShieldAlert className="w-4 h-4 text-[#278BFF] shrink-0 mt-0.5" />
              <span>{activeStage.safetyNote}</span>
            </div>
          </div>

          {/* Output parser input */}
          <div className="border border-[#1A2542] bg-[#0D1326] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h4 className="text-sm font-semibold text-[#F4F6FF]">Paste Your Terminal Output</h4>
              <span className="text-xs text-[#8C98BA]">Saved locally in your browser</span>
            </div>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={5}
              placeholder={`Paste the exact output from Stage ${activeStage.stageNumber} here...`}
              className="w-full rounded-lg bg-[#080B18] border border-[#1E2B4D] px-3.5 py-2.5 text-xs font-mono text-[#F4F6FF] placeholder-[#5B698F] focus:outline-none focus:border-[#278BFF]"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={handleAnalyze}
                className="px-4 py-2 text-xs font-medium text-[#F4F6FF] bg-[#278BFF] rounded-lg hover:bg-[#1E7AE8] transition-colors whitespace-nowrap shrink-0"
              >
                Parse & Record Output
              </button>
              {activeStage.stageNumber < WORKFLOW_STAGES.length && (
                <button
                  onClick={() => selectStage(WORKFLOW_STAGES[activeStage.stageNumber])}
                  className="text-xs text-[#AAB3CC] hover:text-[#F4F6FF] transition-colors whitespace-nowrap shrink-0"
                >
                  Move to Stage {activeStage.stageNumber + 1} →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recorded facts summary table */}
      <div className="border border-[#1A2542] bg-[#0D1326] rounded-xl p-6">
        <h3 className="text-sm font-semibold text-[#F4F6FF] mb-4">Recorded Real Evidence</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-8 text-xs">
          <FactRow label="Source ISO SHA-256" value={inspection.sha256} mono />
          <FactRow label="Verified ISO Size" value={inspection.fileSize} />
          <FactRow
            label="PrimeOS RAM (Avail / Total)"
            value={
              inspection.ramTotalMb
                ? `${inspection.ramAvailMb || '?'} MB / ${inspection.ramTotalMb} MB`
                : undefined
            }
          />
          <FactRow label="Free Storage (/storage/emulated/0)" value={inspection.storageAvail} />
          <FactRow label="Active Kernel (uname -a)" value={inspection.kernelLine} mono />
          <FactRow
            label="Detected Android Version"
            value={inspection.androidRelease ? `Android ${inspection.androidRelease}` : undefined}
          />
        </div>
        {(inspection.toolsFound.length > 0 || inspection.toolsMissing.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5 pt-5 border-t border-[#16203B] text-xs">
            <div>
              <span className="text-emerald-400 font-medium">Found Tools</span>
              <p className="font-mono text-[#CFD6EA] mt-1">
                {inspection.toolsFound.length > 0 ? inspection.toolsFound.join(', ') : 'None recorded yet'}
              </p>
            </div>
            <div>
              <span className="text-amber-400 font-medium">Missing Tools (need Linux host)</span>
              <p className="font-mono text-[#CFD6EA] mt-1">
                {inspection.toolsMissing.length > 0 ? inspection.toolsMissing.join(', ') : 'None recorded yet'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function FactRow({ label, value, mono }: { label: string; value?: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <div className="text-[#8C98BA] mb-1">{label}</div>
      <div
        className={`truncate ${value ? 'text-[#F4F6FF]' : 'text-[#5B698F]'} ${
          mono ? 'font-mono tabular-nums' : 'tabular-nums'
        }`}
        title={value || 'Not yet inspected'}
      >
        {value || 'Not yet verified'}
      </div>
    </div>
  );
}
