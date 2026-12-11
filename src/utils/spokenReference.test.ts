import { describe, expect, it } from 'vitest';
import {
  cleanSpokenCommandPrefix,
  parseSpokenBibleReference,
} from './spokenReference';

describe('parseSpokenBibleReference', () => {
  it('parses natural Spanish spoken citations with words and connectors', () => {
    expect(parseSpokenBibleReference('Juan capítulo tres versículo dieciséis')).toEqual({
      bookId: 'JHN',
      chapter: 3,
      verse: 16,
      endVerse: undefined,
    });

    expect(parseSpokenBibleReference('léeme Salmos veintitrés del uno al cuatro')).toEqual({
      bookId: 'PSA',
      chapter: 23,
      verse: 1,
      endVerse: 4,
    });

    expect(parseSpokenBibleReference('Primera de Corintios 13 versículo 4 al 7')).toEqual({
      bookId: '1CO',
      chapter: 13,
      verse: 4,
      endVerse: 7,
    });
  });

  it('parses English and Portuguese spoken citations', () => {
    expect(parseSpokenBibleReference('read John chapter three verse sixteen')).toEqual({
      bookId: 'JHN',
      chapter: 3,
      verse: 16,
      endVerse: undefined,
    });

    expect(parseSpokenBibleReference('First Corinthians 13 verse 4 to 7')).toEqual({
      bookId: '1CO',
      chapter: 13,
      verse: 4,
      endVerse: 7,
    });

    expect(parseSpokenBibleReference('João capítulo 3 versículo 16 ao 18')).toEqual({
      bookId: 'JHN',
      chapter: 3,
      verse: 16,
      endVerse: 18,
    });
  });

  it('defaults to verse 1 when only book and chapter are spoken', () => {
    expect(parseSpokenBibleReference('Salmo veintitrés')).toEqual({
      bookId: 'PSA',
      chapter: 23,
      verse: 1,
      endVerse: undefined,
    });

    expect(parseSpokenBibleReference('Mateo capítulo 5')).toEqual({
      bookId: 'MAT',
      chapter: 5,
      verse: 1,
      endVerse: undefined,
    });
  });

  it('returns null for thematic or emotional voice queries so topic search can handle them', () => {
    expect(parseSpokenBibleReference('tengo ansiedad y miedo')).toBeNull();
    expect(cleanSpokenCommandPrefix('buscar perdón')).toBe('perdón');
  });
});
