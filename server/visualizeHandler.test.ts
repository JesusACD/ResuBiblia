import { describe, expect, it, vi } from 'vitest';
import {
  generateVerseScene,
  parseSceneDirectionJson,
} from './visualizeHandler';

describe('parseSceneDirectionJson', () => {
  it('parses valid JSON and fenced JSON scene direction', () => {
    const raw =
      '```json\n{"scenePrompt":"Ancient stone rooftop at night in Jerusalem.","caption":"Jesús conversa con Nicodemo de noche."}\n```';
    expect(parseSceneDirectionJson(raw)).toEqual({
      scenePrompt: 'Ancient stone rooftop at night in Jerusalem.',
      caption: 'Jesús conversa con Nicodemo de noche.',
    });
  });

  it('returns null for malformed JSON or missing fields', () => {
    expect(parseSceneDirectionJson('not json')).toBeNull();
    expect(parseSceneDirectionJson(JSON.stringify({ scenePrompt: 'Only prompt' }))).toBeNull();
  });
});

describe('generateVerseScene', () => {
  it('returns 503 IMAGE_CONFIG_ERROR when neither Cloudflare nor Pollinations is configured', async () => {
    const fetchMock = vi.fn();
    const result = await generateVerseScene({
      bookId: 'JHN',
      chapter: 3,
      verse: 16,
      text: 'Porque de tal manera amó Dios al mundo...',
      language: 'es',
      style: 'painting',
      fetchFn: fetchMock as unknown as typeof fetch,
    });

    expect(result.status).toBe(503);
    expect(result.code).toBe('IMAGE_CONFIG_ERROR');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects unsupported art styles with 400 BAD_REQUEST', async () => {
    const fetchMock = vi.fn();
    const result = await generateVerseScene({
      bookId: 'JHN',
      chapter: 3,
      verse: 16,
      text: 'Test',
      language: 'es',
      style: 'cartoon' as 'painting',
      cloudflareAccountId: 'acc',
      cloudflareApiToken: 'tok',
      fetchFn: fetchMock as unknown as typeof fetch,
    });

    expect(result.status).toBe(400);
    expect(result.code).toBe('BAD_REQUEST');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('uses Groq for scene direction and Cloudflare Workers AI FLUX for image generation', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    scenePrompt:
                      'Jesus speaking gently with Nicodemus by oil lamp light on a Jerusalem stone terrace at night.',
                    caption:
                      'Jesús conversa de noche con Nicodemo en una azotea de piedra en Jerusalén.',
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            result: { image: 'ZmFrZS1qcGVnLWJ5dGVz' },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );

    const result = await generateVerseScene({
      bookId: 'JHN',
      book: 'Juan',
      chapter: 3,
      verse: 16,
      text: 'Porque de tal manera amó Dios al mundo...',
      language: 'es',
      style: 'watercolor',
      groqApiKey: 'test-groq',
      cloudflareAccountId: 'cf-acc-123',
      cloudflareApiToken: 'cf-token-abc',
      fetchFn: fetchMock as unknown as typeof fetch,
    });

    expect(result.status).toBe(200);
    expect(result.data).toEqual({
      imageDataUrl: 'data:image/jpeg;base64,ZmFrZS1qcGVnLWJ5dGVz',
      caption:
        'Jesús conversa de noche con Nicodemo en una azotea de piedra en Jerusalén.',
      style: 'watercolor',
      provider: 'cloudflare',
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const [cfUrl] = fetchMock.mock.calls[1] as [string];
    expect(cfUrl).toContain('/accounts/cf-acc-123/ai/run/@cf/black-forest-labs/flux-1-schnell');
  });

  it('supports Pollinations as an optional fallback image provider', async () => {
    const fakeBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(fakeBytes, {
        status: 200,
        headers: { 'Content-Type': 'image/jpeg' },
      })
    );

    const result = await generateVerseScene({
      bookId: 'PSA',
      book: 'Salmos',
      chapter: 23,
      verse: 1,
      text: 'Jehová es mi pastor; nada me faltará.',
      language: 'es',
      style: 'cinematic',
      pollinationsApiKey: 'pol-key',
      fetchFn: fetchMock as unknown as typeof fetch,
    });

    expect(result.status).toBe(200);
    expect(result.data?.provider).toBe('pollinations');
    expect(result.data?.imageDataUrl).toMatch(/^data:image\/jpeg;base64,/);
  });
});
