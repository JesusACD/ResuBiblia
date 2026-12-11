import { getBookName } from '../src/data/bookTranslations';
import {
  getSceneStylePromptSuffix,
  isValidSceneStyle,
} from '../src/data/sceneStyles';
import type {
  BibleLanguage,
  SceneArtStyle,
  SceneScope,
  VerseSceneResult,
} from '../src/types/bible';
import { DEFAULT_GROQ_MODEL, isValidLanguage } from './bibleHandlers';

export function isValidSceneScope(value: unknown): value is SceneScope {
  return value === 'chapter' || value === 'passage';
}

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const CLOUDFLARE_FLUX_MODEL = '@cf/black-forest-labs/flux-1-schnell';

export type VisualizeErrorCode =
  | 'BAD_REQUEST'
  | 'IMAGE_CONFIG_ERROR'
  | 'UPSTREAM_ERROR';

export interface VisualizeHandlerResult {
  status: number;
  data?: VerseSceneResult;
  error?: string;
  code?: VisualizeErrorCode;
}

export interface VisualizeVerseParams {
  bookId: string;
  book?: string;
  chapter: number;
  verse?: number;
  endVerse?: number;
  text: string;
  language: BibleLanguage;
  style?: SceneArtStyle;
  scope?: SceneScope;
  groqApiKey?: string;
  groqModel?: string;
  cloudflareAccountId?: string;
  cloudflareApiToken?: string;
  pollinationsApiKey?: string;
  fetchFn?: typeof fetch;
}

interface SceneDirection {
  scenePrompt: string;
  caption: string;
}

const languageNames: Record<BibleLanguage, string> = {
  en: 'English',
  es: 'Spanish',
  pt: 'Portuguese',
  ar: 'Arabic',
  zh: 'Simplified Chinese',
};

const MAX_SCENE_CACHE = 40;
const sceneCache = new Map<string, VerseSceneResult>();

export function clearServerSceneCache(): void {
  sceneCache.clear();
}

export function parseSceneDirectionJson(rawContent: string): SceneDirection | null {
  const trimmed = rawContent.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;

  try {
    const parsed = JSON.parse(candidate) as Record<string, unknown>;
    const scenePrompt =
      typeof parsed.scenePrompt === 'string' ? parsed.scenePrompt.trim() : '';
    const caption =
      typeof parsed.caption === 'string' ? parsed.caption.trim() : '';
    if (scenePrompt && caption) {
      return { scenePrompt, caption };
    }
  } catch {
    // Fall back to deterministic scene prompt
  }
  return null;
}

async function createSceneDirection({
  displayBook,
  chapter,
  rangeLabel,
  scope,
  text,
  language,
  groqApiKey,
  groqModel,
  fetchFn,
}: {
  displayBook: string;
  chapter: number;
  rangeLabel?: string;
  scope: SceneScope;
  text: string;
  language: BibleLanguage;
  groqApiKey?: string;
  groqModel?: string;
  fetchFn: typeof fetch;
}): Promise<SceneDirection> {
  const referenceTitle =
    scope === 'chapter' || !rangeLabel
      ? `${displayBook} ${chapter}`
      : `${displayBook} ${chapter}:${rangeLabel}`;
  const trimmedText = text.trim().slice(0, 4500);

  const fallback: SceneDirection = {
    scenePrompt: `Historical ancient Near East biblical scene inspired by ${referenceTitle}: ${trimmedText.slice(0, 220)}. Peaceful lighting, authentic ancient environment, no text or letters in the image.`,
    caption: referenceTitle,
  };

  if (!groqApiKey) {
    return fallback;
  }

  const scopeGuidance =
    scope === 'chapter'
      ? 'Given an entire Bible chapter, identify its single most iconic, defining historical moment or central visual theme—just like a classic illustrated Bible plate for the whole chapter.'
      : 'Given a specific Bible passage, depict the concrete historical event or visual metaphor directly in those verses.';

  const systemPrompt = [
    'You are an art director for respectful, historically grounded biblical illustrations.',
    scopeGuidance,
    'Produce a JSON object with exactly two keys:',
    '{',
    '  "scenePrompt": "A vivid, concrete visual description in English (2-3 sentences) for an image generator depicting the historical event or—for poetic/wisdom passages like Psalms or Proverbs—a respectful, clear visual metaphor in the ancient biblical world. Specify setting, time of day, lighting, ancient clothing/architecture, and composition. Strictly forbid any text, letters, captions, or watermarks inside the image.",',
    `  "caption": "One short, warm, easy-to-understand sentence in ${languageNames[language]} describing what scene is shown so any everyday reader understands it immediately."`,
    '}',
  ].join('\n');

  const userHeading =
    scope === 'chapter'
      ? `Bible chapter (${referenceTitle}):`
      : `Bible passage (${referenceTitle}):`;

  try {
    const response = await fetchFn(GROQ_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${groqApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: groqModel?.trim() || DEFAULT_GROQ_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: `${userHeading}\n"${trimmedText}"`,
          },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.6,
        max_tokens: 600,
      }),
    });

    if (!response.ok) {
      return fallback;
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) {
      return fallback;
    }

    return parseSceneDirectionJson(content) ?? fallback;
  } catch {
    return fallback;
  }
}

async function generateWithCloudflare({
  prompt,
  accountId,
  apiToken,
  fetchFn,
}: {
  prompt: string;
  accountId: string;
  apiToken: string;
  fetchFn: typeof fetch;
}): Promise<string> {
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/${CLOUDFLARE_FLUX_MODEL}`;
  const response = await fetchFn(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt,
      steps: 4,
    }),
  });

  if (!response.ok) {
    throw new Error(`Cloudflare Workers AI responded with status ${response.status}`);
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.startsWith('image/')) {
    const buffer = Buffer.from(await response.arrayBuffer());
    return `data:${contentType.split(';')[0]};base64,${buffer.toString('base64')}`;
  }

  const payload = (await response.json()) as {
    result?: { image?: string };
    image?: string;
  };
  const base64 = payload.result?.image || payload.image;
  if (!base64) {
    throw new Error('Cloudflare Workers AI returned no image data');
  }

  return base64.startsWith('data:')
    ? base64
    : `data:image/jpeg;base64,${base64}`;
}

async function generateWithPollinations({
  prompt,
  apiKey,
  fetchFn,
}: {
  prompt: string;
  apiKey: string;
  fetchFn: typeof fetch;
}): Promise<string> {
  const params = new URLSearchParams({
    model: 'flux',
    width: '1024',
    height: '768',
    nologo: 'true',
  });
  const url = `https://gen.pollinations.ai/image/${encodeURIComponent(prompt)}?${params.toString()}`;
  const response = await fetchFn(url, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Pollinations responded with status ${response.status}`);
  }

  const contentType = (response.headers.get('content-type') || 'image/jpeg').split(';')[0];
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length === 0) {
    throw new Error('Pollinations returned empty image');
  }

  return `data:${contentType};base64,${buffer.toString('base64')}`;
}

export async function generateVerseScene({
  bookId,
  book,
  chapter,
  verse,
  endVerse,
  text,
  language,
  style = 'painting',
  scope = 'passage',
  groqApiKey,
  groqModel,
  cloudflareAccountId,
  cloudflareApiToken,
  pollinationsApiKey,
  fetchFn = fetch,
}: VisualizeVerseParams): Promise<VisualizeHandlerResult> {
  const hasValidVerse = verse !== undefined && Number.isInteger(verse) && verse >= 1;
  if (
    !isValidLanguage(language) ||
    !isValidSceneStyle(style) ||
    !isValidSceneScope(scope) ||
    !text.trim() ||
    !Number.isInteger(chapter) ||
    chapter < 1 ||
    (scope === 'passage' && !hasValidVerse)
  ) {
    return {
      status: 400,
      code: 'BAD_REQUEST',
      error: 'Invalid scene visualization parameters.',
    };
  }

  const hasCloudflare = Boolean(
    cloudflareAccountId?.trim() && cloudflareApiToken?.trim()
  );
  const hasPollinations = Boolean(pollinationsApiKey?.trim());

  if (!hasCloudflare && !hasPollinations) {
    return {
      status: 503,
      code: 'IMAGE_CONFIG_ERROR',
      error:
        'Image provider is not configured. Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN (free tier) or POLLINATIONS_API_KEY.',
    };
  }

  const normalizedBookId = bookId.trim().toUpperCase();
  const normalizedEnd =
    hasValidVerse && endVerse && endVerse > verse! ? endVerse : undefined;
  const rangeLabel = hasValidVerse
    ? normalizedEnd
      ? `${verse}-${normalizedEnd}`
      : String(verse)
    : undefined;
  const cacheKey =
    scope === 'chapter'
      ? `${language}:${style}:chapter:${normalizedBookId}:${chapter}`
      : `${language}:${style}:passage:${normalizedBookId}:${chapter}:${rangeLabel}`;

  const useCache = fetchFn === fetch;
  if (useCache) {
    const cached = sceneCache.get(cacheKey);
    if (cached) {
      return { status: 200, data: cached };
    }
  }

  const displayBook = book?.trim() || getBookName(normalizedBookId, language);
  const direction = await createSceneDirection({
    displayBook,
    chapter,
    rangeLabel,
    scope,
    text,
    language,
    groqApiKey,
    groqModel,
    fetchFn,
  });

  const styleSuffix = getSceneStylePromptSuffix(style);
  const finalPrompt = `${direction.scenePrompt}. Style: ${styleSuffix}. No text, no words, no letters, no watermark.`;

  try {
    let imageDataUrl: string;
    let provider: 'cloudflare' | 'pollinations';

    if (hasCloudflare) {
      imageDataUrl = await generateWithCloudflare({
        prompt: finalPrompt,
        accountId: cloudflareAccountId!.trim(),
        apiToken: cloudflareApiToken!.trim(),
        fetchFn,
      });
      provider = 'cloudflare';
    } else {
      imageDataUrl = await generateWithPollinations({
        prompt: finalPrompt,
        apiKey: pollinationsApiKey!.trim(),
        fetchFn,
      });
      provider = 'pollinations';
    }

    const result: VerseSceneResult = {
      imageDataUrl,
      caption: direction.caption,
      style,
      scope,
      provider,
    };

    if (useCache) {
      if (sceneCache.size >= MAX_SCENE_CACHE) {
        const oldestKey = sceneCache.keys().next().value;
        if (oldestKey) sceneCache.delete(oldestKey);
      }
      sceneCache.set(cacheKey, result);
    }

    return { status: 200, data: result };
  } catch (error) {
    console.error('Error generating biblical scene image:', error);
    return {
      status: 502,
      code: 'UPSTREAM_ERROR',
      error: 'Failed to generate biblical scene illustration.',
    };
  }
}
