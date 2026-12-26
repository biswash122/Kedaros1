export type WallpaperSource =
  | { type: 'image'; src: string }
  | { type: 'procedural'; variant: 'gaming-grid' | 'dark-minimal' | 'abstract-energy' | 'kedar-pro' | 'gaming-night' };

export interface WallpaperItem {
  id: string;
  number: string;
  name: string;
  description: string;
  tags: string[];
  source: WallpaperSource;
  accentHex: string;
}

export const WALLPAPER_RESOLUTIONS = [
  { label: '1920 × 1080', width: 1920, height: 1080, tag: 'Master FHD' },
  { label: '1600 × 900', width: 1600, height: 900, tag: 'HD+' },
  { label: '1366 × 768', width: 1366, height: 768, tag: 'Aspire R3-131T Native' },
  { label: '1280 × 720', width: 1280, height: 720, tag: 'Lightweight HD' },
] as const;

export const KEDAR_WALLPAPERS: WallpaperItem[] = [
  {
    id: 'wp-01',
    number: '01',
    name: 'KEDAR Mountain Prime',
    description: 'Central obsidian peak rising from midnight mist with illuminated electric-blue and purple horizon and clean dock zone.',
    tags: ['Hero', 'Mountain', 'Dark Dock'],
    source: { type: 'image', src: '/src/assets/images/kedar_mountain_prime_1798248191596.jpg' },
    accentHex: '#278BFF',
  },
  {
    id: 'wp-02',
    number: '02',
    name: 'Neon Valley',
    description: 'Serene alpine valley under glowing indigo and violet clouds with a calm reflective river and dark silhouettes.',
    tags: ['Landscape', 'Atmospheric'],
    source: { type: 'image', src: '/src/assets/images/kedar_neon_valley_1798248191880.jpg' },
    accentHex: '#873CFF',
  },
  {
    id: 'wp-03',
    number: '03',
    name: 'Midnight Crown',
    description: 'Brushed metallic angular crown-and-K emblem suspended against deep midnight navy with dual rim lighting.',
    tags: ['Minimal', 'Branding'],
    source: { type: 'image', src: '/src/assets/images/kedar_midnight_crown_1798248191378.jpg' },
    accentHex: '#B15CFF',
  },
  {
    id: 'wp-04',
    number: '04',
    name: 'Cyber Horizon',
    description: 'Quiet futuristic horizon grid fading toward monolithic distant structures washed in restrained blue-violet glow.',
    tags: ['Horizon', 'Grid'],
    source: { type: 'image', src: '/src/assets/images/kedar_cyber_horizon_1798248193007.jpg' },
    accentHex: '#278BFF',
  },
  {
    id: 'wp-05',
    number: '05',
    name: 'Purple Aurora',
    description: 'Flowing violet and electric-blue aurora borealis arching over jagged mountains reflected in dark alpine water.',
    tags: ['Aurora', 'Stars'],
    source: { type: 'image', src: '/src/assets/images/kedar_purple_aurora_1798248192437.jpg' },
    accentHex: '#B15CFF',
  },
  {
    id: 'wp-06',
    number: '06',
    name: 'Gaming Grid',
    description: 'Architectural dark geometric perspective lattice lit by subtle blue-to-purple radial depth and minimal crest.',
    tags: ['Geometric', 'Procedural'],
    source: { type: 'procedural', variant: 'gaming-grid' },
    accentHex: '#278BFF',
  },
  {
    id: 'wp-07',
    number: '07',
    name: 'Dark Minimal',
    description: 'Deep black-navy studio gradient with a razor-sharp central KEDAR geometric crown emblem for ultra-low distraction.',
    tags: ['OLED', 'Low RAM'],
    source: { type: 'procedural', variant: 'dark-minimal' },
    accentHex: '#873CFF',
  },
  {
    id: 'wp-08',
    number: '08',
    name: 'Abstract Energy',
    description: 'Sweeping layered electric-blue and neon-purple energy ribbons sculpted smoothly across a midnight canvas.',
    tags: ['Abstract', 'Procedural'],
    source: { type: 'procedural', variant: 'abstract-energy' },
    accentHex: '#B15CFF',
  },
  {
    id: 'wp-09',
    number: '09',
    name: 'KEDAR Pro',
    description: 'Precision metallic crown insignia framed by concentric hairline calibration rings on deep navy slate.',
    tags: ['Pro', 'Emblem'],
    source: { type: 'procedural', variant: 'kedar-pro' },
    accentHex: '#278BFF',
  },
  {
    id: 'wp-10',
    number: '10',
    name: 'Gaming Night',
    description: 'Layered futuristic night skyline silhouette bathed in atmospheric purple-blue city bounce and subtle mist.',
    tags: ['Skyline', 'Procedural'],
    source: { type: 'procedural', variant: 'gaming-night' },
    accentHex: '#873CFF',
  },
];

function drawCrownAndK(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  strokeStyle: string | CanvasGradient,
  fillStyle?: string | CanvasGradient
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Crown above K
  ctx.beginPath();
  ctx.moveTo(-66, -26);
  ctx.lineTo(-78, -90);
  ctx.lineTo(-34, -58);
  ctx.lineTo(0, -108);
  ctx.lineTo(34, -58);
  ctx.lineTo(78, -90);
  ctx.lineTo(66, -26);
  ctx.closePath();
  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }
  ctx.lineWidth = 4;
  ctx.strokeStyle = strokeStyle;
  ctx.stroke();

  // Base K letterform
  ctx.beginPath();
  ctx.moveTo(-58, -6);
  ctx.lineTo(-22, -6);
  ctx.lineTo(-22, 42);
  ctx.lineTo(28, -6);
  ctx.lineTo(72, -6);
  ctx.lineTo(14, 50);
  ctx.lineTo(74, 112);
  ctx.lineTo(26, 112);
  ctx.lineTo(-22, 62);
  ctx.lineTo(-22, 112);
  ctx.lineTo(-58, 112);
  ctx.closePath();
  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }
  ctx.stroke();

  ctx.restore();
}

export function renderProceduralWallpaper(
  canvas: HTMLCanvasElement,
  variant: 'gaming-grid' | 'dark-minimal' | 'abstract-energy' | 'kedar-pro' | 'gaming-night',
  width: number,
  height: number
) {
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const s = width / 1920;

  // Base canvas
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#060913');
  bg.addColorStop(0.55, '#080B18');
  bg.addColorStop(1, '#101A35');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  if (variant === 'gaming-grid') {
    const glow = ctx.createRadialGradient(width * 0.5, height * 0.42, 40 * s, width * 0.5, height * 0.42, width * 0.58);
    glow.addColorStop(0, 'rgba(39, 139, 255, 0.24)');
    glow.addColorStop(0.45, 'rgba(135, 60, 255, 0.14)');
    glow.addColorStop(1, 'rgba(8, 11, 24, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Subtle geometric isometric grid
    ctx.strokeStyle = 'rgba(39, 139, 255, 0.12)';
    ctx.lineWidth = Math.max(1, 1.5 * s);
    const step = 88 * s;
    for (let x = -height; x < width + height; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, height * 0.45);
      ctx.lineTo(x + height * 0.55, height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, height * 0.45);
      ctx.lineTo(x - height * 0.55, height);
      ctx.stroke();
    }

    // Horizon rule
    const hor = ctx.createLinearGradient(0, 0, width, 0);
    hor.addColorStop(0, 'rgba(39,139,255,0)');
    hor.addColorStop(0.5, 'rgba(177,92,255,0.65)');
    hor.addColorStop(1, 'rgba(39,139,255,0)');
    ctx.fillStyle = hor;
    ctx.fillRect(0, height * 0.45, width, Math.max(1.5, 2 * s));

    // Minimalist crest
    const metalGrad = ctx.createLinearGradient(width * 0.5 - 90 * s, height * 0.28, width * 0.5 + 90 * s, height * 0.48);
    metalGrad.addColorStop(0, '#278BFF');
    metalGrad.addColorStop(0.5, '#F4F6FF');
    metalGrad.addColorStop(1, '#873CFF');
    drawCrownAndK(ctx, width * 0.5, height * 0.30, 0.85 * s, metalGrad, 'rgba(16, 26, 53, 0.72)');
  }

  if (variant === 'dark-minimal') {
    const rad = ctx.createRadialGradient(width * 0.5, height * 0.5, 10 * s, width * 0.5, height * 0.5, width * 0.42);
    rad.addColorStop(0, 'rgba(26, 38, 76, 0.52)');
    rad.addColorStop(0.55, 'rgba(16, 26, 53, 0.22)');
    rad.addColorStop(1, 'rgba(5, 7, 15, 0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, width, height);

    const rim = ctx.createLinearGradient(width * 0.42, height * 0.38, width * 0.58, height * 0.62);
    rim.addColorStop(0, 'rgba(39, 139, 255, 0.85)');
    rim.addColorStop(0.5, 'rgba(244, 246, 255, 0.92)');
    rim.addColorStop(1, 'rgba(177, 92, 255, 0.85)');
    drawCrownAndK(ctx, width * 0.5, height * 0.49, 0.95 * s, rim, 'rgba(12, 18, 36, 0.95)');
  }

  if (variant === 'abstract-energy') {
    const bgGlow = ctx.createRadialGradient(width * 0.65, height * 0.35, 20 * s, width * 0.65, height * 0.35, width * 0.65);
    bgGlow.addColorStop(0, 'rgba(135, 60, 255, 0.24)');
    bgGlow.addColorStop(0.5, 'rgba(39, 139, 255, 0.14)');
    bgGlow.addColorStop(1, 'rgba(8, 11, 24, 0)');
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, width, height);

    // Flowing ribbons
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.beginPath();
      const yBase = height * (0.28 + i * 0.085);
      ctx.moveTo(-100 * s, yBase + 160 * s);
      ctx.bezierCurveTo(
        width * 0.28,
        yBase - 220 * s + i * 32 * s,
        width * 0.62,
        yBase + 260 * s - i * 28 * s,
        width + 100 * s,
        yBase - 90 * s + i * 24 * s
      );
      const rg = ctx.createLinearGradient(0, yBase, width, yBase);
      rg.addColorStop(0, 'rgba(39, 139, 255, 0)');
      rg.addColorStop(0.32, i % 2 === 0 ? 'rgba(39, 139, 255, 0.55)' : 'rgba(135, 60, 255, 0.55)');
      rg.addColorStop(0.68, i % 2 === 0 ? 'rgba(177, 92, 255, 0.62)' : 'rgba(39, 139, 255, 0.45)');
      rg.addColorStop(1, 'rgba(177, 92, 255, 0)');
      ctx.strokeStyle = rg;
      ctx.lineWidth = (28 - i * 2.5) * s;
      ctx.globalAlpha = 0.28 + i * 0.06;
      ctx.stroke();

      ctx.lineWidth = Math.max(1, 2 * s);
      ctx.globalAlpha = 0.72;
      ctx.stroke();
      ctx.restore();
    }
  }

  if (variant === 'kedar-pro') {
    const cx = width * 0.5;
    const cy = height * 0.48;
    const bgHalo = ctx.createRadialGradient(cx, cy, 40 * s, cx, cy, 620 * s);
    bgHalo.addColorStop(0, 'rgba(39, 139, 255, 0.22)');
    bgHalo.addColorStop(0.45, 'rgba(16, 26, 53, 0.35)');
    bgHalo.addColorStop(1, 'rgba(8, 11, 24, 0)');
    ctx.fillStyle = bgHalo;
    ctx.fillRect(0, 0, width, height);

    [190, 270, 360].forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r * s, 0, Math.PI * 2);
      ctx.strokeStyle = idx === 1 ? 'rgba(135, 60, 255, 0.25)' : 'rgba(39, 139, 255, 0.16)';
      ctx.lineWidth = Math.max(1, (idx === 1 ? 2 : 1.2) * s);
      ctx.stroke();
    });

    const proGrad = ctx.createLinearGradient(cx - 120 * s, cy - 120 * s, cx + 120 * s, cy + 120 * s);
    proGrad.addColorStop(0, '#F4F6FF');
    proGrad.addColorStop(0.5, '#278BFF');
    proGrad.addColorStop(1, '#B15CFF');
    drawCrownAndK(ctx, cx, cy - 10 * s, 1.35 * s, proGrad, 'rgba(16, 26, 53, 0.92)');
  }

  if (variant === 'gaming-night') {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#070A16');
    sky.addColorStop(0.52, '#101A35');
    sky.addColorStop(0.75, '#1D1840');
    sky.addColorStop(1, '#060812');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Subtle stars
    ctx.fillStyle = 'rgba(244, 246, 255, 0.5)';
    for (let i = 0; i < 90; i++) {
      const px = ((i * 197.3) % 100) / 100 * width;
      const py = ((i * 83.7) % 52) / 100 * height;
      const r = ((i % 3) + 0.6) * s;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Horizon city haze
    const haze = ctx.createRadialGradient(width * 0.5, height * 0.68, 20 * s, width * 0.5, height * 0.68, width * 0.55);
    haze.addColorStop(0, 'rgba(135, 60, 255, 0.34)');
    haze.addColorStop(0.5, 'rgba(39, 139, 255, 0.16)');
    haze.addColorStop(1, 'rgba(8, 11, 24, 0)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, width, height);

    // Layered skyscrapers
    const buildings = [
      [0.02, 0.06, 0.18], [0.09, 0.04, 0.25], [0.14, 0.07, 0.20], [0.22, 0.05, 0.31],
      [0.28, 0.08, 0.23], [0.37, 0.045, 0.34], [0.43, 0.06, 0.27], [0.50, 0.07, 0.38],
      [0.58, 0.05, 0.28], [0.64, 0.08, 0.33], [0.73, 0.055, 0.24], [0.80, 0.07, 0.29],
      [0.88, 0.045, 0.22], [0.93, 0.065, 0.17],
    ];
    const baseLine = height * 0.80;
    buildings.forEach(([xf, wf, hf], idx) => {
      const bx = xf * width;
      const bw = wf * width;
      const bh = hf * height;
      ctx.fillStyle = idx % 2 === 0 ? '#090D1C' : '#0C1226';
      ctx.fillRect(bx, baseLine - bh, bw, bh + height * 0.22);

      // Subtle rim edge
      ctx.fillStyle = idx % 3 === 0 ? 'rgba(39, 139, 255, 0.28)' : 'rgba(177, 92, 255, 0.24)';
      ctx.fillRect(bx, baseLine - bh, Math.max(1, 2 * s), bh);

      // Tiny lit window dashes
      for (let wy = baseLine - bh + 22 * s; wy < baseLine - 14 * s; wy += 20 * s) {
        if (((Math.floor(wy) + idx * 7) % 3) === 0) {
          ctx.fillStyle = idx % 2 === 0 ? 'rgba(39, 139, 255, 0.35)' : 'rgba(177, 92, 255, 0.3)';
          ctx.fillRect(bx + bw * 0.22, wy, bw * 0.18, Math.max(2, 3 * s));
          ctx.fillRect(bx + bw * 0.56, wy, bw * 0.18, Math.max(2, 3 * s));
        }
      }
    });

    // Dark dock zone scrim
    const dockScrim = ctx.createLinearGradient(0, height * 0.72, 0, height);
    dockScrim.addColorStop(0, 'rgba(8, 11, 24, 0)');
    dockScrim.addColorStop(1, 'rgba(5, 7, 15, 0.96)');
    ctx.fillStyle = dockScrim;
    ctx.fillRect(0, height * 0.72, width, height * 0.28);
  }
}

export async function exportWallpaperFile(
  wallpaper: WallpaperItem,
  width: number,
  height: number,
  format: 'image/webp' | 'image/png' = 'image/webp'
): Promise<boolean> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  if (wallpaper.source.type === 'procedural') {
    renderProceduralWallpaper(canvas, wallpaper.source.variant, width, height);
  } else {
    const rawSrc = wallpaper.source.src;
    const base = import.meta.env.BASE_URL || '/';
    const imgSrc = `${base.endsWith('/') ? base : `${base}/`}${rawSrc.startsWith('/') ? rawSrc.slice(1) : rawSrc}`;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to load wallpaper image'));
      img.src = imgSrc;
    });

    // Cover crop preserving aspect ratio
    const srcRatio = img.width / img.height;
    const dstRatio = width / height;
    let sx = 0;
    let sy = 0;
    let sw = img.width;
    let sh = img.height;
    if (srcRatio > dstRatio) {
      sw = img.height * dstRatio;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / dstRatio;
      sy = (img.height - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
  }

  return new Promise<boolean>((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          resolve(false);
          return;
        }
        const ext = format === 'image/webp' ? 'webp' : 'png';
        const filename = `kedar-os-${wallpaper.number}-${wallpaper.name.toLowerCase().replace(/\s+/g, '-')}-${width}x${height}.${ext}`;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        resolve(true);
      },
      format,
      0.92
    );
  });
}
