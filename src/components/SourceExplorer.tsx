import { useState } from 'react';
import { Check, Copy, Download, FileCode, Folder, Package } from 'lucide-react';
import {
  buildWorkspaceBundleScript,
  GENERATED_OS_FILES,
  GeneratedOSFile,
  triggerTextDownload,
} from '../data/osFiles';

const CATEGORIES: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'All Files' },
  { id: 'scripts', label: 'Scripts' },
  { id: 'gaming-center', label: 'Gaming Center' },
  { id: 'launcher', label: 'Launcher' },
  { id: 'boot', label: 'Boot' },
  { id: 'configuration', label: 'Config' },
  { id: 'documentation', label: 'Docs' },
];

export function SourceExplorer() {
  const [category, setCategory] = useState<string>('all');
  const [selectedPath, setSelectedPath] = useState<string>(GENERATED_OS_FILES[0].path);
  const [copied, setCopied] = useState(false);

  const filtered =
    category === 'all'
      ? GENERATED_OS_FILES
      : GENERATED_OS_FILES.filter((f) => f.category === category);

  const activeFile: GeneratedOSFile =
    GENERATED_OS_FILES.find((f) => f.path === selectedPath) || filtered[0] || GENERATED_OS_FILES[0];

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard may be unavailable
    }
  }

  function handleDownloadFile() {
    const baseName = activeFile.path.split('/').pop() || 'kedar-file.txt';
    triggerTextDownload(baseName, activeFile.content);
  }

  function handleDownloadBundle() {
    const bundle = buildWorkspaceBundleScript();
    triggerTextDownload('create_kedar_os_workspace.sh', bundle, 'text/x-shellscript;charset=utf-8');
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#1A2542] pb-6">
        <div>
          <p className="text-xs text-[#AAB3CC] mb-1.5">
            {GENERATED_OS_FILES.length} Real Project Files · Status: GENERATED (Not Built Yet)
          </p>
          <h2 className="text-2xl lg:text-3xl font-semibold text-[#F4F6FF]">
            Source Project & Build Scripts
          </h2>
          <p className="text-sm text-[#AAB3CC] mt-2 max-w-2xl">
            Inspect every generated bash script, Kotlin Android source file for{' '}
            <span className="font-mono text-[#F4F6FF]">com.kedar.gamingcenter</span>, dock config,
            boot descriptor, and guide. Download a single script that rebuilds the entire{' '}
            <span className="font-mono text-[#F4F6FF]">KEDAR-OS/</span> tree on PrimeOS or Linux.
          </p>
        </div>

        <button
          onClick={handleDownloadBundle}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#F4F6FF] bg-[#278BFF] rounded-lg hover:bg-[#1E7AE8] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          <Package className="w-4 h-4" />
          Download Full Workspace Script
        </button>
      </div>

      {/* Category filter bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategory(cat.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              category === cat.id
                ? 'bg-[#1A2648] text-[#F4F6FF]'
                : 'text-[#AAB3CC] hover:text-[#F4F6FF]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* File explorer split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 border border-[#1A2542] bg-[#0D1326] rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#16203B] flex items-center gap-2 text-xs text-[#AAB3CC]">
            <Folder className="w-3.5 h-3.5 text-[#278BFF]" />
            <span className="font-mono">KEDAR-OS/</span>
          </div>
          <div className="divide-y divide-[#16203B] max-h-[520px] overflow-y-auto">
            {filtered.map((file) => {
              const isSelected = file.path === activeFile.path;
              return (
                <button
                  key={file.path}
                  onClick={() => setSelectedPath(file.path)}
                  className={`w-full text-left px-4 py-3 transition-colors ${
                    isSelected
                      ? 'bg-[#131C36] text-[#F4F6FF]'
                      : 'text-[#AAB3CC] hover:bg-[#101830] hover:text-[#F4F6FF]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-mono truncate">
                    <FileCode className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-[#278BFF]' : 'text-[#5B698F]'}`} />
                    <span className="truncate">{file.path}</span>
                  </div>
                  <p className="text-[11px] text-[#8C98BA] mt-1 line-clamp-1 pl-5.5">
                    {file.summary}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-8 border border-[#1A2542] bg-[#0D1326] rounded-xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#16203B]">
            <div className="min-w-0">
              <div className="text-xs font-mono text-[#F4F6FF] truncate">{activeFile.path}</div>
              <div className="text-[11px] text-[#8C98BA] mt-0.5">{activeFile.summary}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F4F6FF] bg-[#131C36] border border-[#24335C] rounded-md hover:border-[#278BFF] transition-colors whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </>
                )}
              </button>
              <button
                onClick={handleDownloadFile}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F4F6FF] bg-[#131C36] border border-[#24335C] rounded-md hover:border-[#873CFF] transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
            </div>
          </div>
          <pre className="p-5 bg-[#080B18] text-xs font-mono text-[#DCE2F5] overflow-x-auto max-h-[520px] leading-relaxed">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
