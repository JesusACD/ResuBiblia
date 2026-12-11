import { BibleChapter, BibleVerse } from '../types/bible';

const OFFLINE_VERSES_KEY = 'resubiblia-offline-verses-v1';
const OFFLINE_CHAPTERS_KEY = 'resubiblia-offline-chapters-v1';
const MAX_OFFLINE_VERSES = 80;
const MAX_OFFLINE_CHAPTERS = 12;

interface CacheStore<T> {
  order: string[];
  items: Record<string, T>;
}

function readStore<T>(storageKey: string): CacheStore<T> {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return { order: [], items: {} };
    const parsed = JSON.parse(raw) as Partial<CacheStore<T>>;
    if (!parsed || !Array.isArray(parsed.order) || !parsed.items || typeof parsed.items !== 'object') {
      return { order: [], items: {} };
    }
    return {
      order: parsed.order.filter((k): k is string => typeof k === 'string'),
      items: parsed.items as Record<string, T>,
    };
  } catch {
    return { order: [], items: {} };
  }
}

function writeStore<T>(storageKey: string, store: CacheStore<T>): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function upsertStoreEntry<T>(
  storageKey: string,
  key: string,
  value: T,
  maxItems: number
): void {
  const store = readStore<T>(storageKey);
  const filteredOrder = store.order.filter((existingKey) => existingKey !== key);
  filteredOrder.unshift(key);

  const nextOrder = filteredOrder.slice(0, maxItems);
  const nextItems: Record<string, T> = {};
  for (const k of nextOrder) {
    nextItems[k] = k === key ? value : store.items[k];
  }

  writeStore(storageKey, { order: nextOrder, items: nextItems });
}

export function loadOfflineVerse(cacheKey: string): BibleVerse | null {
  const store = readStore<BibleVerse>(OFFLINE_VERSES_KEY);
  return store.items[cacheKey] ?? null;
}

export function storeOfflineVerse(cacheKey: string, verse: BibleVerse): void {
  upsertStoreEntry(OFFLINE_VERSES_KEY, cacheKey, verse, MAX_OFFLINE_VERSES);
}

export function loadOfflineChapter(cacheKey: string): BibleChapter | null {
  const store = readStore<BibleChapter>(OFFLINE_CHAPTERS_KEY);
  return store.items[cacheKey] ?? null;
}

export function storeOfflineChapter(cacheKey: string, chapter: BibleChapter): void {
  upsertStoreEntry(OFFLINE_CHAPTERS_KEY, cacheKey, chapter, MAX_OFFLINE_CHAPTERS);
}
