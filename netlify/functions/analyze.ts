import {
  fetchAnalysisFromGroq,
  isValidAnalysisMode,
  isValidLanguage,
} from '../../server/bibleHandlers';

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

  const language = body.language;
  if (!isValidLanguage(language)) {
    return jsonResponse({ error: 'Unsupported language', code: 'BAD_REQUEST' }, 400);
  }

  const rawMode = body.mode;
  const mode = rawMode === undefined ? 'simple' : rawMode;
  if (!isValidAnalysisMode(mode)) {
    return jsonResponse({ error: 'Unsupported analysis mode', code: 'BAD_REQUEST' }, 400);
  }

  const result = await fetchAnalysisFromGroq({
    bookId: String(body.bookId ?? ''),
    book: typeof body.book === 'string' ? body.book : undefined,
    chapter: Number(body.chapter),
    verse: Number(body.verse),
    endVerse: body.endVerse !== undefined ? Number(body.endVerse) : undefined,
    text: String(body.text ?? ''),
    language,
    mode,
    apiKey: process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY,
    model: process.env.GROQ_MODEL,
  });

  if (result.status === 200 && result.data) {
    return jsonResponse(result.data, 200);
  }

  return jsonResponse({ error: result.error, code: result.code }, result.status);
}
