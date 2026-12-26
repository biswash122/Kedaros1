import { useEffect, useRef, useState } from 'react';
import { KEDAR_BRAND } from '../data/projectSpec';
import { resolveAssetUrl } from '../data/releaseInfo';
import { renderProceduralWallpaper, WallpaperItem } from '../data/wallpapers';

export function KedarEmblem({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="KEDAR Crown and K Emblem"
    >
      <defs>
        <linearGradient id="kedarCrownGrad" x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#278BFF" />
          <stop offset="52%" stopColor="#F4F6FF" />
          <stop offset="100%" stopColor="#873CFF" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="12" fill="#0D1326" />
      <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="11.25" stroke="#1E2B4D" strokeWidth="1.5" />
      <path
        d="M17 24L14 11L24 17.5L32 8L40 17.5L50 11L47 24H17Z"
        stroke="url(#kedarCrownGrad)"
        strokeWidth="2.4"
        strokeLinejoin="round"
        fill="#101A35"
      />
      <path
        d="M21 29H28V39.5L39.5 29H48L35 41.5L48.5 55H39.5L28 43.5V55H21V29Z"
        fill="url(#kedarCrownGrad)"
      />
    </svg>
  );
}

export function KedarLogoImage({ className = 'w-12 h-12 rounded-xl' }: { className?: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <KedarEmblem size={48} className={className} />;
  }

  return (
    <img
      src={resolveAssetUrl(KEDAR_BRAND.logoPath)}
      alt="KEDAR OS Crown and K emblem"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover bg-[#080B18] ${className}`}
    />
  );
}

export function WallpaperPreview({
  wallpaper,
  fit = 'cover',
  className = '',
  width = 640,
  height = 360,
}: {
  wallpaper: WallpaperItem;
  fit?: 'cover' | 'contain' | 'center';
  className?: string;
  width?: number;
  height?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
    if (wallpaper.source.type === 'procedural' && canvasRef.current) {
      renderProceduralWallpaper(canvasRef.current, wallpaper.source.variant, width, height);
    }
  }, [wallpaper, width, height]);

  const fitClass =
    fit === 'contain'
      ? 'object-contain bg-[#060913]'
      : fit === 'center'
        ? 'object-none object-center bg-[#060913]'
        : 'object-cover';

  if (wallpaper.source.type === 'procedural') {
    return (
      <canvas
        ref={canvasRef}
        className={`w-full h-full block ${fitClass} ${className}`}
        aria-label={wallpaper.name}
      />
    );
  }

  if (imgFailed) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center bg-[#0D1326] text-[#AAB3CC] ${className}`}
      >
        <KedarEmblem size={40} className="mb-2 opacity-80" />
        <span className="text-xs">{wallpaper.name}</span>
      </div>
    );
  }

  return (
    <img
      src={resolveAssetUrl(wallpaper.source.src)}
      alt={wallpaper.name}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`w-full h-full block ${fitClass} ${className}`}
    />
  );
}
