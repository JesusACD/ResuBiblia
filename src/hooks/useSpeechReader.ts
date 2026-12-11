import React from 'react';
import { BibleLanguage } from '../types/bible';
import { resolveNeuralVoice } from '../data/ttsVoices';
import {
  loadSelectedVoiceId,
  loadSpeechRate,
  parseVoiceSelection,
  pickBestVoice,
  saveSelectedVoiceId,
  saveSpeechRate,
  sortBrowserVoices,
  SPEECH_LOCALE_BY_LANGUAGE,
  SpeechRate,
} from '../utils/readingPreferences';

export type SpeechStatus = 'idle' | 'loading' | 'speaking' | 'paused';

export interface UseSpeechReaderResult {
  isSupported: boolean;
  status: SpeechStatus;
  activeSource: string | null;
  rate: SpeechRate;
  setRate: (nextRate: SpeechRate) => void;
  selectedVoiceId: string;
  setSelectedVoiceId: (nextVoiceId: string) => void;
  browserVoices: SpeechSynthesisVoice[];
  speak: (text: string, language: BibleLanguage, sourceId: string) => void;
  togglePause: () => void;
  stop: () => void;
}

const MAX_CLIENT_AUDIO_CACHE = 40;
const clientAudioUrlCache = new Map<string, string>();

export function useSpeechReader(language: BibleLanguage): UseSpeechReaderResult {
  const hasWebSpeech =
    typeof window !== 'undefined' &&
    typeof window.speechSynthesis !== 'undefined' &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  const hasAudio = typeof window !== 'undefined' && typeof window.Audio !== 'undefined';
  const isSupported = hasAudio || hasWebSpeech;

  const [status, setStatus] = React.useState<SpeechStatus>('idle');
  const [activeSource, setActiveSource] = React.useState<string | null>(null);
  const [rate, setRateState] = React.useState<SpeechRate>(() => loadSpeechRate());
  const [selectedVoiceId, setSelectedVoiceIdState] = React.useState<string>(() =>
    loadSelectedVoiceId(language)
  );
  const [allBrowserVoices, setAllBrowserVoices] = React.useState<SpeechSynthesisVoice[]>(
    () => (hasWebSpeech ? window.speechSynthesis.getVoices() : [])
  );

  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const ttsAbortRef = React.useRef<AbortController | null>(null);
  const activeEngineRef = React.useRef<'neural' | 'browser' | null>(null);
  const lastPlaybackRef = React.useRef<{
    text: string;
    language: BibleLanguage;
    sourceId: string;
  } | null>(null);

  // Sync saved voice preference when active UI language changes
  React.useEffect(() => {
    setSelectedVoiceIdState(loadSelectedVoiceId(language));
  }, [language]);

  // Listen for browser Web Speech voices
  React.useEffect(() => {
    if (!hasWebSpeech) return;
    const synth = window.speechSynthesis;

    const handleVoicesChanged = () => {
      setAllBrowserVoices(synth.getVoices());
    };

    handleVoicesChanged();
    synth.addEventListener?.('voiceschanged', handleVoicesChanged);
    return () => {
      synth.removeEventListener?.('voiceschanged', handleVoicesChanged);
    };
  }, [hasWebSpeech]);

  const browserVoices = React.useMemo(
    () => sortBrowserVoices(allBrowserVoices, language),
    [allBrowserVoices, language]
  );

  const cleanupPlayback = React.useCallback(() => {
    ttsAbortRef.current?.abort();
    ttsAbortRef.current = null;

    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }

    if (hasWebSpeech) {
      window.speechSynthesis.cancel();
    }

    activeEngineRef.current = null;
  }, [hasWebSpeech]);

  React.useEffect(() => {
    return () => {
      cleanupPlayback();
    };
  }, [cleanupPlayback]);

  const stop = React.useCallback(() => {
    cleanupPlayback();
    lastPlaybackRef.current = null;
    setStatus('idle');
    setActiveSource(null);
  }, [cleanupPlayback]);

  const speakWithBrowser = React.useCallback(
    (
      text: string,
      targetLanguage: BibleLanguage,
      sourceId: string,
      playbackRate: SpeechRate,
      preferredVoiceURI?: string
    ) => {
      if (!hasWebSpeech || !text.trim()) {
        setStatus('idle');
        setActiveSource(null);
        return;
      }

      const synth = window.speechSynthesis;
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = SPEECH_LOCALE_BY_LANGUAGE[targetLanguage];
      utterance.rate = playbackRate;

      const availableVoices =
        allBrowserVoices.length > 0 ? allBrowserVoices : synth.getVoices();
      const matchedVoice =
        (preferredVoiceURI
          ? availableVoices.find((v) => v.voiceURI === preferredVoiceURI)
          : undefined) ?? pickBestVoice(availableVoices, targetLanguage);

      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onstart = () => {
        setStatus('speaking');
        setActiveSource(sourceId);
      };
      utterance.onpause = () => {
        setStatus('paused');
      };
      utterance.onresume = () => {
        setStatus('speaking');
      };
      utterance.onend = () => {
        activeEngineRef.current = null;
        setStatus('idle');
        setActiveSource(null);
      };
      utterance.onerror = () => {
        activeEngineRef.current = null;
        setStatus('idle');
        setActiveSource(null);
      };

      activeEngineRef.current = 'browser';
      lastPlaybackRef.current = { text, language: targetLanguage, sourceId };
      setStatus('speaking');
      setActiveSource(sourceId);
      synth.speak(utterance);
    },
    [allBrowserVoices, hasWebSpeech]
  );

  const speakWithNeural = React.useCallback(
    async (
      text: string,
      targetLanguage: BibleLanguage,
      sourceId: string,
      playbackRate: SpeechRate,
      requestedVoiceId: string
    ) => {
      const resolvedVoice = resolveNeuralVoice(targetLanguage, requestedVoiceId);
      const voiceId = resolvedVoice?.id;
      if (!hasAudio || !voiceId) {
        speakWithBrowser(text, targetLanguage, sourceId, playbackRate);
        return;
      }

      const trimmed = text.replace(/\s+/g, ' ').trim();
      const cacheKey = `${voiceId}:${trimmed}`;
      let objectUrl = clientAudioUrlCache.get(cacheKey);

      const controller = new AbortController();
      ttsAbortRef.current = controller;
      lastPlaybackRef.current = { text: trimmed, language: targetLanguage, sourceId };

      try {
        if (!objectUrl) {
          setStatus('loading');
          setActiveSource(sourceId);

          const response = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: trimmed,
              language: targetLanguage,
              voiceId,
            }),
            signal: controller.signal,
          });

          if (!response.ok) {
            throw new Error(`TTS endpoint responded with ${response.status}`);
          }

          const blob = await response.blob();
          if (controller.signal.aborted) return;

          if (clientAudioUrlCache.size >= MAX_CLIENT_AUDIO_CACHE) {
            const oldestEntry = clientAudioUrlCache.entries().next().value as
              | [string, string]
              | undefined;
            if (oldestEntry) {
              URL.revokeObjectURL(oldestEntry[1]);
              clientAudioUrlCache.delete(oldestEntry[0]);
            }
          }

          objectUrl = URL.createObjectURL(blob);
          clientAudioUrlCache.set(cacheKey, objectUrl);
        }

        if (controller.signal.aborted) return;

        const audio = new Audio(objectUrl);
        audio.playbackRate = playbackRate;
        audioRef.current = audio;
        activeEngineRef.current = 'neural';

        audio.onended = () => {
          audioRef.current = null;
          activeEngineRef.current = null;
          setStatus('idle');
          setActiveSource(null);
        };

        audio.onerror = () => {
          audioRef.current = null;
          activeEngineRef.current = null;
          speakWithBrowser(trimmed, targetLanguage, sourceId, playbackRate);
        };

        await audio.play();
        if (!controller.signal.aborted) {
          setStatus('speaking');
          setActiveSource(sourceId);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        // Seamless automatic fallback to best-ranked browser voice
        speakWithBrowser(trimmed, targetLanguage, sourceId, playbackRate);
      }
    },
    [hasAudio, speakWithBrowser]
  );

  const startPlayback = React.useCallback(
    (
      text: string,
      targetLanguage: BibleLanguage,
      sourceId: string,
      playbackRate: SpeechRate,
      voiceSelectionValue: string
    ) => {
      cleanupPlayback();
      const parsed = parseVoiceSelection(voiceSelectionValue);
      if (parsed.kind === 'browser') {
        speakWithBrowser(text, targetLanguage, sourceId, playbackRate, parsed.voiceURI);
      } else {
        void speakWithNeural(text, targetLanguage, sourceId, playbackRate, parsed.voiceId);
      }
    },
    [cleanupPlayback, speakWithBrowser, speakWithNeural]
  );

  const speak = React.useCallback(
    (text: string, targetLanguage: BibleLanguage, sourceId: string) => {
      startPlayback(text, targetLanguage, sourceId, rate, selectedVoiceId);
    },
    [rate, selectedVoiceId, startPlayback]
  );

  const togglePause = React.useCallback(() => {
    if (activeEngineRef.current === 'neural' && audioRef.current) {
      if (status === 'speaking') {
        audioRef.current.pause();
        setStatus('paused');
      } else if (status === 'paused') {
        void audioRef.current.play();
        setStatus('speaking');
      }
      return;
    }

    if (activeEngineRef.current === 'browser' && hasWebSpeech) {
      const synth = window.speechSynthesis;
      if (status === 'speaking') {
        synth.pause();
        setStatus('paused');
      } else if (status === 'paused') {
        synth.resume();
        setStatus('speaking');
      }
    }
  }, [hasWebSpeech, status]);

  const setRate = React.useCallback(
    (nextRate: SpeechRate) => {
      setRateState(nextRate);
      saveSpeechRate(nextRate);

      if (activeEngineRef.current === 'neural' && audioRef.current) {
        // Real-time speed change without restarting audio!
        audioRef.current.playbackRate = nextRate;
        return;
      }

      if (
        activeEngineRef.current === 'browser' &&
        status !== 'idle' &&
        lastPlaybackRef.current
      ) {
        const { text, language: playLang, sourceId } = lastPlaybackRef.current;
        startPlayback(text, playLang, sourceId, nextRate, selectedVoiceId);
      }
    },
    [selectedVoiceId, startPlayback, status]
  );

  const setSelectedVoiceId = React.useCallback(
    (nextVoiceId: string) => {
      setSelectedVoiceIdState(nextVoiceId);
      saveSelectedVoiceId(language, nextVoiceId);

      if (status !== 'idle' && lastPlaybackRef.current) {
        const { text, language: playLang, sourceId } = lastPlaybackRef.current;
        startPlayback(text, playLang, sourceId, rate, nextVoiceId);
      }
    },
    [language, rate, startPlayback, status]
  );

  return {
    isSupported,
    status,
    activeSource,
    rate,
    setRate,
    selectedVoiceId,
    setSelectedVoiceId,
    browserVoices,
    speak,
    togglePause,
    stop,
  };
}
