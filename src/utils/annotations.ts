import { BibleLanguage } from '../types/bible';

export type HighlightColor = 'gold' | 'crimson' | 'olive' | 'sapphire';

export const HIGHLIGHT_COLORS: HighlightColor[] = [
  'gold',
  'crimson',
  'olive',
  'sapphire',
];

export interface HighlightInkStyle {
  wash: string;
  chapterRow: string;
  border: string;
  dot: string;
  ring: string;
}

export const HIGHLIGHT_INK_STYLES: Record<HighlightColor, HighlightInkStyle> = {
  gold: {
    wash: 'bg-[#e8c56b]/35 dark:bg-[#d4a853]/25',
    chapterRow:
      'bg-[#e8c56b]/22 dark:bg-[#d4a853]/14 border-s-2 border-[#c9962b] dark:border-[#d4a853]',
    border: 'border-[#c9962b] dark:border-[#d4a853]',
    dot: 'bg-[#c9962b] dark:bg-[#d4a853]',
    ring: 'ring-[#c9962b] dark:ring-[#e7c985]',
  },
  crimson: {
    wash: 'bg-[#d67b72]/25 dark:bg-[#b84a45]/30',
    chapterRow:
      'bg-[#d67b72]/18 dark:bg-[#b84a45]/18 border-s-2 border-[#9e3333] dark:border-[#d46a63]',
    border: 'border-[#9e3333] dark:border-[#d46a63]',
    dot: 'bg-[#9e3333] dark:bg-[#d46a63]',
    ring: 'ring-[#9e3333] dark:ring-[#e68a83]',
  },
  olive: {
    wash: 'bg-[#8fae78]/28 dark:bg-[#6e8c58]/30',
    chapterRow:
      'bg-[#8fae78]/18 dark:bg-[#6e8c58]/18 border-s-2 border-[#5d7d47] dark:border-[#8cb372]',
    border: 'border-[#5d7d47] dark:border-[#8cb372]',
    dot: 'bg-[#5d7d47] dark:bg-[#8cb372]',
    ring: 'ring-[#5d7d47] dark:ring-[#a6cc8d]',
  },
  sapphire: {
    wash: 'bg-[#7a9ec2]/26 dark:bg-[#527ca6]/30',
    chapterRow:
      'bg-[#7a9ec2]/18 dark:bg-[#527ca6]/18 border-s-2 border-[#3b6998] dark:border-[#78a5d4]',
    border: 'border-[#3b6998] dark:border-[#78a5d4]',
    dot: 'bg-[#3b6998] dark:bg-[#78a5d4]',
    ring: 'ring-[#3b6998] dark:ring-[#9ac0e8]',
  },
};

export interface VerseAnnotation {
  bookId: string;
  chapter: number;
  verse: number;
  endVerse?: number;
  color?: HighlightColor;
  note?: string;
  snippet?: string;
  language?: BibleLanguage;
  translationId?: string;
  translationName?: string;
  updatedAt: number;
}

export type AnnotationsMap = Record<string, VerseAnnotation>;

export const ANNOTATIONS_STORAGE_KEY = 'resubiblia-annotations-v1';
const MAX_NOTE_LENGTH = 2000;
const MAX_SNIPPET_LENGTH = 180;

export function isHighlightColor(value: unknown): value is HighlightColor {
  return (
    typeof value === 'string' &&
    HIGHLIGHT_COLORS.includes(value as HighlightColor)
  );
}

export function getAnnotationKey(
  bookId: string,
  chapter: number,
  verse: number,
  endVerse?: number
): string {
  const normalizedBook = bookId.trim().toUpperCase();
  const range = endVerse && endVerse > verse ? `${verse}-${endVerse}` : String(verse);
  return `${normalizedBook}:${chapter}:${range}`;
}

function sanitizeAnnotation(raw: unknown): VerseAnnotation | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Record<string, unknown>;

  const bookId = typeof item.bookId === 'string' ? item.bookId.trim().toUpperCase() : '';
  const chapter = Number(item.chapter);
  const verse = Number(item.verse);
  const rawEnd = item.endVerse !== undefined ? Number(item.endVerse) : undefined;
  const endVerse =
    rawEnd !== undefined && Number.isInteger(rawEnd) && rawEnd > verse
      ? rawEnd
      : undefined;

  if (
    !bookId ||
    !Number.isInteger(chapter) ||
    chapter < 1 ||
    !Number.isInteger(verse) ||
    verse < 1
  ) {
    return null;
  }

  const color = isHighlightColor(item.color) ? item.color : undefined;
  const noteText =
    typeof item.note === 'string'
      ? item.note.trim().slice(0, MAX_NOTE_LENGTH)
      : '';
  const note = noteText.length > 0 ? noteText : undefined;

  if (!color && !note) {
    return null;
  }

  const snippet =
    typeof item.snippet === 'string' && item.snippet.trim()
      ? item.snippet.trim().slice(0, MAX_SNIPPET_LENGTH)
      : undefined;

  const validLanguages: BibleLanguage[] = ['en', 'es', 'pt', 'ar', 'zh'];
  const language =
    typeof item.language === 'string' &&
    validLanguages.includes(item.language as BibleLanguage)
      ? (item.language as BibleLanguage)
      : undefined;

  const translationId =
    typeof item.translationId === 'string' && item.translationId.trim()
      ? item.translationId.trim()
      : undefined;

  const translationName =
    typeof item.translationName === 'string' && item.translationName.trim()
      ? item.translationName.trim()
      : undefined;

  const updatedAt =
    typeof item.updatedAt === 'number' && Number.isFinite(item.updatedAt)
      ? item.updatedAt
      : Date.now();

  return {
    bookId,
    chapter,
    verse,
    ...(endVerse ? { endVerse } : {}),
    ...(color ? { color } : {}),
    ...(note ? { note } : {}),
    ...(snippet ? { snippet } : {}),
    ...(language ? { language } : {}),
    ...(translationId ? { translationId } : {}),
    ...(translationName ? { translationName } : {}),
    updatedAt,
  };
}

export function loadAnnotations(): AnnotationsMap {
  try {
    const raw = localStorage.getItem(ANNOTATIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};

    const result: AnnotationsMap = {};
    for (const value of Object.values(parsed as Record<string, unknown>)) {
      const clean = sanitizeAnnotation(value);
      if (clean) {
        const key = getAnnotationKey(
          clean.bookId,
          clean.chapter,
          clean.verse,
          clean.endVerse
        );
        result[key] = clean;
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function saveAnnotations(map: AnnotationsMap): void {
  try {
    localStorage.setItem(ANNOTATIONS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export interface UpsertAnnotationInput {
  bookId: string;
  chapter: number;
  verse: number;
  endVerse?: number;
  /** Pass `null` to clear color, `undefined` to keep existing color */
  color?: HighlightColor | null;
  /** Pass `null` or `""` to clear note, `undefined` to keep existing note */
  note?: string | null;
  snippet?: string;
  language?: BibleLanguage;
  translationId?: string;
  translationName?: string;
}

export function upsertAnnotation(
  map: AnnotationsMap,
  input: UpsertAnnotationInput
): AnnotationsMap {
  const normalizedBookId = input.bookId.trim().toUpperCase();
  const normalizedEnd =
    input.endVerse && input.endVerse > input.verse ? input.endVerse : undefined;
  const key = getAnnotationKey(
    normalizedBookId,
    input.chapter,
    input.verse,
    normalizedEnd
  );

  const existing = map[key];

  const nextColor =
    input.color === null
      ? undefined
      : input.color !== undefined
        ? input.color
        : existing?.color;

  const rawNextNote =
    input.note === null
      ? ''
      : input.note !== undefined
        ? input.note
        : existing?.note ?? '';
  const trimmedNote = rawNextNote.trim().slice(0, MAX_NOTE_LENGTH);
  const nextNote = trimmedNote.length > 0 ? trimmedNote : undefined;

  const nextMap = { ...map };

  if (!nextColor && !nextNote) {
    delete nextMap[key];
    return nextMap;
  }

  const snippet = (input.snippet ?? existing?.snippet ?? '')
    .trim()
    .slice(0, MAX_SNIPPET_LENGTH);

  nextMap[key] = {
    bookId: normalizedBookId,
    chapter: input.chapter,
    verse: input.verse,
    ...(normalizedEnd ? { endVerse: normalizedEnd } : {}),
    ...(nextColor ? { color: nextColor } : {}),
    ...(nextNote ? { note: nextNote } : {}),
    ...(snippet ? { snippet } : {}),
    ...(input.language ?? existing?.language
      ? { language: input.language ?? existing?.language }
      : {}),
    ...(input.translationId ?? existing?.translationId
      ? { translationId: input.translationId ?? existing?.translationId }
      : {}),
    ...(input.translationName ?? existing?.translationName
      ? { translationName: input.translationName ?? existing?.translationName }
      : {}),
    updatedAt: Date.now(),
  };

  return nextMap;
}

export function removeAnnotation(map: AnnotationsMap, key: string): AnnotationsMap {
  if (!(key in map)) return map;
  const next = { ...map };
  delete next[key];
  return next;
}

export function listAnnotations(map: AnnotationsMap): VerseAnnotation[] {
  return Object.values(map).sort((a, b) => b.updatedAt - a.updatedAt);
}

export function exportAnnotationsJson(map: AnnotationsMap): string {
  return JSON.stringify(
    {
      version: 1,
      app: 'ResuBiblia',
      exportedAt: new Date().toISOString(),
      annotations: listAnnotations(map),
    },
    null,
    2
  );
}

export function importAnnotationsJson(
  currentMap: AnnotationsMap,
  rawJson: string
): { merged: AnnotationsMap; importedCount: number } {
  const parsed = JSON.parse(rawJson) as unknown;
  let candidates: unknown[] = [];

  if (Array.isArray(parsed)) {
    candidates = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.annotations)) {
      candidates = obj.annotations;
    } else if (obj.annotations && typeof obj.annotations === 'object') {
      candidates = Object.values(obj.annotations as Record<string, unknown>);
    } else {
      throw new Error('Invalid annotations backup format');
    }
  } else {
    throw new Error('Invalid annotations backup format');
  }

  const merged: AnnotationsMap = { ...currentMap };
  let importedCount = 0;

  for (const candidate of candidates) {
    const clean = sanitizeAnnotation(candidate);
    if (!clean) continue;

    const key = getAnnotationKey(
      clean.bookId,
      clean.chapter,
      clean.verse,
      clean.endVerse
    );
    const existing = merged[key];
    if (!existing || clean.updatedAt >= existing.updatedAt) {
      merged[key] = clean;
      importedCount += 1;
    }
  }

  return { merged, importedCount };
}
