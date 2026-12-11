import { BibleLanguage, BibleVerse } from '../types/bible';
import { getBookName } from '../data/bookTranslations';
import { getDefaultBibleVersion } from '../data/bibleVersions';

export type { BibleLanguage };
export { getBookName };

export type BibleApiErrorCode =
  | 'NOT_FOUND'
  | 'BAD_REQUEST'
  | 'CONFIG_ERROR'
  | 'UPSTREAM_ERROR';

export class ApiError extends Error {
  readonly code: BibleApiErrorCode;
  readonly status: number;

  constructor(message: string, code: BibleApiErrorCode, status: number) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

const verseCache = new Map<string, BibleVerse>();

export function clearVerseCache(): void {
  verseCache.clear();
}

export async function fetchVerse(
  bookId: string,
  chapter: number,
  verse: number,
  language: BibleLanguage = 'es',
  translationId?: string,
  signal?: AbortSignal
): Promise<BibleVerse> {
  const normalizedBookId = bookId.trim().toUpperCase();
  const resolvedTranslationId = translationId || getDefaultBibleVersion(language).id;
  const cacheKey = `${language}:${resolvedTranslationId}:${normalizedBookId}:${chapter}:${verse}`;
  const cached = verseCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const params = new URLSearchParams({
    bookId: normalizedBookId,
    chapter: String(chapter),
    verse: String(verse),
    language,
    translationId: resolvedTranslationId,
  });

  const response = await fetch(`/api/verse?${params.toString()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    let errorBody: { error?: string; code?: BibleApiErrorCode } = {};
    try {
      errorBody = (await response.json()) as {
        error?: string;
        code?: BibleApiErrorCode;
      };
    } catch {
      // Ignore non-JSON error body
    }

    const code: BibleApiErrorCode =
      errorBody.code ??
      (response.status === 404
        ? 'NOT_FOUND'
        : response.status === 503
          ? 'CONFIG_ERROR'
          : 'UPSTREAM_ERROR');

    throw new ApiError(
      errorBody.error || 'Failed to fetch Bible verse.',
      code,
      response.status
    );
  }

  const data = (await response.json()) as BibleVerse;
  verseCache.set(cacheKey, data);
  return data;
}
