import { describe, expect, it } from 'vitest';
import { parseBibleReference } from './parseReference';

describe('parseBibleReference', () => {
  it('parses references in Spanish, English, Portuguese, Arabic, and Chinese', () => {
    expect(parseBibleReference('Juan 3:16')).toEqual({
      bookId: 'JHN',
      chapter: 3,
      verse: 16,
    });
    expect(parseBibleReference('Génesis 1:1')).toEqual({
      bookId: 'GEN',
      chapter: 1,
      verse: 1,
    });
    expect(parseBibleReference('Genesis 1:1')).toEqual({
      bookId: 'GEN',
      chapter: 1,
      verse: 1,
    });
    expect(parseBibleReference('João 3:16')).toEqual({
      bookId: 'JHN',
      chapter: 3,
      verse: 16,
    });
    expect(parseBibleReference('يوحنا 3:16')).toEqual({
      bookId: 'JHN',
      chapter: 3,
      verse: 16,
    });
    expect(parseBibleReference('约翰福音 3:16')).toEqual({
      bookId: 'JHN',
      chapter: 3,
      verse: 16,
    });
  });

  it('supports common abbreviations, numbered books, accents omitted, and space separators', () => {
    expect(parseBibleReference('1 corintios 13:4')).toEqual({
      bookId: '1CO',
      chapter: 13,
      verse: 4,
    });
    expect(parseBibleReference('sal 23 1')).toEqual({
      bookId: 'PSA',
      chapter: 23,
      verse: 1,
    });
    expect(parseBibleReference('Rom. 8:28')).toEqual({
      bookId: 'ROM',
      chapter: 8,
      verse: 28,
    });
  });

  it('supports verse ranges with hyphen or en-dash and rejects invalid ranges', () => {
    expect(parseBibleReference('Juan 3:16-18')).toEqual({
      bookId: 'JHN',
      chapter: 3,
      verse: 16,
      endVerse: 18,
    });
    expect(parseBibleReference('Salmos 23:1–6')).toEqual({
      bookId: 'PSA',
      chapter: 23,
      verse: 1,
      endVerse: 6,
    });
    expect(parseBibleReference('Rom 8:28-28')).toEqual({
      bookId: 'ROM',
      chapter: 8,
      verse: 28,
      endVerse: undefined,
    });
    expect(parseBibleReference('Juan 3:18-16')).toBeNull();
    expect(parseBibleReference('Salmos 119:1-30')).toBeNull();
  });

  it('returns null for invalid books or chapters out of range', () => {
    expect(parseBibleReference('LibroInventado 1:1')).toBeNull();
    expect(parseBibleReference('Judas 5:1')).toBeNull();
    expect(parseBibleReference('Juan 3')).toBeNull();
    expect(parseBibleReference('')).toBeNull();
  });
});
