import { BibleLanguage } from '../types/bible';

export type VerseImageThemeId = 'indigo' | 'parchment' | 'emerald' | 'sunset';
export type VerseImageFormat = 'square' | 'story';

export interface VerseImageTheme {
  id: VerseImageThemeId;
  gradientStops: [string, string, string];
  textColor: string;
  mutedColor: string;
  accentColor: string;
  quoteColor: string;
  cardBorderColor: string;
  swatchClass: string;
}

export const VERSE_IMAGE_THEMES: VerseImageTheme[] = [
  {
    id: 'indigo',
    gradientStops: ['#0f172a', '#1e1b4b', '#312e81'],
    textColor: '#f8fafc',
    mutedColor: '#cbd5e1',
    accentColor: '#818cf8',
    quoteColor: 'rgba(129, 140, 248, 0.28)',
    cardBorderColor: 'rgba(148, 163, 184, 0.22)',
    swatchClass: 'from-slate-900 via-indigo-950 to-indigo-800',
  },
  {
    id: 'parchment',
    gradientStops: ['#fffdf9', '#f8f2e7', '#efe4d2'],
    textColor: '#1e293b',
    mutedColor: '#64748b',
    accentColor: '#b45309',
    quoteColor: 'rgba(180, 83, 9, 0.16)',
    cardBorderColor: 'rgba(180, 83, 9, 0.22)',
    swatchClass: 'from-amber-50 via-orange-50 to-amber-100',
  },
  {
    id: 'emerald',
    gradientStops: ['#022c22', '#064e3b', '#0f172a'],
    textColor: '#f0fdf4',
    mutedColor: '#a7f3d0',
    accentColor: '#34d399',
    quoteColor: 'rgba(52, 211, 153, 0.24)',
    cardBorderColor: 'rgba(167, 243, 208, 0.22)',
    swatchClass: 'from-emerald-950 via-emerald-900 to-slate-900',
  },
  {
    id: 'sunset',
    gradientStops: ['#2e1065', '#6b21a8', '#9d174d'],
    textColor: '#fdf4ff',
    mutedColor: '#f5d0fe',
    accentColor: '#f472b6',
    quoteColor: 'rgba(244, 114, 182, 0.26)',
    cardBorderColor: 'rgba(245, 208, 254, 0.24)',
    swatchClass: 'from-purple-950 via-purple-800 to-pink-800',
  },
];

export interface RenderVerseImageOptions {
  text: string;
  reference: string;
  versionName: string;
  language: BibleLanguage;
  themeId: VerseImageThemeId;
  format: VerseImageFormat;
}

export function wrapTextLines(
  text: string,
  maxWidth: number,
  measureWidth: (candidate: string) => number
): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  // Languages without ASCII spaces (like Chinese) split by character when needed
  const hasSpaces = cleaned.includes(' ');
  const tokens = hasSpaces ? cleaned.split(' ') : Array.from(cleaned);
  const joiner = hasSpaces ? ' ' : '';

  const lines: string[] = [];
  let current = '';

  for (const token of tokens) {
    const candidate = current ? `${current}${joiner}${token}` : token;
    if (measureWidth(candidate) <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = token;
    }
  }

  if (current) {
    lines.push(current);
  }

  return lines;
}

export function renderVerseCardToCanvas(
  canvas: HTMLCanvasElement,
  options: RenderVerseImageOptions
): void {
  const width = 1080;
  const height = options.format === 'story' ? 1920 : 1080;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const theme =
    VERSE_IMAGE_THEMES.find((t) => t.id === options.themeId) ?? VERSE_IMAGE_THEMES[0];

  // Background gradient
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, theme.gradientStops[0]);
  gradient.addColorStop(0.55, theme.gradientStops[1]);
  gradient.addColorStop(1, theme.gradientStops[2]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative glow circle
  const glow = ctx.createRadialGradient(
    width * 0.82,
    height * 0.18,
    40,
    width * 0.82,
    height * 0.18,
    width * 0.6
  );
  glow.addColorStop(0, theme.quoteColor);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Outer editorial frame
  const margin = 68;
  ctx.strokeStyle = theme.cardBorderColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(margin, margin, width - margin * 2, height - margin * 2, 36);
  ctx.stroke();

  // Compute adaptive font size so short and long passages both fit comfortably
  const paddingX = 128;
  const maxTextWidth = width - paddingX * 2;
  const maxTextHeight = height - (options.format === 'story' ? 680 : 420);
  const quotedText =
    options.language === 'zh'
      ? `「${options.text}」`
      : options.language === 'ar'
        ? `«${options.text}»`
        : `“${options.text}”`;

  let fontSize = options.format === 'story' ? 54 : 48;
  let lines: string[] = [];
  let lineHeight = fontSize * 1.48;

  ctx.direction = options.language === 'ar' ? 'rtl' : 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  while (fontSize >= 24) {
    ctx.font = `500 ${fontSize}px Georgia, "Times New Roman", serif`;
    lineHeight = fontSize * 1.48;
    lines = wrapTextLines(quotedText, maxTextWidth, (s) => ctx.measureText(s).width);
    if (lines.length * lineHeight <= maxTextHeight) {
      break;
    }
    fontSize -= 2;
  }

  const totalTextHeight = lines.length * lineHeight;
  const blockCenterY = height * 0.46;
  const startY = blockCenterY - totalTextHeight / 2 + lineHeight / 2;

  // Decorative accent bar above text
  ctx.fillStyle = theme.accentColor;
  ctx.beginPath();
  ctx.roundRect(width / 2 - 42, startY - lineHeight * 0.9 - 32, 84, 6, 3);
  ctx.fill();

  // Passage text
  ctx.fillStyle = theme.textColor;
  ctx.font = `500 ${fontSize}px Georgia, "Times New Roman", serif`;
  lines.forEach((line, index) => {
    ctx.fillText(line, width / 2, startY + index * lineHeight);
  });

  // Reference & version
  const refY = startY + totalTextHeight + 48;
  ctx.fillStyle = theme.accentColor;
  ctx.font = `700 34px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.fillText(options.reference, width / 2, refY);

  ctx.fillStyle = theme.mutedColor;
  ctx.font = `500 24px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.fillText(options.versionName, width / 2, refY + 42);

  // Footer brand mark
  ctx.direction = 'ltr';
  ctx.fillStyle = theme.mutedColor;
  ctx.globalAlpha = 0.72;
  ctx.font = `600 22px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.fillText('ResuBiblia', width / 2, height - margin - 46);
  ctx.globalAlpha = 1;
}
