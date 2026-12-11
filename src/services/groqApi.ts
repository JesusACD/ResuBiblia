import { BibleLanguage, VerseAnalysis } from '../types/bible';
import { ApiError, BibleApiErrorCode } from './bibleApi';
import { loadCachedAnalysis, storeCachedAnalysis } from '../utils/storage';

const analysisCache = new Map<string, VerseAnalysis>();

export function buildAnalysisCacheKey(
  bookId: string,
  chapter: number,
  verse: number,
  language: BibleLanguage
): string {
  return `${language}:${bookId.trim().toUpperCase()}:${chapter}:${verse}`;
}

export function getCachedVerseAnalysis(
  bookId: string,
  chapter: number,
  verse: number,
  language: BibleLanguage
): VerseAnalysis | null {
  const cacheKey = buildAnalysisCacheKey(bookId, chapter, verse, language);
  const mem = analysisCache.get(cacheKey);
  if (mem) return mem;

  const persisted = loadCachedAnalysis(cacheKey);
  if (persisted) {
    analysisCache.set(cacheKey, persisted);
    return persisted;
  }

  return null;
}

export function clearAnalysisCache(): void {
  analysisCache.clear();
}

export async function getVerseAnalysis(
  bookId: string,
  book: string,
  chapter: number,
  verse: number,
  text: string,
  language: BibleLanguage,
  signal?: AbortSignal
): Promise<VerseAnalysis> {
  const normalizedBookId = bookId.trim().toUpperCase();
  const cacheKey = buildAnalysisCacheKey(normalizedBookId, chapter, verse, language);
  const cached = getCachedVerseAnalysis(normalizedBookId, chapter, verse, language);
  if (cached) {
    return cached;
  }

  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      bookId: normalizedBookId,
      book,
      chapter,
      verse,
      text,
      language,
    }),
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
      errorBody.code ?? (response.status === 503 ? 'CONFIG_ERROR' : 'UPSTREAM_ERROR');

    throw new ApiError(
      errorBody.error || 'Failed to get verse analysis.',
      code,
      response.status
    );
  }

  const data = (await response.json()) as VerseAnalysis;
  analysisCache.set(cacheKey, data);
  storeCachedAnalysis(cacheKey, data);
  return data;
}
