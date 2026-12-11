import { fetchVerseFromApi, isValidLanguage } from '../../server/bibleHandlers';

function jsonResponse(body: unknown, status: number, cacheControl?: string): Response {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
  };
  if (cacheControl) {
    headers['Cache-Control'] = cacheControl;
  }
  return new Response(JSON.stringify(body), { status, headers });
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const url = new URL(request.url);
  const bookId = url.searchParams.get('bookId') ?? '';
  const chapter = Number(url.searchParams.get('chapter'));
  const verse = Number(url.searchParams.get('verse'));
  const endVerseParam = url.searchParams.get('endVerse');
  const endVerse = endVerseParam ? Number(endVerseParam) : undefined;
  const languageParam = url.searchParams.get('language') ?? 'es';
  const translationId = url.searchParams.get('translationId') ?? undefined;

  if (!isValidLanguage(languageParam)) {
    return jsonResponse({ error: 'Unsupported language', code: 'BAD_REQUEST' }, 400);
  }

  const result = await fetchVerseFromApi({
    bookId,
    chapter,
    verse,
    endVerse,
    language: languageParam,
    translationId,
  });

  if (result.status === 200 && result.data) {
    return jsonResponse(result.data, 200, 'public, max-age=86400');
  }

  return jsonResponse({ error: result.error, code: result.code }, result.status);
}
