import { describe, expect, it } from 'vitest';
import { bibleBooksById } from './books';
import { dailyVerseCatalog, getDailyVerse } from './dailyVerses';

describe('dailyVerses catalog', () => {
  it('contains only valid USFM book IDs and chapter/verse bounds', () => {
    expect(dailyVerseCatalog.length).toBeGreaterThanOrEqual(28);
    for (const item of dailyVerseCatalog) {
      const book = bibleBooksById[item.bookId];
      expect(book, `Unknown book ${item.bookId}`).toBeDefined();
      expect(item.chapter).toBeGreaterThanOrEqual(1);
      expect(item.chapter).toBeLessThanOrEqual(book.chapters);
      expect(item.verse).toBeGreaterThanOrEqual(1);
      if (item.endVerse !== undefined) {
        expect(item.endVerse).toBeGreaterThan(item.verse);
      }
    }
  });

  it('returns deterministic verse for a given date and rotates across consecutive days', () => {
    const day1 = new Date(2026, 11, 11);
    const day1Again = new Date(2026, 11, 11, 23, 59);
    const day2 = new Date(2026, 11, 12);

    expect(getDailyVerse(day1)).toEqual(getDailyVerse(day1Again));
    expect(getDailyVerse(day1)).not.toEqual(getDailyVerse(day2));
  });
});
