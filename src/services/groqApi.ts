import { AnalysisMode, BibleLanguage, VerseAnalysis } from '../types/bible';
import { ApiError, BibleApiErrorCode } from './bibleApi';
import { loadCachedAnalysis, storeCachedAnalysis } from '../utils/storage';

const analysisCache = new Map<string, VerseAnalysis>();
const ANALYSIS_MODE_STORAGE_KEY = 'resubiblia-analysis-mode';

export function loadAnalysisMode(): AnalysisMode {
  try {
    const saved = localStorage.getItem(ANALYSIS_MODE_STORAGE_KEY);
    if (saved === 'simple' || saved === 'deep') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'simple';
}

export function saveAnalysisMode(mode: AnalysisMode): void {
  try {
    localStorage.setItem(ANALYSIS_MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage errors
  }
}

export function buildAnalysisCacheKey(
  bookId: string,
  chapter: number,
  verse: number,
  language: BibleLanguage,
  endVerse?: number,
  mode: AnalysisMode = 'simple'
): string {
  const rangePart = endVerse && endVerse > verse ? `${verse}-${endVerse}` : String(verse);
  return `${language}:${mode}:${bookId.trim().toUpperCase()}:${chapter}:${rangePart}`;
}

export function getCachedVerseAnalysis(
  bookId: string,
  chapter: number,
  verse: number,
  language: BibleLanguage,
  endVerse?: number,
  mode: AnalysisMode = 'simple'
): VerseAnalysis | null {
  const normalizedBookId = bookId.trim().toUpperCase();
  const cacheKey = buildAnalysisCacheKey(
    normalizedBookId,
    chapter,
    verse,
    language,
    endVerse,
    mode
  );
  const mem = analysisCache.get(cacheKey);
  if (mem) return mem;

  const persisted = loadCachedAnalysis(cacheKey);
  if (persisted) {
    analysisCache.set(cacheKey, persisted);
    return persisted;
  }

  // Backwards compatibility for previously cached 'deep' analyses stored before modes existed
  if (mode === 'deep') {
    const rangePart = endVerse && endVerse > verse ? `${verse}-${endVerse}` : String(verse);
    const legacyKey = `${language}:${normalizedBookId}:${chapter}:${rangePart}`;
    const legacy = loadCachedAnalysis(legacyKey);
    if (legacy) {
      analysisCache.set(cacheKey, legacy);
      return legacy;
    }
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
  endVerse?: number,
  mode: AnalysisMode = 'simple',
  signal?: AbortSignal
): Promise<VerseAnalysis> {
  const normalizedBookId = bookId.trim().toUpperCase();
  const normalizedEnd = endVerse && endVerse > verse ? endVerse : undefined;
  const cacheKey = buildAnalysisCacheKey(
    normalizedBookId,
    chapter,
    verse,
    language,
    normalizedEnd,
    mode
  );
  const cached = getCachedVerseAnalysis(
    normalizedBookId,
    chapter,
    verse,
    language,
    normalizedEnd,
    mode
  );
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
      endVerse: normalizedEnd,
      text,
      language,
      mode,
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
