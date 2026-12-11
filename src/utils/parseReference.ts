import { bibleBookList, bibleBooksById } from '../data/books';
import { bookTranslations } from '../data/bookTranslations';
import { BibleLanguage } from '../types/bible';

export interface ParsedReference {
  bookId: string;
  chapter: number;
  verse: number;
  endVerse?: number;
}

const MAX_VERSE_RANGE = 20;

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\./g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const EXTRA_ALIASES: Record<string, string> = {
  gen: 'GEN',
  gn: 'GEN',
  exo: 'EXO',
  ex: 'EXO',
  lev: 'LEV',
  lv: 'LEV',
  num: 'NUM',
  nm: 'NUM',
  deut: 'DEU',
  dt: 'DEU',
  jos: 'JOS',
  jue: 'JDG',
  sal: 'PSA',
  ps: 'PSA',
  psa: 'PSA',
  salmo: 'PSA',
  psalm: 'PSA',
  prov: 'PRO',
  pr: 'PRO',
  ecl: 'ECC',
  cant: 'SNG',
  isa: 'ISA',
  is: 'ISA',
  jer: 'JER',
  lam: 'LAM',
  ez: 'EZK',
  eze: 'EZK',
  dan: 'DAN',
  dn: 'DAN',
  mat: 'MAT',
  mt: 'MAT',
  'san mateo': 'MAT',
  mar: 'MRK',
  mc: 'MRK',
  mrk: 'MRK',
  'san marcos': 'MRK',
  luc: 'LUK',
  lc: 'LUK',
  luk: 'LUK',
  'san lucas': 'LUK',
  jn: 'JHN',
  jhn: 'JHN',
  juan: 'JHN',
  'san juan': 'JHN',
  hch: 'ACT',
  act: 'ACT',
  rom: 'ROM',
  rm: 'ROM',
  '1 cor': '1CO',
  '1co': '1CO',
  '2 cor': '2CO',
  '2co': '2CO',
  gal: 'GAL',
  ef: 'EPH',
  eph: 'EPH',
  fil: 'PHP',
  flp: 'PHP',
  php: 'PHP',
  col: 'COL',
  '1 tes': '1TH',
  '2 tes': '2TH',
  '1 tim': '1TI',
  '2 tim': '2TI',
  heb: 'HEB',
  stg: 'JAS',
  sant: 'JAS',
  '1 ped': '1PE',
  '2 ped': '2PE',
  '1 jn': '1JN',
  '2 jn': '2JN',
  '3 jn': '3JN',
  jud: 'JUD',
  ap: 'REV',
  apoc: 'REV',
  rev: 'REV',
};

const bookLookup: Array<{ normalized: string; bookId: string }> = (() => {
  const entries = new Map<string, string>();

  for (const book of bibleBookList) {
    entries.set(normalizeText(book.id), book.id);
    entries.set(normalizeText(book.name), book.id);
  }

  for (const lang of Object.keys(bookTranslations) as BibleLanguage[]) {
    const map = bookTranslations[lang];
    for (const [bookId, translated] of Object.entries(map)) {
      entries.set(normalizeText(translated), bookId);
    }
  }

  for (const [alias, bookId] of Object.entries(EXTRA_ALIASES)) {
    entries.set(normalizeText(alias), bookId);
  }

  return Array.from(entries.entries())
    .map(([normalized, bookId]) => ({ normalized, bookId }))
    .sort((a, b) => b.normalized.length - a.normalized.length);
})();

export function parseBibleReference(rawInput: string): ParsedReference | null {
  const cleaned = rawInput.trim();
  if (!cleaned) return null;

  // Match "<book> <chapter>:<verse>" or "<book> <chapter>:<verse>-<endVerse>"
  const match = cleaned.match(/^(.+?)\s+(\d+)\s*[:.,\s]\s*(\d+)(?:\s*[-–—]\s*(\d+))?$/);
  if (!match) return null;

  const bookQuery = normalizeText(match[1]);
  const chapter = Number.parseInt(match[2], 10);
  const verse = Number.parseInt(match[3], 10);
  const rawEndVerse = match[4] ? Number.parseInt(match[4], 10) : undefined;

  if (
    !bookQuery ||
    !Number.isInteger(chapter) ||
    chapter < 1 ||
    !Number.isInteger(verse) ||
    verse < 1
  ) {
    return null;
  }

  if (rawEndVerse !== undefined) {
    if (
      !Number.isInteger(rawEndVerse) ||
      rawEndVerse < verse ||
      rawEndVerse - verse + 1 > MAX_VERSE_RANGE
    ) {
      return null;
    }
  }

  const exact = bookLookup.find((entry) => entry.normalized === bookQuery);
  const matchedBookId =
    exact?.bookId ??
    (bookQuery.length >= 3
      ? bookLookup.find((entry) => entry.normalized.startsWith(bookQuery))?.bookId
      : undefined);

  if (!matchedBookId) return null;

  const bookMeta = bibleBooksById[matchedBookId];
  if (!bookMeta || chapter > bookMeta.chapters) {
    return null;
  }

  return {
    bookId: matchedBookId,
    chapter,
    verse,
    endVerse: rawEndVerse && rawEndVerse > verse ? rawEndVerse : undefined,
  };
}
