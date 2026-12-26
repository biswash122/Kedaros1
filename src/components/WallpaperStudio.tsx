import { useState } from 'react';
import { Check, Download, Heart, RotateCcw } from 'lucide-react';
import {
  exportWallpaperFile,
  KEDAR_WALLPAPERS,
  WALLPAPER_RESOLUTIONS,
  WallpaperItem,
} from '../data/wallpapers';
import { WallpaperPreview } from './LogoMark';

interface Props {
  selectedId: string;
  fitMode: 'cover' | 'contain' | 'center';
  favorites: string[];
  onApply: (id: string) => void;
  onChangeFit: (mode: 'cover' | 'contain' | 'center') => void;
  onToggleFavorite: (id: string) => void;
  onReset: () => void;
}

export function WallpaperStudio({
  selectedId,
  fitMode,
  favorites,
  onApply,
  onChangeFit,
  onToggleFavorite,
  onReset,
}: Props) {
  const [filterFav, setFilterFav] = useState(false);
  const [previewId, setPreviewId] = useState<string>(selectedId);
  const [resolutionIdx, setResolutionIdx] = useState<number>(2); // Default Aspire R3-131T native 1366x768
  const [format, setFormat] = useState<'image/webp' | 'image/png'>('image/webp');
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const previewWp: WallpaperItem =
    KEDAR_WALLPAPERS.find((w) => w.id === previewId) || KEDAR_WALLPAPERS[0];
  const res = WALLPAPER_RESOLUTIONS[resolutionIdx];
  const displayed = filterFav
    ? KEDAR_WALLPAPERS.filter((w) => favorites.includes(w.id))
    : KEDAR_WALLPAPERS;

  async function handleExport() {
    setExporting(true);
    setExportStatus(null);
    const ok = await exportWallpaperFile(previewWp, res.width, res.height, format);
    setExporting(false);
    setExportStatus(
      ok
        ? `Exported ${previewWp.name} (${res.width}×${res.height} ${format === 'image/webp' ? 'WebP' : 'PNG'}).`
        : 'Could not export image in this browser context.'
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#1A2542] pb-6">
        <div>
          <p className="text-xs text-[#AAB3CC] mb-1.5">10 Original Wallpapers · Multi-Resolution Export</p>
          <h2 className="text-2xl lg:text-3xl font-semibold text-[#F4F6FF]">Wallpaper Studio</h2>
          <p className="text-sm text-[#AAB3CC] mt-2 max-w-2xl">
            Preview all 10 original KEDAR OS wallpapers, apply one directly to the desktop preview,
            and export real WebP or PNG files sized for your Acer Aspire R3-131T (1366×768) or Full HD.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setFilterFav(false)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              !filterFav ? 'bg-[#1A2648] text-[#F4F6FF]' : 'text-[#AAB3CC] hover:text-[#F4F6FF]'
            }`}
          >
            All (10)
          </button>
          <button
            onClick={() => setFilterFav(true)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              filterFav ? 'bg-[#1A2648] text-[#F4F6FF]' : 'text-[#AAB3CC] hover:text-[#F4F6FF]'
            }`}
          >
            Favorites ({favorites.length})
          </button>
          <button
            onClick={() => {
              onReset();
              setPreviewId('wp-01');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#AAB3CC] border border-[#1E2B4D] rounded-md hover:text-[#F4F6FF] transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Main preview stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 relative aspect-video bg-[#060913] border border-[#1A2542] rounded-xl overflow-hidden">
          <WallpaperPreview wallpaper={previewWp} fit={fitMode} width={1280} height={720} />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/35 to-transparent flex items-end justify-between p-5">
            <div>
              <div className="text-xs text-[#CFD6EA] tabular-nums">
                Wallpaper {previewWp.number}
                <span className="mx-2" aria-hidden="true">·</span>
                {previewWp.source.type === 'image' ? 'Generated Master Artwork' : 'Procedural Vector Render'}
              </div>
              <div className="text-lg font-semibold text-[#F4F6FF] mt-0.5">{previewWp.name}</div>
            </div>
            <button
              onClick={() => onToggleFavorite(previewWp.id)}
              aria-label="Toggle favorite"
              className="p-2.5 rounded-lg bg-[#080B18]/75 border border-white/15 text-[#F4F6FF] hover:border-[#B15CFF] transition-colors"
            >
              <Heart
                className={`w-4 h-4 ${
                  favorites.includes(previewWp.id) ? 'fill-[#B15CFF] text-[#B15CFF]' : ''
                }`}
              />
            </button>
          </div>
        </div>

        {/* Controls panel */}
        <div className="lg:col-span-4 border border-[#1A2542] bg-[#0D1326] rounded-xl p-5 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-[#F4F6FF]">{previewWp.name}</h3>
              <p className="text-xs text-[#AAB3CC] mt-1.5 leading-relaxed">{previewWp.description}</p>
            </div>

            <div>
              <div className="text-xs text-[#AAB3CC] mb-2">Display Fit</div>
              <div className="grid grid-cols-3 gap-1.5 bg-[#080B18] p-1 rounded-lg border border-[#1A2542]">
                {(['cover', 'contain', 'center'] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => onChangeFit(mode)}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors capitalize ${
                      fitMode === mode
                        ? 'bg-[#1A2648] text-[#F4F6FF]'
                        : 'text-[#8C98BA] hover:text-[#F4F6FF]'
                    }`}
                  >
                    {mode === 'cover' ? 'Fill' : mode === 'contain' ? 'Fit' : 'Center'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="wp-res" className="block text-xs text-[#AAB3CC] mb-2">
                Export Resolution
              </label>
              <select
                id="wp-res"
                value={resolutionIdx}
                onChange={(e) => setResolutionIdx(Number(e.target.value))}
                className="w-full rounded-lg bg-[#080B18] border border-[#1E2B4D] px-3 py-2 text-xs text-[#F4F6FF] tabular-nums focus:outline-none focus:border-[#278BFF]"
              >
                {WALLPAPER_RESOLUTIONS.map((item, idx) => (
                  <option key={item.label} value={idx}>
                    {item.label} — {item.tag}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="text-xs text-[#AAB3CC] mb-2">Export Format</div>
              <div className="grid grid-cols-2 gap-1.5 bg-[#080B18] p-1 rounded-lg border border-[#1A2542]">
                <button
                  onClick={() => setFormat('image/webp')}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                    format === 'image/webp'
                      ? 'bg-[#1A2648] text-[#F4F6FF]'
                      : 'text-[#8C98BA] hover:text-[#F4F6FF]'
                  }`}
                >
                  WebP (Lightweight)
                </button>
                <button
                  onClick={() => setFormat('image/png')}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                    format === 'image/png'
                      ? 'bg-[#1A2648] text-[#F4F6FF]'
                      : 'text-[#8C98BA] hover:text-[#F4F6FF]'
                  }`}
                >
                  PNG (Lossless)
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              onClick={() => onApply(previewWp.id)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-[#F4F6FF] bg-[#278BFF] rounded-lg hover:bg-[#1E7AE8] transition-colors"
            >
              {selectedId === previewWp.id ? (
                <>
                  <Check className="w-4 h-4" />
                  Active on Desktop Preview
                </>
              ) : (
                'Apply to Desktop Preview'
              )}
            </button>
            <button
              onClick={handleExport}
              disabled={exporting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-[#F4F6FF] bg-[#131C36] border border-[#24335C] rounded-lg hover:border-[#873CFF] transition-colors disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              {exporting ? 'Rendering...' : `Download ${res.label}`}
            </button>
            {exportStatus && (
              <p className="text-xs text-emerald-400 text-center">{exportStatus}</p>
            )}
          </div>
        </div>
      </div>

      {/* Collection Grid */}
      {displayed.length === 0 ? (
        <div className="border border-[#1A2542] bg-[#0D1326] rounded-xl p-10 text-center">
          <p className="text-sm text-[#AAB3CC]">No favorite wallpapers saved yet.</p>
          <button
            onClick={() => setFilterFav(false)}
            className="mt-4 px-4 py-2 text-xs font-medium text-[#F4F6FF] bg-[#278BFF] rounded-lg"
          >
            Browse All 10 Wallpapers
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {displayed.map((wp) => {
            const isPreview = wp.id === previewWp.id;
            const isApplied = wp.id === selectedId;
            return (
              <button
                key={wp.id}
                onClick={() => setPreviewId(wp.id)}
                className={`group text-left rounded-xl overflow-hidden border transition-colors bg-[#0D1326] ${
                  isPreview ? 'border-[#278BFF]' : 'border-[#1A2542] hover:border-[#2E4170]'
                }`}
              >
                <div className="aspect-video w-full overflow-hidden bg-[#060913]">
                  <WallpaperPreview wallpaper={wp} fit="cover" width={480} height={270} />
                </div>
                <div className="p-3">
                  <div className="flex items-center justify-between text-[11px] text-[#8C98BA] tabular-nums">
                    <span>{wp.number}</span>
                    <span>{isApplied ? 'Active' : favorites.includes(wp.id) ? 'Saved' : ''}</span>
                  </div>
                  <div className="text-xs font-medium text-[#F4F6FF] mt-0.5 truncate">{wp.name}</div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
