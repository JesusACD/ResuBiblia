import { describe, expect, it } from 'vitest';
import { bibleBookList, bibleBooksById } from './books';
import { bookTranslations, getBookName } from './bookTranslations';
import { BibleLanguage } from '../types/bible';

describe('Bible books metadata and translations', () => {
  it('contains all 66 canonical books with unique USFM codes and valid chapter counts', () => {
    expect(bibleBookList).toHaveLength(66);
    expect(Object.keys(bibleBooksById)).toHaveLength(66);

    for (const book of bibleBookList) {
      expect(book.id).toMatch(/^[1-3]?[A-Z]{2,3}$/);
      expect(book.chapters).toBeGreaterThanOrEqual(1);
    }

    expect(bibleBooksById.PSA.chapters).toBe(150);
    expect(bibleBooksById.JUD.chapters).toBe(1);
    expect(bibleBooksById.REV.chapters).toBe(22);
  });

  it('provides non-empty translations for all 66 books in all 5 supported languages', () => {
    const languages: BibleLanguage[] = ['en', 'es', 'pt', 'ar', 'zh'];

    for (const lang of languages) {
      for (const book of bibleBookList) {
        const translated = bookTranslations[lang][book.id];
        expect(translated, `Missing ${lang} translation for ${book.id}`).toBeTruthy();
        expect(getBookName(book.id, lang)).toBe(translated);
      }
    }
  });
});
