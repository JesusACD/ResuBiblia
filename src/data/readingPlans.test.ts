import { describe, expect, it } from 'vitest';
import { bibleBooksById } from './books';
import { READING_PLANS } from './readingPlans';

describe('readingPlans catalog', () => {
  it('contains valid USFM books, in-range chapters, and sequential day numbers for every plan', () => {
    expect(READING_PLANS.length).toBeGreaterThanOrEqual(4);

    for (const plan of READING_PLANS) {
      expect(plan.days.length).toBeGreaterThanOrEqual(7);
      plan.days.forEach((entry, idx) => {
        expect(entry.day).toBe(idx + 1);
        const book = bibleBooksById[entry.bookId];
        expect(book, `Unknown book ${entry.bookId} in plan ${plan.id}`).toBeDefined();
        expect(entry.chapter).toBeGreaterThanOrEqual(1);
        expect(entry.chapter).toBeLessThanOrEqual(book.chapters);
      });
    }
  });
});
