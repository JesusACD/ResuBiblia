import { bibleBooksById } from '../src/data/books';
import { getBookName } from '../src/data/bookTranslations';
import { resolveBibleVersion } from '../src/data/bibleVersions';
import type { BibleLanguage, BibleVerse, VerseAnalysis } from '../src/types/bible';

const HELLOAO_API_BASE_URL = 'https://bible.helloao.org/api';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';

export type ApiErrorCode = 'NOT_FOUND' | 'BAD_REQUEST' | 'CONFIG_ERROR' | 'UPSTREAM_ERROR';

export interface HandlerResult<T> {
  status: number;
  data?: T;
  error?: string;
  code?: ApiErrorCode;
}

const VALID_LANGUAGES = new Set<BibleLanguage>(['en', 'es', 'pt', 'ar', 'zh']);

export function isValidLanguage(value: unknown): value is BibleLanguage {
  return typeof value === 'string' && VALID_LANGUAGES.has(value as BibleLanguage);
}

interface HelloAoVerseEntry {
  type?: string;
  number?: number;
  content?: unknown[];
}

interface HelloAoChapterPayload {
  chapter?: {
    number?: number;
    content?: HelloAoVerseEntry[];
  };
}

interface CachedChapter {
  verses: Map<number, string>;
  totalVerses: number;
}

const MAX_CHAPTER_CACHE = 200;
const chapterCache = new Map<string, CachedChapter>();

export function clearServerChapterCache(): void {
  chapterCache.clear();
}

export function extractHelloAoVerseText(content: unknown[]): string {
  const parts: string[] = [];

  for (const item of content) {
    if (typeof item === 'string') {
      parts.push(item);
    } else if (item && typeof item === 'object') {
      const node = item as { text?: unknown; lineBreak?: unknown };
      if (typeof node.text === 'string') {
        parts.push(node.text);
      } else if (node.lineBreak === true) {
        parts.push(' ');
      }
    }
  }

  return parts
    .join(' ')
    .replace(/\s+([,.;:!?»”)\]])/g, '$1')
    .replace(/([«“([]+)\s+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseChapterVerses(payload: HelloAoChapterPayload): CachedChapter {
  const entries = payload.chapter?.content ?? [];
  const verses = new Map<number, string>();
  let totalVerses = 0;

  for (const entry of entries) {
    if (entry.type === 'verse' && typeof entry.number === 'number' && Array.isArray(entry.content)) {
      const text = extractHelloAoVerseText(entry.content);
      if (text) {
        verses.set(entry.number, text);
        if (entry.number > totalVerses) {
          totalVerses = entry.number;
        }
      }
    }
  }

  return { verses, totalVerses };
}

const languageNames: Record<BibleLanguage, string> = {
  en: 'English',
  es: 'Spanish',
  pt: 'Portuguese',
  ar: 'Arabic',
  zh: 'Simplified Chinese',
};

function buildSystemPrompt(language: BibleLanguage): string {
  return [
    `You are an expert in theology and biblical studies. Respond ONLY in ${languageNames[language]}.`,
    'Return a valid JSON object matching this exact schema without extra keys or markdown:',
    '{',
    '  "summary": "Brief, accurate summary of the verse in at most 2 sentences.",',
    '  "explanation": {',
    '    "historical": "Relevant historical context: era, author/audience, key events, and significance.",',
    '    "cultural": "Cultural, social, or literary aspects of the era that illuminate the verse.",',
    '    "practical": "Concrete, grounded practical applications for modern daily life."',
    '  }',
    '}',
  ].join('\n');
}

function asNonEmptyString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function parseVerseAnalysisJson(rawContent: string): VerseAnalysis {
  const trimmed = rawContent.trim();
  const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;

  let parsed: unknown;
  try {
    parsed = JSON.parse(candidate);
  } catch {
    throw new Error('Invalid JSON returned by AI provider');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('AI analysis response is not an object');
  }

  const record = parsed as Record<string, unknown>;
  const explanation =
    record.explanation && typeof record.explanation === 'object'
      ? (record.explanation as Record<string, unknown>)
      : record;

  const summary = asNonEmptyString(record.summary);
  const historical = asNonEmptyString(explanation.historical);
  const cultural = asNonEmptyString(explanation.cultural);
  const practical = asNonEmptyString(explanation.practical);

  if (!summary || !historical || !cultural || !practical) {
    throw new Error('AI analysis response is missing required sections');
  }

  return {
    summary,
    explanation: {
      historical,
      cultural,
      practical,
    },
  };
}

export interface FetchVerseParams {
  bookId: string;
  chapter: number;
  verse: number;
  language: BibleLanguage;
  translationId?: string;
  fetchFn?: typeof fetch;
}

export async function fetchVerseFromApi({
  bookId,
  chapter,
  verse,
  language,
  translationId,
  fetchFn = fetch,
}: FetchVerseParams): Promise<HandlerResult<BibleVerse>> {
  const normalizedBookId = bookId.trim().toUpperCase();
  const book = bibleBooksById[normalizedBookId];
  if (!book) {
    return {
      status: 400,
      code: 'BAD_REQUEST',
      error: `Invalid book identifier "${bookId}".`,
    };
  }

  if (
    !Number.isInteger(chapter) ||
    chapter < 1 ||
    chapter > book.chapters ||
    !Number.isInteger(verse) ||
    verse < 1
  ) {
    return {
      status: 400,
      code: 'BAD_REQUEST',
      error: 'Invalid chapter or verse number.',
    };
  }

  if (!isValidLanguage(language)) {
    return {
      status: 400,
      code: 'BAD_REQUEST',
      error: `Unsupported language "${String(language)}".`,
    };
  }

  const version = resolveBibleVersion(language, translationId);
  if (!version) {
    return {
      status: 400,
      code: 'BAD_REQUEST',
      error: `Unsupported translation "${String(translationId)}" for language "${language}".`,
    };
  }

  const cacheKey = `${version.id}:${normalizedBookId}:${chapter}`;
  let chapterData = fetchFn === fetch ? chapterCache.get(cacheKey) : undefined;

  if (!chapterData) {
    try {
      const response = await fetchFn(
        `${HELLOAO_API_BASE_URL}/${encodeURIComponent(version.id)}/${normalizedBookId}/${chapter}.json`,
        {
          headers: { Accept: 'application/json' },
        }
      );

      if (response.status === 404) {
        return {
          status: 404,
          code: 'NOT_FOUND',
          error: 'Chapter or verse not found. Please check the reference.',
        };
      }

      if (!response.ok) {
        return {
          status: 502,
          code: 'UPSTREAM_ERROR',
          error: `Bible API responded with status ${response.status}.`,
        };
      }

      const payload = (await response.json()) as HelloAoChapterPayload;
      chapterData = parseChapterVerses(payload);

      if (fetchFn === fetch && chapterData.verses.size > 0) {
        if (chapterCache.size >= MAX_CHAPTER_CACHE) {
          const oldestKey = chapterCache.keys().next().value;
          if (oldestKey) chapterCache.delete(oldestKey);
        }
        chapterCache.set(cacheKey, chapterData);
      }
    } catch (error) {
      console.error('Error fetching chapter from HelloAO Bible API:', error);
      return {
        status: 502,
        code: 'UPSTREAM_ERROR',
        error: 'Failed to connect to Bible API.',
      };
    }
  }

  const verseText = chapterData.verses.get(verse);
  if (!verseText) {
    return {
      status: 404,
      code: 'NOT_FOUND',
      error: 'Verse not found. Please check the reference.',
    };
  }

  return {
    status: 200,
    data: {
      bookId: normalizedBookId,
      book: getBookName(normalizedBookId, language),
      chapter,
      verse,
      totalVerses: chapterData.totalVerses,
      text: verseText,
      language,
      translationId: version.id,
      translationName: version.name,
    },
  };
}

export interface AnalyzeVerseParams {
  bookId: string;
  book?: string;
  chapter: number;
  verse: number;
  text: string;
  language: BibleLanguage;
  apiKey?: string;
  model?: string;
  fetchFn?: typeof fetch;
}

export async function fetchAnalysisFromGroq({
  bookId,
  book,
  chapter,
  verse,
  text,
  language,
  apiKey,
  model,
  fetchFn = fetch,
}: AnalyzeVerseParams): Promise<HandlerResult<VerseAnalysis>> {
  if (!apiKey) {
    return {
      status: 503,
      code: 'CONFIG_ERROR',
      error: 'GROQ_API_KEY is not configured on the server.',
    };
  }

  if (
    !isValidLanguage(language) ||
    !text.trim() ||
    !Number.isInteger(chapter) ||
    chapter < 1 ||
    !Number.isInteger(verse) ||
    verse < 1
  ) {
    return {
      status: 400,
      code: 'BAD_REQUEST',
      error: 'Invalid analysis request parameters.',
    };
  }

  const displayBook = book?.trim() || getBookName(bookId.trim().toUpperCase(), language);
  const userPrompt = `Analyze this Bible verse:\n${displayBook} ${chapter}:${verse}\n"${text.trim()}"`;

  try {
    const response = await fetchFn(GROQ_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: model?.trim() || DEFAULT_GROQ_MODEL,
        messages: [
          { role: 'system', content: buildSystemPrompt(language) },
          { role: 'user', content: userPrompt },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.5,
        max_tokens: 2000,
      }),
    });

    if (response.status === 401 || response.status === 403) {
      return {
        status: 503,
        code: 'CONFIG_ERROR',
        error: 'GROQ_API_KEY is invalid or unauthorized.',
      };
    }

    if (!response.ok) {
      return {
        status: 502,
        code: 'UPSTREAM_ERROR',
        error: `Groq API responded with status ${response.status}.`,
      };
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const content = payload.choices?.[0]?.message?.content;
    if (!content) {
      return {
        status: 502,
        code: 'UPSTREAM_ERROR',
        error: 'Groq API returned an empty response.',
      };
    }

    const analysis = parseVerseAnalysisJson(content);
    return {
      status: 200,
      data: analysis,
    };
  } catch (error) {
    console.error('Error generating verse analysis:', error);
    return {
      status: 502,
      code: 'UPSTREAM_ERROR',
      error: 'Failed to generate verse analysis.',
    };
  }
}
