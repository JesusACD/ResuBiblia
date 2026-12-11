export type BibleLanguage = 'en' | 'es' | 'pt' | 'ar' | 'zh';

export interface BibleBook {
  id: string;
  name: string;
  chapters: number;
}

export interface BibleVersion {
  id: string;
  name: string;
  shortName: string;
}

export interface BibleVerse {
  bookId: string;
  book: string;
  chapter: number;
  verse: number;
  totalVerses: number;
  text: string;
  language: BibleLanguage;
  translationId: string;
  translationName: string;
}

export interface VerseAnalysis {
  summary: string;
  explanation: {
    historical: string;
    cultural: string;
    practical: string;
  };
}

export interface SearchFormData {
  bookId: string;
  chapter: number;
  verse: number;
  language: BibleLanguage;
  translationId: string;
}
