import { isValidLanguage } from '../../server/bibleHandlers';
import { isValidSceneStyle } from '../../src/data/sceneStyles';
import { generateVerseScene, isValidSceneScope } from '../../server/visualizeHandler';

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Invalid JSON body', code: 'BAD_REQUEST' }, 400);
  }

  if (!isValidLanguage(body.language)) {
    return jsonResponse({ error: 'Unsupported language', code: 'BAD_REQUEST' }, 400);
  }

  const rawStyle = body.style === undefined ? 'painting' : body.style;
  if (!isValidSceneStyle(rawStyle)) {
    return jsonResponse({ error: 'Unsupported art style', code: 'BAD_REQUEST' }, 400);
  }

  const rawScope = body.scope === undefined ? 'chapter' : body.scope;
  if (!isValidSceneScope(rawScope)) {
    return jsonResponse({ error: 'Unsupported scene scope', code: 'BAD_REQUEST' }, 400);
  }

  const result = await generateVerseScene({
    bookId: String(body.bookId ?? ''),
    book: typeof body.book === 'string' ? body.book : undefined,
    chapter: Number(body.chapter),
    verse:
      body.verse !== undefined && body.verse !== null
        ? Number(body.verse)
        : undefined,
    endVerse:
      body.endVerse !== undefined && body.endVerse !== null
        ? Number(body.endVerse)
        : undefined,
    text: String(body.text ?? ''),
    language: body.language,
    style: rawStyle,
    scope: rawScope,
    groqApiKey: process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY,
    groqModel: process.env.GROQ_MODEL,
    cloudflareAccountId: process.env.CLOUDFLARE_ACCOUNT_ID,
    cloudflareApiToken: process.env.CLOUDFLARE_API_TOKEN,
    pollinationsApiKey: process.env.POLLINATIONS_API_KEY,
  });

  if (result.status === 200 && result.data) {
    return jsonResponse(result.data, 200);
  }

  return jsonResponse({ error: result.error, code: result.code }, result.status);
}
