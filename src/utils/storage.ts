import { BibleLanguage, VerseAnalysis } from '../types/bible';

export interface SavedVerseItem {
  bookId: string;
  chapter: number;
  verse: number;
  endVerse?: number;
  language: BibleLanguage;
  translationId: string;
  translationName: string;
  text: string;
  savedAt: number;
}

const FAVORITES_KEY = 'resubiblia-favorites-v1';
const HISTORY_KEY = 'resubiblia-history-v1';
const ANALYSIS_CACHE_KEY = 'resubiblia-analysis-cache-v1';

const MAX_HISTORY_ITEMS = 12;
const MAX_FAVORITE_ITEMS = 50;
const MAX_CACHED_ANALYSES = 60;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota exceeded or unavailable
  }
}

export function getVerseKey(
  item: Pick<SavedVerseItem, 'bookId' | 'chapter' | 'verse' | 'endVerse'>
): string {
  const rangePart =
    item.endVerse && item.endVerse > item.verse
      ? `${item.verse}-${item.endVerse}`
      : String(item.verse);
  return `${item.bookId}:${item.chapter}:${rangePart}`;
}

export function formatVerseRefRange(verse: number, endVerse?: number): string {
  return endVerse && endVerse > verse ? `${verse}–${endVerse}` : String(verse);
}

export function loadFavorites(): SavedVerseItem[] {
  return readJson<SavedVerseItem[]>(FAVORITES_KEY, []);
}

export function saveFavorites(items: SavedVerseItem[]): void {
  writeJson(FAVORITES_KEY, items.slice(0, MAX_FAVORITE_ITEMS));
}

export function loadHistory(): SavedVerseItem[] {
  return readJson<SavedVerseItem[]>(HISTORY_KEY, []);
}

export function saveHistory(items: SavedVerseItem[]): void {
  writeJson(HISTORY_KEY, items.slice(0, MAX_HISTORY_ITEMS));
}

interface StoredAnalysisEntry {
  analysis: VerseAnalysis;
  savedAt: number;
}

export function loadCachedAnalysis(cacheKey: string): VerseAnalysis | null {
  const cache = readJson<Record<string, StoredAnalysisEntry>>(ANALYSIS_CACHE_KEY, {});
  return cache[cacheKey]?.analysis ?? null;
}

export function storeCachedAnalysis(cacheKey: string, analysis: VerseAnalysis): void {
  const cache = readJson<Record<string, StoredAnalysisEntry>>(ANALYSIS_CACHE_KEY, {});
  cache[cacheKey] = { analysis, savedAt: Date.now() };

  const entries = Object.entries(cache);
  if (entries.length > MAX_CACHED_ANALYSES) {
    entries.sort((a, b) => b[1].savedAt - a[1].savedAt);
    const trimmed = Object.fromEntries(entries.slice(0, MAX_CACHED_ANALYSES));
    writeJson(ANALYSIS_CACHE_KEY, trimmed);
    return;
  }

  writeJson(ANALYSIS_CACHE_KEY, cache);
}
