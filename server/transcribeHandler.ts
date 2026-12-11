import type { BibleLanguage } from '../src/types/bible';
import { isValidLanguage } from './bibleHandlers';

const GROQ_TRANSCRIBE_URL = 'https://api.groq.com/openai/v1/audio/transcriptions';
const GROQ_WHISPER_MODEL = 'whisper-large-v3-turbo';
const MAX_AUDIO_BYTES = 5 * 1024 * 1024; // 5 MB safety limit

export type TranscribeErrorCode =
  | 'BAD_REQUEST'
  | 'CONFIG_ERROR'
  | 'UPSTREAM_ERROR';

export interface TranscribeHandlerResult {
  status: number;
  data?: { text: string };
  error?: string;
  code?: TranscribeErrorCode;
}

export interface TranscribeAudioParams {
  audioBase64: string;
  mimeType?: string;
  language: BibleLanguage;
  apiKey?: string;
  fetchFn?: typeof fetch;
}

function resolveExtension(mimeType: string): { cleanMime: string; filename: string } {
  const cleanMime = mimeType.split(';')[0].trim().toLowerCase() || 'audio/webm';
  if (cleanMime.includes('mp4') || cleanMime.includes('m4a')) {
    return { cleanMime: 'audio/mp4', filename: 'speech.m4a' };
  }
  if (cleanMime.includes('ogg')) {
    return { cleanMime: 'audio/ogg', filename: 'speech.ogg' };
  }
  if (cleanMime.includes('wav')) {
    return { cleanMime: 'audio/wav', filename: 'speech.wav' };
  }
  if (cleanMime.includes('mpeg') || cleanMime.includes('mp3')) {
    return { cleanMime: 'audio/mpeg', filename: 'speech.mp3' };
  }
  return { cleanMime: 'audio/webm', filename: 'speech.webm' };
}

export async function transcribeAudio({
  audioBase64,
  mimeType = 'audio/webm',
  language,
  apiKey,
  fetchFn = fetch,
}: TranscribeAudioParams): Promise<TranscribeHandlerResult> {
  if (!isValidLanguage(language)) {
    return {
      status: 400,
      code: 'BAD_REQUEST',
      error: 'Unsupported language.',
    };
  }

  const trimmedBase64 = audioBase64.trim();
  if (!trimmedBase64) {
    return {
      status: 400,
      code: 'BAD_REQUEST',
      error: 'Audio data is required.',
    };
  }

  if (!apiKey?.trim()) {
    return {
      status: 503,
      code: 'CONFIG_ERROR',
      error: 'Server GROQ_API_KEY is missing.',
    };
  }

  const audioBuffer = Buffer.from(trimmedBase64, 'base64');
  if (audioBuffer.length === 0 || audioBuffer.length > MAX_AUDIO_BYTES) {
    return {
      status: 400,
      code: 'BAD_REQUEST',
      error: 'Audio payload is empty or exceeds maximum allowed size.',
    };
  }

  const { cleanMime, filename } = resolveExtension(mimeType);
  const formData = new FormData();
  const blob = new Blob([audioBuffer], { type: cleanMime });
  formData.append('file', blob, filename);
  formData.append('model', GROQ_WHISPER_MODEL);
  formData.append('language', language);
  formData.append('response_format', 'verbose_json');
  formData.append('temperature', '0');

  try {
    const response = await fetchFn(GROQ_TRANSCRIBE_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey.trim()}`,
      },
      body: formData,
    });

    if (!response.ok) {
      return {
        status: 502,
        code: 'UPSTREAM_ERROR',
        error: `Speech transcription provider responded with status ${response.status}.`,
      };
    }

    const payload = (await response.json()) as {
      text?: string;
      segments?: Array<{
        no_speech_prob?: number;
        avg_logprob?: number;
        text?: string;
      }>;
    };

    // Guard against Whisper hallucinations on silent or noisy-blank audio
    const segments = payload.segments;
    if (
      Array.isArray(segments) &&
      segments.length > 0 &&
      segments.every(
        (seg) =>
          (seg.no_speech_prob ?? 0) >= 0.65 ||
          (seg.avg_logprob !== undefined && seg.avg_logprob < -1.2)
      )
    ) {
      return { status: 200, data: { text: '' } };
    }

    const text = (payload.text ?? '')
      .trim()
      .replace(/^[.,;:¿?¡!"'«»]+|[.,;:¿?¡!"'«»]+$/g, '')
      .trim();

    return {
      status: 200,
      data: { text },
    };
  } catch (error) {
    console.error('Error transcribing voice search audio:', error);
    return {
      status: 502,
      code: 'UPSTREAM_ERROR',
      error: 'Failed to transcribe speech audio.',
    };
  }
}
