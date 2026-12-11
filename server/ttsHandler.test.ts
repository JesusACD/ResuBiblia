import { describe, expect, it, vi } from 'vitest';
import { MAX_TTS_TEXT_LENGTH, synthesizeSpeech } from './ttsHandler';

describe('synthesizeSpeech handler', () => {
  it('rejects empty text, oversized text, and unknown voice IDs', async () => {
    const mockSynth = vi.fn();

    const empty = await synthesizeSpeech({
      text: '   ',
      language: 'es',
      synthesizeFn: mockSynth,
    });
    expect(empty.status).toBe(400);

    const tooLong = await synthesizeSpeech({
      text: 'a'.repeat(MAX_TTS_TEXT_LENGTH + 1),
      language: 'es',
      synthesizeFn: mockSynth,
    });
    expect(tooLong.status).toBe(400);

    const badVoice = await synthesizeSpeech({
      text: 'Hola mundo',
      language: 'es',
      voiceId: 'en-US-AriaNeural',
      synthesizeFn: mockSynth,
    });
    expect(badVoice.status).toBe(400);
    expect(mockSynth).not.toHaveBeenCalled();
  });

  it('returns audio/mpeg buffer when synthesis succeeds', async () => {
    const fakeMp3 = Buffer.from([0xff, 0xf3, 0x64, 0xc4]);
    const mockSynth = vi.fn().mockResolvedValue(fakeMp3);

    const result = await synthesizeSpeech({
      text: 'Porque de tal manera amó Dios al mundo.',
      language: 'es',
      voiceId: 'es-ES-AlvaroNeural',
      synthesizeFn: mockSynth,
    });

    expect(result.status).toBe(200);
    expect(result.contentType).toBe('audio/mpeg');
    expect(result.audio).toEqual(fakeMp3);
    expect(mockSynth).toHaveBeenCalledWith(
      'Porque de tal manera amó Dios al mundo.',
      'es-ES-AlvaroNeural'
    );
  });

  it('falls back to a sibling neural voice in the same language on transient error', async () => {
    const fakeMp3 = Buffer.from([0xff, 0xf3, 0x64, 0xc4]);
    const mockSynth = vi
      .fn()
      .mockRejectedValueOnce(new Error('Unexpected server response: 429'))
      .mockResolvedValueOnce(fakeMp3);

    const result = await synthesizeSpeech({
      text: 'Hola mundo',
      language: 'es',
      voiceId: 'es-MX-DaliaNeural',
      synthesizeFn: mockSynth,
    });

    expect(result.status).toBe(200);
    expect(result.audio).toEqual(fakeMp3);
    expect(result.voiceUsed).toBe('es-ES-AlvaroNeural');
    expect(mockSynth).toHaveBeenCalledTimes(2);
  });

  it('maps synthesizer failures to HTTP 502', async () => {
    const mockSynth = vi.fn().mockRejectedValue(new Error('WebSocket 403'));

    const result = await synthesizeSpeech({
      text: 'Test verse',
      language: 'en',
      synthesizeFn: mockSynth,
    });

    expect(result.status).toBe(502);
  });
});
