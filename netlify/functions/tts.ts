import { isValidLanguage } from '../../server/bibleHandlers';
import { synthesizeSpeech } from '../../server/ttsHandler';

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
    return jsonResponse({ error: 'Invalid JSON body' }, 400);
  }

  if (!isValidLanguage(body.language)) {
    return jsonResponse({ error: 'Unsupported language' }, 400);
  }

  const result = await synthesizeSpeech({
    text: String(body.text ?? ''),
    language: body.language,
    voiceId: typeof body.voiceId === 'string' ? body.voiceId : undefined,
  });

  if (result.status === 200 && result.audio) {
    return new Response(new Uint8Array(result.audio), {
      status: 200,
      headers: {
        'Content-Type': result.contentType ?? 'audio/mpeg',
        'Cache-Control': 'public, max-age=86400',
      },
    });
  }

  return jsonResponse({ error: result.error || 'TTS failed' }, result.status);
}
