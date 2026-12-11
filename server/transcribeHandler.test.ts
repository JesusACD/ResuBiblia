import { describe, expect, it, vi } from 'vitest';
import { transcribeAudio } from './transcribeHandler';

describe('transcribeAudio handler', () => {
  it('returns 503 CONFIG_ERROR when GROQ_API_KEY is missing', async () => {
    const fetchMock = vi.fn();
    const result = await transcribeAudio({
      audioBase64: Buffer.from('fake-webm').toString('base64'),
      language: 'es',
      fetchFn: fetchMock as unknown as typeof fetch,
    });

    expect(result.status).toBe(503);
    expect(result.code).toBe('CONFIG_ERROR');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects empty audio or invalid language with 400 BAD_REQUEST', async () => {
    const fetchMock = vi.fn();
    const emptyRes = await transcribeAudio({
      audioBase64: '   ',
      language: 'es',
      apiKey: 'test-key',
      fetchFn: fetchMock as unknown as typeof fetch,
    });
    expect(emptyRes.status).toBe(400);

    const badLang = await transcribeAudio({
      audioBase64: Buffer.from('abc').toString('base64'),
      language: 'fr' as 'es',
      apiKey: 'test-key',
      fetchFn: fetchMock as unknown as typeof fetch,
    });
    expect(badLang.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends multipart audio to Groq whisper-large-v3-turbo and cleans trailing punctuation', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(JSON.stringify({ text: '  Juan 3:16.  ' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const result = await transcribeAudio({
      audioBase64: Buffer.from('fake-audio-bytes').toString('base64'),
      mimeType: 'audio/webm;codecs=opus',
      language: 'es',
      apiKey: 'groq-secret',
      fetchFn: fetchMock as unknown as typeof fetch,
    });

    expect(result.status).toBe(200);
    expect(result.data).toEqual({ text: 'Juan 3:16' });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.groq.com/openai/v1/audio/transcriptions');
    expect(init.method).toBe('POST');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer groq-secret');
    expect(init.body).toBeInstanceOf(FormData);
    const fd = init.body as FormData;
    expect(fd.get('model')).toBe('whisper-large-v3-turbo');
    expect(fd.get('language')).toBe('es');
  });
});
