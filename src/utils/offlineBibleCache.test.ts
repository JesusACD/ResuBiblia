import { beforeEach, describe, expect, it } from 'vitest';
import {
  loadOfflineChapter,
  loadOfflineVerse,
  storeOfflineChapter,
  storeOfflineVerse,
} from './offlineBibleCache';
import type { BibleChapter, BibleVerse } from '../types/bible';

class MemoryStorage {
  private map = new Map<string, string>();
  getItem(key: string) {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.map.set(key, value);
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
  clear() {
    this.map.clear();
  }
}

describe('offlineBibleCache', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: new MemoryStorage(),
      configurable: true,
    });
  });

  it('stores and retrieves verses for offline reading', () => {
    const sample: BibleVerse = {
      bookId: 'JHN',
      book: 'Juan',
      chapter: 3,
      verse: 16,
      totalVerses: 36,
      text: 'Porque de tal manera amó Dios al mundo...',
      language: 'es',
      translationId: 'spa_r09',
      translationName: 'Reina-Valera 1909',
    };

    storeOfflineVerse('es:spa_r09:JHN:3:16', sample);
    expect(loadOfflineVerse('es:spa_r09:JHN:3:16')).toEqual(sample);
    expect(loadOfflineVerse('es:spa_r09:JHN:3:17')).toBeNull();
  });

  it('stores and retrieves chapters for offline reading', () => {
    const chapter: BibleChapter = {
      bookId: 'PSA',
      book: 'Salmos',
      chapter: 23,
      totalVerses: 6,
      verses: [{ number: 1, text: 'Jehová es mi pastor; nada me faltará.' }],
      language: 'es',
      translationId: 'spa_r09',
      translationName: 'Reina-Valera 1909',
    };

    storeOfflineChapter('es:spa_r09:PSA:23', chapter);
    expect(loadOfflineChapter('es:spa_r09:PSA:23')).toEqual(chapter);
  });
});
