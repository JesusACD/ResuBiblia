import { EdgeTTS } from '@andresaya/edge-tts';
import { neuralVoicesByLanguage, resolveNeuralVoice } from '../src/data/ttsVoices';
import type { BibleLanguage } from '../src/types/bible';
import { isValidLanguage } from './bibleHandlers';

export const MAX_TTS_TEXT_LENGTH = 4000;

export interface SynthesizeSpeechParams {
  text: string;
  language: BibleLanguage;
  voiceId?: string;
  synthesizeFn?: (text: string, voiceId: string) => Promise<Buffer>;
}

export interface SynthesizeSpeechResult {
  status: number;
  audio?: Buffer;
  contentType?: string;
  voiceUsed?: string;
  error?: string;
}

const MAX_AUDIO_CACHE = 60;
const audioCache = new Map<string, Buffer>();

export function clearTtsAudioCache(): void {
  audioCache.clear();
}

async function defaultEdgeSynthesize(text: string, voiceId: string): Promise<Buffer> {
  const tts = new EdgeTTS();
  await tts.synthesize(text, voiceId);
  return tts.toBuffer();
}

export async function synthesizeSpeech({
  text,
  language,
  voiceId,
  synthesizeFn,
}: SynthesizeSpeechParams): Promise<SynthesizeSpeechResult> {
  if (!isValidLanguage(language)) {
    return { status: 400, error: `Unsupported language "${String(language)}".` };
  }

  const trimmed = text.replace(/\s+/g, ' ').trim();
  if (!trimmed) {
    return { status: 400, error: 'Text is required for speech synthesis.' };
  }

  if (trimmed.length > MAX_TTS_TEXT_LENGTH) {
    return {
      status: 400,
      error: `Text exceeds maximum length of ${MAX_TTS_TEXT_LENGTH} characters.`,
    };
  }

  const voice = resolveNeuralVoice(language, voiceId);
  if (!voice) {
    return {
      status: 400,
      error: `Unsupported voice "${String(voiceId)}" for language "${language}".`,
    };
  }

  const useCache = !synthesizeFn;
  const primaryCacheKey = `${voice.id}:${trimmed}`;
  if (useCache) {
    const cached = audioCache.get(primaryCacheKey);
    if (cached) {
      return {
        status: 200,
        audio: cached,
        contentType: 'audio/mpeg',
        voiceUsed: voice.id,
      };
    }
  }

  // Try requested voice first; if Edge TTS rate-limits/fails transiently, fallback to sibling neural voices in same language
  const candidateVoiceIds = [
    voice.id,
    ...neuralVoicesByLanguage[language]
      .map((v) => v.id)
      .filter((id) => id !== voice.id),
  ];

  const runner = synthesizeFn ?? defaultEdgeSynthesize;
  let lastError: unknown = null;

  for (const candidateId of candidateVoiceIds) {
    try {
      const buffer = await runner(trimmed, candidateId);
      if (!buffer || buffer.length === 0) {
        lastError = new Error('TTS provider returned empty audio.');
        continue;
      }

      if (useCache) {
        const cacheKey = `${candidateId}:${trimmed}`;
        if (audioCache.size >= MAX_AUDIO_CACHE) {
          const oldest = audioCache.keys().next().value;
          if (oldest) audioCache.delete(oldest);
        }
        audioCache.set(cacheKey, buffer);
      }

      return {
        status: 200,
        audio: buffer,
        contentType: 'audio/mpeg',
        voiceUsed: candidateId,
      };
    } catch (error) {
      lastError = error;
    }
  }

  console.error('Error synthesizing neural TTS audio:', lastError);
  return {
    status: 502,
    error: 'Failed to synthesize neural speech audio.',
  };
}
