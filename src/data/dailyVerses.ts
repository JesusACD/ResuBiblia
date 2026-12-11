export interface DailyVerseRef {
  bookId: string;
  chapter: number;
  verse: number;
  endVerse?: number;
}

export const dailyVerseCatalog: DailyVerseRef[] = [
  { bookId: 'JHN', chapter: 3, verse: 16 },
  { bookId: 'PSA', chapter: 23, verse: 1 },
  { bookId: 'PHP', chapter: 4, verse: 13 },
  { bookId: 'PRO', chapter: 3, verse: 5, endVerse: 6 },
  { bookId: 'ROM', chapter: 8, verse: 28 },
  { bookId: 'JOS', chapter: 1, verse: 9 },
  { bookId: 'ISA', chapter: 41, verse: 10 },
  { bookId: 'JER', chapter: 29, verse: 11 },
  { bookId: 'MAT', chapter: 11, verse: 28 },
  { bookId: 'PSA', chapter: 46, verse: 1 },
  { bookId: 'ROM', chapter: 12, verse: 2 },
  { bookId: 'PHP', chapter: 4, verse: 6, endVerse: 7 },
  { bookId: '1CO', chapter: 13, verse: 4, endVerse: 5 },
  { bookId: 'PSA', chapter: 119, verse: 105 },
  { bookId: 'GAL', chapter: 5, verse: 22, endVerse: 23 },
  { bookId: 'HEB', chapter: 11, verse: 1 },
  { bookId: '2TI', chapter: 1, verse: 7 },
  { bookId: 'PSA', chapter: 27, verse: 1 },
  { bookId: 'ISA', chapter: 40, verse: 31 },
  { bookId: 'MAT', chapter: 6, verse: 33 },
  { bookId: 'ROM', chapter: 15, verse: 13 },
  { bookId: 'PSA', chapter: 37, verse: 4 },
  { bookId: 'JHN', chapter: 14, verse: 6 },
  { bookId: '1PE', chapter: 5, verse: 7 },
  { bookId: 'EPH', chapter: 2, verse: 8, endVerse: 9 },
  { bookId: 'PSA', chapter: 91, verse: 1, endVerse: 2 },
  { bookId: 'MIC', chapter: 6, verse: 8 },
  { bookId: 'COL', chapter: 3, verse: 23 },
  { bookId: 'JAS', chapter: 1, verse: 5 },
  { bookId: 'LAM', chapter: 3, verse: 22, endVerse: 23 },
  { bookId: 'NUM', chapter: 6, verse: 24, endVerse: 26 },
];

export function getDayOfYearKey(date: Date = new Date()): number {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const startOfYear = Date.UTC(year, 0, 1);
  const currentDay = Date.UTC(year, month, day);
  const dayOfYear = Math.floor((currentDay - startOfYear) / 86_400_000);
  return year * 366 + dayOfYear;
}

export function getDailyVerse(date: Date = new Date()): DailyVerseRef {
  const index = Math.abs(getDayOfYearKey(date)) % dailyVerseCatalog.length;
  return dailyVerseCatalog[index];
}
