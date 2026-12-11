export type BibleLanguage = 'en' | 'es' | 'pt' | 'ar' | 'zh';
export type AnalysisMode = 'simple' | 'deep';
export type SceneArtStyle = 'painting' | 'watercolor' | 'cinematic' | 'engraving';
export type SceneScope = 'chapter' | 'passage';

export interface VerseSceneResult {
  imageDataUrl: string;
  caption: string;
  style: SceneArtStyle;
  scope: SceneScope;
  provider: 'cloudflare' | 'pollinations';
}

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

export interface VerseEntry {
  number: number;
  text: string;
}

export interface BibleVerse {
  bookId: string;
  book: string;
  chapter: number;
  verse: number;
  endVerse?: number;
  totalVerses: number;
  text: string;
  verses?: VerseEntry[];
  language: BibleLanguage;
  translationId: string;
  translationName: string;
}

export interface BibleChapter {
  bookId: string;
  book: string;
  chapter: number;
  totalVerses: number;
  verses: VerseEntry[];
  language: BibleLanguage;
  translationId: string;
  translationName: string;
}

export interface RelatedPassage {
  bookId: string;
  chapter: number;
  verse: number;
  endVerse?: number;
  reason: string;
}

export interface PassageEraCard {
  speaker: string;
  audience: string;
  era: string;
  location: string;
  relatedPassages: RelatedPassage[];
}

export interface VerseAnalysis {
  summary: string;
  explanation: {
    historical: string;
    cultural: string;
    practical: string;
  };
  eraCard?: PassageEraCard;
}

export interface SearchFormData {
  bookId: string;
  chapter: number;
  verse: number;
  endVerse?: number;
  language: BibleLanguage;
  translationId: string;
}
