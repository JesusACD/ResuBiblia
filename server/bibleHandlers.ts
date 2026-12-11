import { bibleBooksById } from '../src/data/books';
import { getBookName } from '../src/data/bookTranslations';
import { resolveBibleVersion } from '../src/data/bibleVersions';
import { parseBibleReference } from '../src/utils/parseReference';
import type {
  AnalysisMode,
  BibleChapter,
  BibleLanguage,
  BibleVerse,
  PassageEraCard,
  RelatedPassage,
  VerseAnalysis,
  VerseEntry,
} from '../src/types/bible';

const HELLOAO_API_BASE_URL = 'https://bible.helloao.org/api';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';
export const MAX_VERSE_RANGE_LENGTH = 20;

export type ApiErrorCode = 'NOT_FOUND' | 'BAD_REQUEST' | 'CONFIG_ERROR' | 'UPSTREAM_ERROR';

export interface HandlerResult<T> {
  status: number;
  data?: T;
  error?: string;
  code?: ApiErrorCode;
}

const VALID_LANGUAGES = new Set<BibleLanguage>(['en', 'es', 'pt', 'ar', 'zh']);
const VALID_ANALYSIS_MODES = new Set<AnalysisMode>(['simple', 'deep']);

export function isValidLanguage(value: unknown): value is BibleLanguage {
  return typeof value === 'string' && VALID_LANGUAGES.has(value as BibleLanguage);
}

export function isValidAnalysisMode(value: unknown): value is AnalysisMode {
  return typeof value === 'string' && VALID_ANALYSIS_MODES.has(value as AnalysisMode);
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
  orderedVerses: VerseEntry[];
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
  const orderedVerses: VerseEntry[] = [];
  let totalVerses = 0;

  for (const entry of entries) {
    if (entry.type === 'verse' && typeof entry.number === 'number' && Array.isArray(entry.content)) {
      const text = extractHelloAoVerseText(entry.content);
      if (text) {
        verses.set(entry.number, text);
        orderedVerses.push({ number: entry.number, text });
        if (entry.number > totalVerses) {
          totalVerses = entry.number;
        }
      }
    }
  }

  orderedVerses.sort((a, b) => a.number - b.number);
  return { verses, orderedVerses, totalVerses };
}

async function loadHelloAoChapter(
  versionId: string,
  normalizedBookId: string,
  chapter: number,
  fetchFn: typeof fetch
): Promise<HandlerResult<CachedChapter>> {
  const cacheKey = `${versionId}:${normalizedBookId}:${chapter}`;
  const cached = fetchFn === fetch ? chapterCache.get(cacheKey) : undefined;
  if (cached) {
    return { status: 200, data: cached };
  }

  try {
    const response = await fetchFn(
      `${HELLOAO_API_BASE_URL}/${encodeURIComponent(versionId)}/${normalizedBookId}/${chapter}.json`,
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
    const parsed = parseChapterVerses(payload);

    if (parsed.orderedVerses.length === 0) {
      return {
        status: 404,
        code: 'NOT_FOUND',
        error: 'Chapter content is empty or unavailable.',
      };
    }

    if (fetchFn === fetch) {
      if (chapterCache.size >= MAX_CHAPTER_CACHE) {
        const oldestKey = chapterCache.keys().next().value;
        if (oldestKey) chapterCache.delete(oldestKey);
      }
      chapterCache.set(cacheKey, parsed);
    }

    return { status: 200, data: parsed };
  } catch (error) {
    console.error('Error fetching chapter from HelloAO Bible API:', error);
    return {
      status: 502,
      code: 'UPSTREAM_ERROR',
      error: 'Failed to connect to Bible API.',
    };
  }
}

const languageNames: Record<BibleLanguage, string> = {
  en: 'English',
  es: 'Spanish',
  pt: 'Portuguese',
  ar: 'Arabic',
  zh: 'Simplified Chinese',
};

function buildSystemPrompt(language: BibleLanguage, mode: AnalysisMode): string {
  const eraCardSchemaLines = [
    '  "eraCard": {',
    '    "speaker": "Short phrase naming who is speaking or writing (e.g. Jesus of Nazareth, King David, the Apostle Paul).",',
    '    "audience": "Short phrase naming who is listening or receiving this message.",',
    '    "era": "Short phrase with the approximate historical time period (e.g. 1st century AD, around 30 AD).",',
    '    "location": "Short phrase with the place or region where it happened or was written (e.g. Jerusalem, Judea).",',
    '    "relatedPassages": [',
    '      {',
    '        "bookId": "Valid 3-letter USFM Bible code (e.g. GEN, EXO, NUM, PSA, PRO, ISA, MAT, MRK, LUK, JHN, ACT, ROM, 1CO, EPH, PHP, HEB, JAS, 1PE, 1JN, REV)",',
    '        "chapter": 1,',
    '        "verse": 1,',
    '        "endVerse": null,',
    '        "reason": "One short sentence explaining how this connected passage illuminates the current one."',
    '      }',
    '    ]',
    '  }',
  ];

  if (mode === 'simple') {
    return [
      `You are a kind, warm Bible teacher explaining Scripture to everyday people—including someone who has never studied theology or finished school. Respond ONLY in ${languageNames[language]}.`,
      'Writing rules (CRITICAL):',
      '- Use very simple, everyday words that anyone can understand on the first read.',
      '- Write short, clear sentences. Avoid academic, theological, or technical terms (like gnosticism, exegesis, soteriology, polytheism, eschatology, hermeneutics).',
      '- Whenever you mention an ancient custom, group, or Bible word, explain it right away in plain everyday language with relatable examples.',
      '- Keep the tone warm, respectful, clear, and encouraging.',
      '- In "eraCard.relatedPassages", include 2 to 3 real, closely connected Bible passages using valid 3-letter USFM bookId codes (never repeat the exact same verse being analyzed).',
      'Return a valid JSON object matching this exact schema without extra keys or markdown:',
      '{',
      '  "summary": "A very clear, plain-language summary of what the passage means in 1 to 2 short sentences.",',
      '  "explanation": {',
      '    "historical": "Simple story of when this happened, who was speaking, and what was going on, told in plain everyday words.",',
      '    "cultural": "Simple explanation of how people lived and thought back then so the passage makes sense today, without complex jargon.",',
      '    "practical": "Clear, down-to-earth advice on how an ordinary person can live this out today with family, work, worries, and neighbors."',
      '  },',
      ...eraCardSchemaLines,
      '}',
    ].join('\n');
  }

  return [
    `You are an expert in theology and biblical studies. Respond ONLY in ${languageNames[language]}.`,
    'In "eraCard.relatedPassages", include 2 to 3 real, high-value cross-references using valid 3-letter USFM bookId codes (never repeat the exact same verse being analyzed).',
    'Return a valid JSON object matching this exact schema without extra keys or markdown:',
    '{',
    '  "summary": "Brief, accurate summary of the passage in at most 2 sentences.",',
    '  "explanation": {',
    '    "historical": "Relevant historical context: era, author/audience, key events, and significance.",',
    '    "cultural": "Cultural, social, or literary aspects of the era that illuminate the passage.",',
    '    "practical": "Concrete, grounded practical applications for modern daily life."',
    '  },',
    ...eraCardSchemaLines,
    '}',
  ].join('\n');
}

function asNonEmptyString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function parseRelatedPassages(
  rawList: unknown,
  currentRef?: { bookId: string; chapter: number; verse: number }
): RelatedPassage[] {
  if (!Array.isArray(rawList)) return [];

  const results: RelatedPassage[] = [];
  const seen = new Set<string>();
  const currentKey = currentRef
    ? `${currentRef.bookId.trim().toUpperCase()}:${currentRef.chapter}:${currentRef.verse}`
    : null;

  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const entry = item as Record<string, unknown>;
    const reason = asNonEmptyString(entry.reason);
    if (!reason) continue;

    let resolvedBookId = '';
    let chapter = Number(entry.chapter);
    let verse = Number(entry.verse);
    let endVerse =
      entry.endVerse !== undefined && entry.endVerse !== null
        ? Number(entry.endVerse)
        : undefined;

    const rawBook = asNonEmptyString(entry.bookId) || asNonEmptyString(entry.book);
    const upperBook = rawBook.toUpperCase();

    if (upperBook && bibleBooksById[upperBook]) {
      resolvedBookId = upperBook;
    } else if (rawBook && Number.isInteger(chapter) && Number.isInteger(verse)) {
      const parsedFallback = parseBibleReference(
        `${rawBook} ${chapter}:${verse}${endVerse && endVerse > verse ? `-${endVerse}` : ''}`
      );
      if (parsedFallback) {
        resolvedBookId = parsedFallback.bookId;
        chapter = parsedFallback.chapter;
        verse = parsedFallback.verse;
        endVerse = parsedFallback.endVerse;
      }
    } else if (typeof entry.reference === 'string') {
      const parsedRef = parseBibleReference(entry.reference);
      if (parsedRef) {
        resolvedBookId = parsedRef.bookId;
        chapter = parsedRef.chapter;
        verse = parsedRef.verse;
        endVerse = parsedRef.endVerse;
      }
    }

    const bookMeta = bibleBooksById[resolvedBookId];
    if (
      !bookMeta ||
      !Number.isInteger(chapter) ||
      chapter < 1 ||
      chapter > bookMeta.chapters ||
      !Number.isInteger(verse) ||
      verse < 1
    ) {
      continue;
    }

    const validEndVerse =
      endVerse !== undefined &&
      Number.isInteger(endVerse) &&
      endVerse > verse &&
      endVerse - verse + 1 <= MAX_VERSE_RANGE_LENGTH
        ? endVerse
        : undefined;

    const dedupeKey = `${resolvedBookId}:${chapter}:${verse}`;
    if (dedupeKey === currentKey || seen.has(dedupeKey)) {
      continue;
    }
    seen.add(dedupeKey);

    results.push({
      bookId: resolvedBookId,
      chapter,
      verse,
      ...(validEndVerse ? { endVerse: validEndVerse } : {}),
      reason,
    });

    if (results.length >= 3) break;
  }

  return results;
}

function parseEraCard(
  raw: unknown,
  currentRef?: { bookId: string; chapter: number; verse: number }
): PassageEraCard | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const record = raw as Record<string, unknown>;

  const speaker = asNonEmptyString(record.speaker);
  const audience = asNonEmptyString(record.audience);
  const era = asNonEmptyString(record.era);
  const location = asNonEmptyString(record.location);
  const relatedPassages = parseRelatedPassages(record.relatedPassages, currentRef);

  if (!speaker && !audience && !era && !location && relatedPassages.length === 0) {
    return undefined;
  }

  return {
    speaker,
    audience,
    era,
    location,
    relatedPassages,
  };
}

export function parseVerseAnalysisJson(
  rawContent: string,
  currentRef?: { bookId: string; chapter: number; verse: number }
): VerseAnalysis {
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

  const eraCard = parseEraCard(record.eraCard, currentRef);

  return {
    summary,
    explanation: {
      historical,
      cultural,
      practical,
    },
    ...(eraCard ? { eraCard } : {}),
  };
}

export interface FetchVerseParams {
  bookId: string;
  chapter: number;
  verse: number;
  endVerse?: number;
  language: BibleLanguage;
  translationId?: string;
  fetchFn?: typeof fetch;
}

export async function fetchVerseFromApi({
  bookId,
  chapter,
  verse,
  endVerse,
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

  const normalizedEndVerse =
    endVerse !== undefined && !Number.isNaN(endVerse) ? endVerse : undefined;

  if (normalizedEndVerse !== undefined) {
    if (
      !Number.isInteger(normalizedEndVerse) ||
      normalizedEndVerse < verse ||
      normalizedEndVerse - verse + 1 > MAX_VERSE_RANGE_LENGTH
    ) {
      return {
        status: 400,
        code: 'BAD_REQUEST',
        error: `Invalid verse range. Maximum range is ${MAX_VERSE_RANGE_LENGTH} verses.`,
      };
    }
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

  const chapterResult = await loadHelloAoChapter(
    version.id,
    normalizedBookId,
    chapter,
    fetchFn
  );
  if (chapterResult.status !== 200 || !chapterResult.data) {
    return {
      status: chapterResult.status,
      code: chapterResult.code,
      error: chapterResult.error,
    };
  }

  const chapterData = chapterResult.data;
  const targetEnd = normalizedEndVerse ?? verse;
  const matchedVerses: VerseEntry[] = [];

  for (let current = verse; current <= targetEnd; current += 1) {
    const text = chapterData.verses.get(current);
    if (!text) {
      return {
        status: 404,
        code: 'NOT_FOUND',
        error: 'Verse or range not found. Please check the reference.',
      };
    }
    matchedVerses.push({ number: current, text });
  }

  const combinedText = matchedVerses.map((v) => v.text).join(' ');

  return {
    status: 200,
    data: {
      bookId: normalizedBookId,
      book: getBookName(normalizedBookId, language),
      chapter,
      verse,
      endVerse: targetEnd > verse ? targetEnd : undefined,
      totalVerses: chapterData.totalVerses,
      text: combinedText,
      verses: matchedVerses,
      language,
      translationId: version.id,
      translationName: version.name,
    },
  };
}

export interface FetchChapterParams {
  bookId: string;
  chapter: number;
  language: BibleLanguage;
  translationId?: string;
  fetchFn?: typeof fetch;
}

export async function fetchChapterFromApi({
  bookId,
  chapter,
  language,
  translationId,
  fetchFn = fetch,
}: FetchChapterParams): Promise<HandlerResult<BibleChapter>> {
  const normalizedBookId = bookId.trim().toUpperCase();
  const book = bibleBooksById[normalizedBookId];
  if (!book) {
    return {
      status: 400,
      code: 'BAD_REQUEST',
      error: `Invalid book identifier "${bookId}".`,
    };
  }

  if (!Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) {
    return {
      status: 400,
      code: 'BAD_REQUEST',
      error: 'Invalid chapter number.',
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

  const chapterResult = await loadHelloAoChapter(
    version.id,
    normalizedBookId,
    chapter,
    fetchFn
  );
  if (chapterResult.status !== 200 || !chapterResult.data) {
    return {
      status: chapterResult.status,
      code: chapterResult.code,
      error: chapterResult.error,
    };
  }

  return {
    status: 200,
    data: {
      bookId: normalizedBookId,
      book: getBookName(normalizedBookId, language),
      chapter,
      totalVerses: chapterResult.data.totalVerses,
      verses: chapterResult.data.orderedVerses,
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
  endVerse?: number;
  text: string;
  language: BibleLanguage;
  mode?: AnalysisMode;
  apiKey?: string;
  model?: string;
  fetchFn?: typeof fetch;
}

export async function fetchAnalysisFromGroq({
  bookId,
  book,
  chapter,
  verse,
  endVerse,
  text,
  language,
  mode = 'simple',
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
    !isValidAnalysisMode(mode) ||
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
  const verseRangeLabel =
    endVerse && Number.isInteger(endVerse) && endVerse > verse
      ? `${verse}-${endVerse}`
      : `${verse}`;
  const userPrompt = `Analyze this Bible passage:\n${displayBook} ${chapter}:${verseRangeLabel}\n"${text.trim()}"`;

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
          { role: 'system', content: buildSystemPrompt(language, mode) },
          { role: 'user', content: userPrompt },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.5,
        max_tokens: 2400,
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

    const analysis = parseVerseAnalysisJson(content, {
      bookId: bookId.trim().toUpperCase(),
      chapter,
      verse,
    });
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
