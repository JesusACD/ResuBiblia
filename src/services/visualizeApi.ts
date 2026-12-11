import {
  BibleLanguage,
  SceneArtStyle,
  SceneScope,
  VerseSceneResult,
} from '../types/bible';

export type VisualizeErrorCode =
  | 'BAD_REQUEST'
  | 'IMAGE_CONFIG_ERROR'
  | 'UPSTREAM_ERROR';

export class VisualizeApiError extends Error {
  readonly code: VisualizeErrorCode;
  readonly status: number;

  constructor(message: string, code: VisualizeErrorCode, status: number) {
    super(message);
    this.name = 'VisualizeApiError';
    this.code = code;
    this.status = status;
  }
}

const SCENE_STYLE_STORAGE_KEY = 'resubiblia-scene-style';
const SCENE_SCOPE_STORAGE_KEY = 'resubiblia-scene-scope';
const VALID_STYLES: SceneArtStyle[] = [
  'painting',
  'watercolor',
  'cinematic',
  'engraving',
];
const VALID_SCOPES: SceneScope[] = ['chapter', 'passage'];

const sceneMemoryCache = new Map<string, VerseSceneResult>();

export function loadSceneStyle(): SceneArtStyle {
  try {
    const saved = localStorage.getItem(SCENE_STYLE_STORAGE_KEY);
    if (saved && VALID_STYLES.includes(saved as SceneArtStyle)) {
      return saved as SceneArtStyle;
    }
  } catch {
    // Ignore storage errors
  }
  return 'painting';
}

export function saveSceneStyle(style: SceneArtStyle): void {
  try {
    localStorage.setItem(SCENE_STYLE_STORAGE_KEY, style);
  } catch {
    // Ignore storage errors
  }
}

export function loadSceneScope(): SceneScope {
  try {
    const saved = localStorage.getItem(SCENE_SCOPE_STORAGE_KEY);
    if (saved && VALID_SCOPES.includes(saved as SceneScope)) {
      return saved as SceneScope;
    }
  } catch {
    // Ignore storage errors
  }
  return 'chapter';
}

export function saveSceneScope(scope: SceneScope): void {
  try {
    localStorage.setItem(SCENE_SCOPE_STORAGE_KEY, scope);
  } catch {
    // Ignore storage errors
  }
}

export function buildSceneCacheKey(
  bookId: string,
  chapter: number,
  verse: number,
  language: BibleLanguage,
  style: SceneArtStyle,
  endVerse?: number,
  scope: SceneScope = 'chapter'
): string {
  const normalizedBookId = bookId.trim().toUpperCase();
  if (scope === 'chapter') {
    return `${language}:${style}:chapter:${normalizedBookId}:${chapter}`;
  }
  const rangePart = endVerse && endVerse > verse ? `${verse}-${endVerse}` : String(verse);
  return `${language}:${style}:passage:${normalizedBookId}:${chapter}:${rangePart}`;
}

export function getCachedVerseScene(
  bookId: string,
  chapter: number,
  verse: number,
  language: BibleLanguage,
  style: SceneArtStyle,
  endVerse?: number,
  scope: SceneScope = 'chapter'
): VerseSceneResult | null {
  const key = buildSceneCacheKey(
    bookId,
    chapter,
    verse,
    language,
    style,
    endVerse,
    scope
  );
  return sceneMemoryCache.get(key) ?? null;
}

export async function fetchVerseScene(params: {
  bookId: string;
  book: string;
  chapter: number;
  verse: number;
  endVerse?: number;
  text: string;
  language: BibleLanguage;
  style: SceneArtStyle;
  scope: SceneScope;
  signal?: AbortSignal;
}): Promise<VerseSceneResult> {
  const {
    bookId,
    book,
    chapter,
    verse,
    endVerse,
    text,
    language,
    style,
    scope,
    signal,
  } = params;

  const normalizedBookId = bookId.trim().toUpperCase();
  const normalizedEnd = endVerse && endVerse > verse ? endVerse : undefined;
  const cacheKey = buildSceneCacheKey(
    normalizedBookId,
    chapter,
    verse,
    language,
    style,
    normalizedEnd,
    scope
  );

  const cached = sceneMemoryCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const response = await fetch('/api/visualize', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      bookId: normalizedBookId,
      book,
      chapter,
      verse,
      endVerse: scope === 'passage' ? normalizedEnd : undefined,
      text,
      language,
      style,
      scope,
    }),
    signal,
  });

  if (!response.ok) {
    let errorBody: { error?: string; code?: VisualizeErrorCode } = {};
    try {
      errorBody = (await response.json()) as {
        error?: string;
        code?: VisualizeErrorCode;
      };
    } catch {
      // Ignore non-JSON body
    }

    const code: VisualizeErrorCode =
      errorBody.code ??
      (response.status === 503 ? 'IMAGE_CONFIG_ERROR' : 'UPSTREAM_ERROR');

    throw new VisualizeApiError(
      errorBody.error || 'Failed to generate biblical scene.',
      code,
      response.status
    );
  }

  const data = (await response.json()) as VerseSceneResult;
  sceneMemoryCache.set(cacheKey, data);
  return data;
}
