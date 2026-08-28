/**
 * カラーテーマ。
 *
 * ドットえは 4かいちょうの グレースケール (しろ / うすいはい / こいはい / くろ)
 * で つくられています。
 * ここで それを CSS の --c0 〜 --c3 に ぬりかえます。
 *
 * テーマを ふやしたいときは src/style.css に
 *   html[data-theme='なまえ'] { --c0: ...; }
 * を たして、THEME_NAMES に なまえを たしてください。
 */

export type Rgb = [number, number, number];

export const THEME_NAMES = ['gb', 'gray', 'pocket', 'amber'] as const;
export type ThemeName = (typeof THEME_NAMES)[number];

export const THEME_LABELS: Record<ThemeName, string> = {
  gb: 'えきしょう',
  gray: 'モノクロ',
  pocket: 'ポケット',
  amber: 'アンバー',
};

const STORAGE_KEY = 'harumon.theme';

let currentTheme: ThemeName = 'gb';

export function getTheme(): ThemeName {
  return currentTheme;
}

/** ほぞんされた テーマを よみこんで <html> に あてる */
export function initTheme(): void {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch {
    saved = null;
  }
  if (saved && (THEME_NAMES as readonly string[]).includes(saved)) {
    currentTheme = saved as ThemeName;
  }
  document.documentElement.dataset.theme = currentTheme;
}

/** テーマを かえる。がぞうを ぬりなおすため ページを よみなおします */
export function setTheme(name: ThemeName): void {
  currentTheme = name;
  document.documentElement.dataset.theme = name;
  try {
    localStorage.setItem(STORAGE_KEY, name);
  } catch {
    /* つかえなくても ゲームは うごく */
  }
}

/** いま CSS に せっていされている 4しょくを とりだす */
export function readPalette(): Rgb[] {
  const cs = getComputedStyle(document.documentElement);
  const out: Rgb[] = [];
  for (let i = 0; i < 4; i++) {
    const raw = cs.getPropertyValue(`--c${i}`).trim();
    out.push(parseColor(raw) ?? [255 - i * 85, 255 - i * 85, 255 - i * 85]);
  }
  return out;
}

/** Phaser で つかう 0xRRGGBB */
export function paletteNumbers(): number[] {
  return readPalette().map(([r, g, b]) => (r << 16) | (g << 8) | b);
}

export function paletteCss(): string[] {
  return readPalette().map(([r, g, b]) => `rgb(${r},${g},${b})`);
}

export function parseColor(v: string): Rgb | null {
  const hex = v.replace('#', '');
  if (/^[0-9a-fA-F]{6}$/.test(hex)) {
    return [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
    ];
  }
  const m = v.match(/rgba?\(([^)]+)\)/);
  if (m) {
    const p = m[1].split(',').map((s) => parseInt(s.trim(), 10));
    if (p.length >= 3) return [p[0], p[1], p[2]];
  }
  return null;
}

/**
 * グレースケールの あかるさ (0-255) を 0..3 の かいちょうばんごうに かえる。
 * 255 -> 0 (あかるい) / 0 -> 3 (くらい)
 */
export function toneIndex(luma: number): number {
  const t = Math.round((255 - luma) / 85);
  return Math.min(3, Math.max(0, t));
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('がぞうを よみこめません: ' + url));
    img.src = url;
  });
}

/**
 * PNG を よみこみ、4かいちょうを いまのテーマの いろに おきかえた
 * データURL を かえす。Phaser には この データURL を わたします。
 */
export async function recolorImage(url: string): Promise<string> {
  const img = await loadImage(url);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return url;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, 0);

  const pal = readPalette();
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const px = data.data;
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] === 0) continue;
    const luma = (px[i] * 299 + px[i + 1] * 587 + px[i + 2] * 114) / 1000;
    const [r, g, b] = pal[toneIndex(luma)];
    px[i] = r;
    px[i + 1] = g;
    px[i + 2] = b;
  }
  ctx.putImageData(data, 0, 0);
  return canvas.toDataURL('image/png');
}
