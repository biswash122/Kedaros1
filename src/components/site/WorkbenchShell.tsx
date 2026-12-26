import { useState } from 'react';
import { ArrowLeft, CheckSquare, Code2, Cpu, Download, Terminal } from 'lucide-react';
import { buildWorkspaceBundleScript, triggerTextDownload } from '../../data/osFiles';
import { TestStatus } from '../../data/projectSpec';
import { AuditsView } from '../AuditsView';
import { SourceExplorer } from '../SourceExplorer';
import { ParsedInspectionData, StageInspector } from '../StageInspector';
import { TestRegister } from '../TestRegister';

type TabId = 'stages' | 'source' | 'audits' | 'tests';

interface Props {
  inspection: ParsedInspectionData;
  testStatuses: Record<number, TestStatus>;
  testNotes: Record<number, string>;
  onUpdateInspection: (next: ParsedInspectionData) => void;
  onUpdateStatus: (id: number, status: TestStatus) => void;
  onUpdateNote: (id: number, note: string) => void;
  onResetTests: () => void;
  onBackToSite: () => void;
}

export function WorkbenchShell({
  inspection,
  testStatuses,
  testNotes,
  onUpdateInspection,
  onUpdateStatus,
  onUpdateNote,
  onResetTests,
  onBackToSite,
}: Props) {
  const [tab, setTab] = useState<TabId>('stages');

  const tabs: Array<{ id: TabId; label: string; icon: typeof Terminal }> = [
    { id: 'stages', label: 'Stage 1–6 Inspector', icon: Terminal },
    { id: 'source', label: 'Source & Scripts', icon: Code2 },
    { id: 'audits', label: 'Hardware & Audits', icon: Cpu },
    { id: 'tests', label: 'Test Register', icon: CheckSquare },
  ];

  function exportBundle() {
    triggerTextDownload(
      'create_kedar_os_workspace.sh',
      buildWorkspaceBundleScript(),
      'text/x-shellscript;charset=utf-8'
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#16203B] pb-5">
        <div className="space-y-1">
          <button
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 text-xs text-[#278BFF] hover:text-[#B15CFF] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Official Website</span>
          </button>
          <h1 className="text-2xl font-semibold text-[#F4F6FF]">Engineering Workbench</h1>
        </div>
        <button
          onClick={exportBundle}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#F4F6FF] bg-[#131C36] border border-[#24335C] rounded-lg hover:border-[#278BFF] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Workspace Script</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#16203B] pb-3">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#1A2648] text-[#F4F6FF]'
                  : 'text-[#AAB3CC] hover:text-[#F4F6FF] hover:bg-[#101830]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {tab === 'stages' && (
        <StageInspector inspection={inspection} onUpdateInspection={onUpdateInspection} />
      )}
      {tab === 'source' && <SourceExplorer />}
      {tab === 'audits' && <AuditsView />}
      {tab === 'tests' && (
        <TestRegister
          statuses={testStatuses}
          notes={testNotes}
          onUpdateStatus={onUpdateStatus}
          onUpdateNote={onUpdateNote}
          onReset={onResetTests}
        />
      )}
    </div>
  );
}
