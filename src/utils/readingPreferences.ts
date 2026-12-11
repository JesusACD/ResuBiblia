import { BibleLanguage } from '../types/bible';
import { getDefaultNeuralVoice } from '../data/ttsVoices';

export type ReadingFontSize = 'sm' | 'md' | 'lg' | 'xl';
export type SpeechRate = 0.85 | 1 | 1.2;

export const READING_FONT_SIZES: ReadingFontSize[] = ['sm', 'md', 'lg', 'xl'];
export const SPEECH_RATES: SpeechRate[] = [0.85, 1, 1.2];

export const SPEECH_LOCALE_BY_LANGUAGE: Record<BibleLanguage, string> = {
  es: 'es-ES',
  en: 'en-US',
  pt: 'pt-BR',
  ar: 'ar-SA',
  zh: 'zh-CN',
};

const FONT_SIZE_STORAGE_KEY = 'resubiblia-reading-font-size';
const SPEECH_RATE_STORAGE_KEY = 'resubiblia-speech-rate';
const VOICE_PREFS_STORAGE_KEY = 'resubiblia-voice-prefs-v1';

export type ParsedVoiceSelection =
  | { kind: 'neural'; voiceId: string }
  | { kind: 'browser'; voiceURI: string };

export function parseVoiceSelection(value: string): ParsedVoiceSelection {
  if (value.startsWith('browser:')) {
    return { kind: 'browser', voiceURI: value.slice('browser:'.length) };
  }
  if (value.startsWith('neural:')) {
    return { kind: 'neural', voiceId: value.slice('neural:'.length) };
  }
  return { kind: 'neural', voiceId: value };
}

export function getDefaultVoiceSelection(language: BibleLanguage): string {
  return `neural:${getDefaultNeuralVoice(language).id}`;
}

export function loadSelectedVoiceId(language: BibleLanguage): string {
  try {
    const raw = localStorage.getItem(VOICE_PREFS_STORAGE_KEY);
    if (raw) {
      const prefs = JSON.parse(raw) as Partial<Record<BibleLanguage, string>>;
      const saved = prefs[language];
      if (saved && (saved.startsWith('neural:') || saved.startsWith('browser:'))) {
        return saved;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return getDefaultVoiceSelection(language);
}

export function saveSelectedVoiceId(language: BibleLanguage, voiceSelection: string): void {
  try {
    const raw = localStorage.getItem(VOICE_PREFS_STORAGE_KEY);
    const prefs: Partial<Record<BibleLanguage, string>> = raw
      ? (JSON.parse(raw) as Partial<Record<BibleLanguage, string>>)
      : {};
    prefs[language] = voiceSelection;
    localStorage.setItem(VOICE_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export function loadReadingFontSize(): ReadingFontSize {
  try {
    const saved = localStorage.getItem(FONT_SIZE_STORAGE_KEY);
    if (saved && READING_FONT_SIZES.includes(saved as ReadingFontSize)) {
      return saved as ReadingFontSize;
    }
  } catch {
    // Ignore storage errors
  }
  return 'md';
}

export function saveReadingFontSize(size: ReadingFontSize): void {
  try {
    localStorage.setItem(FONT_SIZE_STORAGE_KEY, size);
  } catch {
    // Ignore storage errors
  }
}

export function stepReadingFontSize(
  current: ReadingFontSize,
  delta: -1 | 1
): ReadingFontSize {
  const index = READING_FONT_SIZES.indexOf(current);
  const nextIndex = Math.min(
    READING_FONT_SIZES.length - 1,
    Math.max(0, index + delta)
  );
  return READING_FONT_SIZES[nextIndex];
}

export function loadSpeechRate(): SpeechRate {
  try {
    const saved = Number(localStorage.getItem(SPEECH_RATE_STORAGE_KEY));
    if (SPEECH_RATES.includes(saved as SpeechRate)) {
      return saved as SpeechRate;
    }
  } catch {
    // Ignore storage errors
  }
  return 1;
}

export function saveSpeechRate(rate: SpeechRate): void {
  try {
    localStorage.setItem(SPEECH_RATE_STORAGE_KEY, String(rate));
  } catch {
    // Ignore storage errors
  }
}

export interface VoiceLike {
  lang: string;
  name?: string;
  voiceURI?: string;
  localService?: boolean;
  default?: boolean;
}

export function scoreBrowserVoice(voice: VoiceLike, language: BibleLanguage): number {
  const voiceLang = voice.lang.toLowerCase();
  const prefix = language.toLowerCase();
  const targetLocale = SPEECH_LOCALE_BY_LANGUAGE[language].toLowerCase();

  if (!voiceLang.startsWith(prefix)) {
    return -1000;
  }

  let score = 0;
  if (voiceLang === targetLocale) {
    score += 15;
  } else if (voiceLang.startsWith(`${prefix}-`)) {
    score += 10;
  }

  const label = `${voice.name ?? ''} ${voice.voiceURI ?? ''}`.toLowerCase();

  // Strongly prioritize neural / natural / modern cloud voices
  if (/\b(natural|neural|wavenet|multilingual)\b/.test(label)) {
    score += 120;
  }
  if (/\bonline\b/.test(label)) {
    score += 40;
  }
  if (/\b(enhanced|premium|siri)\b/.test(label)) {
    score += 75;
  }
  if (/\bgoogle\b/.test(label)) {
    score += 65;
  }
  if (voice.localService === false) {
    score += 20;
  }

  // Penalize legacy robotic system voices (e.g., Windows SAPI5 Desktop voices)
  if (/\b(desktop|espeak|compact|helena|sabina|zira|david|hazel|mark|pablo|laura)\b/.test(label)) {
    score -= 60;
  }

  return score;
}

export function sortBrowserVoices<T extends VoiceLike>(
  voices: T[],
  language: BibleLanguage
): T[] {
  return voices
    .filter((v) => v.lang.toLowerCase().startsWith(language.toLowerCase()))
    .sort((a, b) => scoreBrowserVoice(b, language) - scoreBrowserVoice(a, language));
}

export function pickBestVoice<T extends VoiceLike>(
  voices: T[],
  language: BibleLanguage
): T | null {
  const sorted = sortBrowserVoices(voices, language);
  return sorted[0] ?? null;
}

export const PASSAGE_FONT_CLASSES: Record<
  ReadingFontSize,
  { standard: string; compact: string; chapter: string; analysis: string }
> = {
  sm: {
    standard: 'text-base sm:text-lg',
    compact: 'text-sm sm:text-base',
    chapter: 'text-sm',
    analysis: 'text-xs sm:text-sm',
  },
  md: {
    standard: 'text-xl sm:text-2xl',
    compact: 'text-base sm:text-lg',
    chapter: 'text-[15px]',
    analysis: 'text-sm sm:text-base',
  },
  lg: {
    standard: 'text-2xl sm:text-[1.75rem]',
    compact: 'text-lg sm:text-xl',
    chapter: 'text-base sm:text-lg',
    analysis: 'text-base sm:text-lg',
  },
  xl: {
    standard: 'text-[1.65rem] sm:text-[2rem]',
    compact: 'text-xl sm:text-2xl',
    chapter: 'text-lg sm:text-xl',
    analysis: 'text-lg sm:text-xl',
  },
};
