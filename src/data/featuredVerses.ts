export interface FeaturedVerseRef {
  bookId: string;
  chapter: number;
  verse: number;
}

export const featuredVerses: FeaturedVerseRef[] = [
  { bookId: 'JHN', chapter: 3, verse: 16 },
  { bookId: 'PSA', chapter: 23, verse: 1 },
  { bookId: 'PHP', chapter: 4, verse: 13 },
  { bookId: 'PRO', chapter: 3, verse: 5 },
  { bookId: 'ROM', chapter: 8, verse: 28 },
  { bookId: 'JOS', chapter: 1, verse: 9 },
];
