import { isValidLanguage } from '../../server/bibleHandlers';
import { transcribeAudio } from '../../server/transcribeHandler';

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

  const result = await transcribeAudio({
    audioBase64: String(body.audioBase64 ?? ''),
    mimeType: typeof body.mimeType === 'string' ? body.mimeType : undefined,
    language: body.language,
    apiKey: process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY,
  });

  if (result.status === 200 && result.data) {
    return jsonResponse(result.data, 200);
  }

  return jsonResponse({ error: result.error, code: result.code }, result.status);
}
