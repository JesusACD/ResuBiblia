import { BibleChapter, BibleLanguage, BibleVerse } from '../types/bible';
import { getBookName } from '../data/bookTranslations';
import { getDefaultBibleVersion } from '../data/bibleVersions';
import {
  loadOfflineChapter,
  loadOfflineVerse,
  storeOfflineChapter,
  storeOfflineVerse,
} from '../utils/offlineBibleCache';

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
const chapterCache = new Map<string, BibleChapter>();

export function clearVerseCache(): void {
  verseCache.clear();
  chapterCache.clear();
}

async function handleApiErrorResponse(response: Response, fallbackMessage: string): Promise<never> {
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
        : response.status === 400
          ? 'BAD_REQUEST'
          : 'UPSTREAM_ERROR');

  throw new ApiError(errorBody.error || fallbackMessage, code, response.status);
}

export async function fetchVerse(
  bookId: string,
  chapter: number,
  verse: number,
  language: BibleLanguage = 'es',
  translationId?: string,
  endVerse?: number,
  signal?: AbortSignal
): Promise<BibleVerse> {
  const normalizedBookId = bookId.trim().toUpperCase();
  const resolvedTranslationId = translationId || getDefaultBibleVersion(language).id;
  const normalizedEnd = endVerse && endVerse > verse ? endVerse : undefined;
  const rangePart = normalizedEnd ? `${verse}-${normalizedEnd}` : String(verse);
  const cacheKey = `${language}:${resolvedTranslationId}:${normalizedBookId}:${chapter}:${rangePart}`;

  const cached = verseCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const persistedOffline = loadOfflineVerse(cacheKey);
  if (persistedOffline && typeof navigator !== 'undefined' && !navigator.onLine) {
    verseCache.set(cacheKey, persistedOffline);
    return persistedOffline;
  }

  const params = new URLSearchParams({
    bookId: normalizedBookId,
    chapter: String(chapter),
    verse: String(verse),
    language,
    translationId: resolvedTranslationId,
  });
  if (normalizedEnd) {
    params.set('endVerse', String(normalizedEnd));
  }

  try {
    const response = await fetch(`/api/verse?${params.toString()}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });

    if (!response.ok) {
      if (persistedOffline) {
        verseCache.set(cacheKey, persistedOffline);
        return persistedOffline;
      }
      await handleApiErrorResponse(response, 'Failed to fetch Bible verse.');
    }

    const data = (await response.json()) as BibleVerse;
    verseCache.set(cacheKey, data);
    storeOfflineVerse(cacheKey, data);
    return data;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    if (persistedOffline) {
      verseCache.set(cacheKey, persistedOffline);
      return persistedOffline;
    }
    throw err;
  }
}

export async function fetchChapter(
  bookId: string,
  chapter: number,
  language: BibleLanguage = 'es',
  translationId?: string,
  signal?: AbortSignal
): Promise<BibleChapter> {
  const normalizedBookId = bookId.trim().toUpperCase();
  const resolvedTranslationId = translationId || getDefaultBibleVersion(language).id;
  const cacheKey = `${language}:${resolvedTranslationId}:${normalizedBookId}:${chapter}`;

  const cached = chapterCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const persistedOffline = loadOfflineChapter(cacheKey);
  if (persistedOffline && typeof navigator !== 'undefined' && !navigator.onLine) {
    chapterCache.set(cacheKey, persistedOffline);
    return persistedOffline;
  }

  const params = new URLSearchParams({
    bookId: normalizedBookId,
    chapter: String(chapter),
    language,
    translationId: resolvedTranslationId,
  });

  try {
    const response = await fetch(`/api/chapter?${params.toString()}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });

    if (!response.ok) {
      if (persistedOffline) {
        chapterCache.set(cacheKey, persistedOffline);
        return persistedOffline;
      }
      await handleApiErrorResponse(response, 'Failed to fetch Bible chapter.');
    }

    const data = (await response.json()) as BibleChapter;
    chapterCache.set(cacheKey, data);
    storeOfflineChapter(cacheKey, data);
    return data;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    if (persistedOffline) {
      chapterCache.set(cacheKey, persistedOffline);
      return persistedOffline;
    }
    throw err;
  }
}
