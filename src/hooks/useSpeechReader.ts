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

export interface SpeechQueueItem {
  id: string | number;
  text: string;
}

export interface UseSpeechReaderResult {
  isSupported: boolean;
  status: SpeechStatus;
  activeSource: string | null;
  activeQueueItemId: string | number | null;
  rate: SpeechRate;
  setRate: (nextRate: SpeechRate) => void;
  selectedVoiceId: string;
  setSelectedVoiceId: (nextVoiceId: string) => void;
  browserVoices: SpeechSynthesisVoice[];
  speak: (text: string, language: BibleLanguage, sourceId: string) => void;
  speakQueue: (
    items: SpeechQueueItem[],
    language: BibleLanguage,
    sourceId: string,
    startIndex?: number
  ) => void;
  togglePause: () => void;
  stop: () => void;
}

const MAX_CLIENT_AUDIO_CACHE = 80;
const clientAudioUrlCache = new Map<string, string>();
const inflightAudioRequests = new Map<string, Promise<string>>();

async function fetchNeuralAudioUrl(
  text: string,
  language: BibleLanguage,
  voiceId: string,
  signal?: AbortSignal
): Promise<string> {
  const trimmed = text.replace(/\s+/g, ' ').trim();
  const cacheKey = `${voiceId}:${trimmed}`;
  const cached = clientAudioUrlCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const inflight = inflightAudioRequests.get(cacheKey);
  if (inflight) {
    return inflight;
  }

  const requestPromise = (async () => {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: trimmed,
        language,
        voiceId,
      }),
      signal,
    });

    if (!response.ok) {
      throw new Error(`TTS endpoint responded with ${response.status}`);
    }

    const blob = await response.blob();
    if (clientAudioUrlCache.size >= MAX_CLIENT_AUDIO_CACHE) {
      const oldestEntry = clientAudioUrlCache.entries().next().value as
        | [string, string]
        | undefined;
      if (oldestEntry) {
        URL.revokeObjectURL(oldestEntry[1]);
        clientAudioUrlCache.delete(oldestEntry[0]);
      }
    }

    const objectUrl = URL.createObjectURL(blob);
    clientAudioUrlCache.set(cacheKey, objectUrl);
    return objectUrl;
  })();

  inflightAudioRequests.set(cacheKey, requestPromise);
  try {
    return await requestPromise;
  } finally {
    inflightAudioRequests.delete(cacheKey);
  }
}

interface ActiveQueueState {
  items: SpeechQueueItem[];
  index: number;
  language: BibleLanguage;
  sourceId: string;
}

export function useSpeechReader(language: BibleLanguage): UseSpeechReaderResult {
  const hasWebSpeech =
    typeof window !== 'undefined' &&
    typeof window.speechSynthesis !== 'undefined' &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  const hasAudio = typeof window !== 'undefined' && typeof window.Audio !== 'undefined';
  const isSupported = hasAudio || hasWebSpeech;

  const [status, setStatus] = React.useState<SpeechStatus>('idle');
  const [activeSource, setActiveSource] = React.useState<string | null>(null);
  const [activeQueueItemId, setActiveQueueItemId] = React.useState<string | number | null>(
    null
  );
  const [rate, setRateState] = React.useState<SpeechRate>(() => loadSpeechRate());
  const [selectedVoiceId, setSelectedVoiceIdState] = React.useState<string>(() =>
    loadSelectedVoiceId(language)
  );
  const [allBrowserVoices, setAllBrowserVoices] = React.useState<SpeechSynthesisVoice[]>(
    () => (hasWebSpeech ? window.speechSynthesis.getVoices() : [])
  );

  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const ttsAbortRef = React.useRef<AbortController | null>(null);
  const prefetchAbortRef = React.useRef<AbortController | null>(null);
  const activeEngineRef = React.useRef<'neural' | 'browser' | null>(null);
  const sessionIdRef = React.useRef(0);
  const queueStateRef = React.useRef<ActiveQueueState | null>(null);
  const rateRef = React.useRef<SpeechRate>(rate);
  const voiceSelectionRef = React.useRef<string>(selectedVoiceId);
  const allBrowserVoicesRef = React.useRef<SpeechSynthesisVoice[]>(allBrowserVoices);

  rateRef.current = rate;
  voiceSelectionRef.current = selectedVoiceId;
  allBrowserVoicesRef.current = allBrowserVoices;

  // Sync saved voice preference when active UI language changes
  React.useEffect(() => {
    const saved = loadSelectedVoiceId(language);
    setSelectedVoiceIdState(saved);
    voiceSelectionRef.current = saved;
  }, [language]);

  // Listen for browser Web Speech voices
  React.useEffect(() => {
    if (!hasWebSpeech) return;
    const synth = window.speechSynthesis;

    const handleVoicesChanged = () => {
      const next = synth.getVoices();
      setAllBrowserVoices(next);
      allBrowserVoicesRef.current = next;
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

  const cleanupMediaOnly = React.useCallback(() => {
    ttsAbortRef.current?.abort();
    ttsAbortRef.current = null;
    prefetchAbortRef.current?.abort();
    prefetchAbortRef.current = null;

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
      sessionIdRef.current += 1;
      cleanupMediaOnly();
    };
  }, [cleanupMediaOnly]);

  const finishPlayback = React.useCallback((sessionId: number) => {
    if (sessionIdRef.current !== sessionId) return;
    activeEngineRef.current = null;
    queueStateRef.current = null;
    setStatus('idle');
    setActiveSource(null);
    setActiveQueueItemId(null);
  }, []);

  const stop = React.useCallback(() => {
    sessionIdRef.current += 1;
    cleanupMediaOnly();
    queueStateRef.current = null;
    setStatus('idle');
    setActiveSource(null);
    setActiveQueueItemId(null);
  }, [cleanupMediaOnly]);

  const playIndexRef = React.useRef<
    (sessionId: number, index: number, voiceOverride?: string) => void
  >(() => {});

  const speakBrowserItem = React.useCallback(
    (
      sessionId: number,
      text: string,
      targetLanguage: BibleLanguage,
      sourceId: string,
      itemId: string | number | null,
      preferredVoiceURI?: string,
      onComplete?: () => void
    ) => {
      if (sessionIdRef.current !== sessionId) return;
      if (!hasWebSpeech || !text.trim()) {
        finishPlayback(sessionId);
        return;
      }

      const synth = window.speechSynthesis;
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = SPEECH_LOCALE_BY_LANGUAGE[targetLanguage];
      utterance.rate = rateRef.current;

      const availableVoices =
        allBrowserVoicesRef.current.length > 0
          ? allBrowserVoicesRef.current
          : synth.getVoices();
      const matchedVoice =
        (preferredVoiceURI
          ? availableVoices.find((v) => v.voiceURI === preferredVoiceURI)
          : undefined) ?? pickBestVoice(availableVoices, targetLanguage);

      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onstart = () => {
        if (sessionIdRef.current !== sessionId) return;
        setStatus('speaking');
        setActiveSource(sourceId);
        setActiveQueueItemId(itemId);
      };
      utterance.onpause = () => {
        if (sessionIdRef.current !== sessionId) return;
        setStatus('paused');
      };
      utterance.onresume = () => {
        if (sessionIdRef.current !== sessionId) return;
        setStatus('speaking');
      };
      utterance.onend = () => {
        if (sessionIdRef.current !== sessionId) return;
        if (onComplete) {
          onComplete();
        } else {
          finishPlayback(sessionId);
        }
      };
      utterance.onerror = () => {
        finishPlayback(sessionId);
      };

      activeEngineRef.current = 'browser';
      setStatus('speaking');
      setActiveSource(sourceId);
      setActiveQueueItemId(itemId);
      synth.speak(utterance);
    },
    [finishPlayback, hasWebSpeech]
  );

  const playIndex = React.useCallback(
    async (sessionId: number, index: number, voiceOverride?: string) => {
      if (sessionIdRef.current !== sessionId) return;
      const queue = queueStateRef.current;
      if (!queue || index < 0 || index >= queue.items.length) {
        finishPlayback(sessionId);
        return;
      }

      queue.index = index;
      const item = queue.items[index];
      const itemId = queue.items.length > 1 ? item.id : null;
      const hasNext = index + 1 < queue.items.length;

      const advanceNext = () => {
        if (sessionIdRef.current !== sessionId) return;
        if (hasNext) {
          void playIndexRef.current(sessionId, index + 1);
        } else {
          finishPlayback(sessionId);
        }
      };

      cleanupMediaOnly();

      const voiceValue = voiceOverride ?? voiceSelectionRef.current;
      const parsed = parseVoiceSelection(voiceValue);

      if (parsed.kind === 'browser') {
        speakBrowserItem(
          sessionId,
          item.text,
          queue.language,
          queue.sourceId,
          itemId,
          parsed.voiceURI,
          advanceNext
        );
        return;
      }

      const resolvedVoice = resolveNeuralVoice(queue.language, parsed.voiceId);
      if (!hasAudio || !resolvedVoice) {
        speakBrowserItem(
          sessionId,
          item.text,
          queue.language,
          queue.sourceId,
          itemId,
          undefined,
          advanceNext
        );
        return;
      }

      const controller = new AbortController();
      ttsAbortRef.current = controller;

      setStatus('loading');
      setActiveSource(queue.sourceId);
      setActiveQueueItemId(itemId);

      try {
        const objectUrl = await fetchNeuralAudioUrl(
          item.text,
          queue.language,
          resolvedVoice.id,
          controller.signal
        );

        if (sessionIdRef.current !== sessionId || controller.signal.aborted) {
          return;
        }

        const audio = new Audio(objectUrl);
        audio.playbackRate = rateRef.current;
        audioRef.current = audio;
        activeEngineRef.current = 'neural';

        audio.onended = () => {
          audioRef.current = null;
          advanceNext();
        };

        audio.onerror = () => {
          audioRef.current = null;
          speakBrowserItem(
            sessionId,
            item.text,
            queue.language,
            queue.sourceId,
            itemId,
            undefined,
            advanceNext
          );
        };

        await audio.play();
        if (sessionIdRef.current !== sessionId || controller.signal.aborted) {
          audio.pause();
          return;
        }

        setStatus('speaking');
        setActiveSource(queue.sourceId);
        setActiveQueueItemId(itemId);

        // Background prefetch of the next verse for gapless auto-advance
        if (hasNext) {
          const nextItem = queue.items[index + 1];
          const prefetchController = new AbortController();
          prefetchAbortRef.current = prefetchController;
          void fetchNeuralAudioUrl(
            nextItem.text,
            queue.language,
            resolvedVoice.id,
            prefetchController.signal
          ).catch(() => {
            // Prefetch failures are harmless; playIndex will handle or fallback on demand
          });
        }
      } catch (err) {
        if (
          sessionIdRef.current !== sessionId ||
          (err instanceof DOMException && err.name === 'AbortError')
        ) {
          return;
        }
        // Seamless automatic fallback to best-ranked browser voice
        speakBrowserItem(
          sessionId,
          item.text,
          queue.language,
          queue.sourceId,
          itemId,
          undefined,
          advanceNext
        );
      }
    },
    [cleanupMediaOnly, finishPlayback, hasAudio, speakBrowserItem]
  );

  playIndexRef.current = playIndex;

  const speakQueue = React.useCallback(
    (
      items: SpeechQueueItem[],
      targetLanguage: BibleLanguage,
      sourceId: string,
      startIndex = 0
    ) => {
      if (!isSupported || items.length === 0) return;
      const clampedStart = Math.max(0, Math.min(startIndex, items.length - 1));
      const nextSessionId = sessionIdRef.current + 1;
      sessionIdRef.current = nextSessionId;
      queueStateRef.current = {
        items,
        index: clampedStart,
        language: targetLanguage,
        sourceId,
      };
      void playIndex(nextSessionId, clampedStart);
    },
    [isSupported, playIndex]
  );

  const speak = React.useCallback(
    (text: string, targetLanguage: BibleLanguage, sourceId: string) => {
      if (!text.trim()) return;
      speakQueue([{ id: sourceId, text }], targetLanguage, sourceId, 0);
    },
    [speakQueue]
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
      rateRef.current = nextRate;
      saveSpeechRate(nextRate);

      if (activeEngineRef.current === 'neural' && audioRef.current) {
        audioRef.current.playbackRate = nextRate;
        return;
      }

      if (
        activeEngineRef.current === 'browser' &&
        status !== 'idle' &&
        queueStateRef.current
      ) {
        const currentSession = sessionIdRef.current + 1;
        sessionIdRef.current = currentSession;
        void playIndex(currentSession, queueStateRef.current.index);
      }
    },
    [playIndex, status]
  );

  const setSelectedVoiceId = React.useCallback(
    (nextVoiceId: string) => {
      setSelectedVoiceIdState(nextVoiceId);
      voiceSelectionRef.current = nextVoiceId;
      saveSelectedVoiceId(language, nextVoiceId);

      if (status !== 'idle' && queueStateRef.current) {
        const currentSession = sessionIdRef.current + 1;
        sessionIdRef.current = currentSession;
        void playIndex(currentSession, queueStateRef.current.index, nextVoiceId);
      }
    },
    [language, playIndex, status]
  );

  return {
    isSupported,
    status,
    activeSource,
    activeQueueItemId,
    rate,
    setRate,
    selectedVoiceId,
    setSelectedVoiceId,
    browserVoices,
    speak,
    speakQueue,
    togglePause,
    stop,
  };
}
