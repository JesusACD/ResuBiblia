import React from 'react';
import { BibleLanguage } from '../types/bible';
import { translations } from '../data/translations';

export type VoiceSearchError =
  | 'not-allowed'
  | 'no-speech'
  | 'silent-mic'
  | 'network'
  | 'unsupported';

export function getVoiceErrorMessage(
  error: VoiceSearchError | null,
  language: BibleLanguage,
  deviceLabel?: string | null
): string | null {
  if (!error) return null;
  const t = translations[language];
  if (error === 'not-allowed') return t.voiceErrorPermission;
  if (error === 'silent-mic') {
    return deviceLabel
      ? t.voiceErrorSilentMicWithDevice.replace('{device}', deviceLabel)
      : t.voiceErrorSilentMic;
  }
  if (error === 'no-speech') return t.voiceErrorNoSpeech;
  return t.voiceErrorGeneric;
}

const PREFERRED_MIME_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/ogg;codecs=opus',
  'audio/mp4',
];

function pickRecorderMimeType(): string {
  if (
    typeof MediaRecorder === 'undefined' ||
    typeof MediaRecorder.isTypeSupported !== 'function'
  ) {
    return '';
  }
  for (const mime of PREFERRED_MIME_TYPES) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return '';
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () =>
      reject(reader.error ?? new Error('Failed to read recorded audio'));
    reader.readAsDataURL(blob);
  });
}

function isMediaRecorderSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined'
  );
}

export interface UseVoiceSearchOptions {
  language: BibleLanguage;
  onInterim?: (transcript: string) => void;
  onFinal: (transcript: string) => void;
}

export interface UseVoiceSearchResult {
  isSupported: boolean;
  isListening: boolean;
  isTranscribing: boolean;
  audioLevel: number;
  deviceLabel: string | null;
  error: VoiceSearchError | null;
  startListening: () => void;
  stopListening: () => void;
  toggleListening: () => void;
  clearError: () => void;
}

const SPEECH_THRESHOLD_RMS = 0.008;
const DIGITAL_SILENCE_RMS = 0.0004;
const SILENCE_AFTER_SPEECH_MS = 1400;
const AUTO_STOP_FALLBACK_MS = 5500;
const MAX_RECORDING_MS = 10000;

export function useVoiceSearch({
  language,
  onFinal,
}: UseVoiceSearchOptions): UseVoiceSearchResult {
  const isSupported = isMediaRecorderSupported();
  const [isListening, setIsListening] = React.useState(false);
  const [isTranscribing, setIsTranscribing] = React.useState(false);
  const [audioLevel, setAudioLevel] = React.useState(0);
  const [deviceLabel, setDeviceLabel] = React.useState<string | null>(null);
  const [error, setError] = React.useState<VoiceSearchError | null>(null);

  const recorderRef = React.useRef<MediaRecorder | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const audioContextRef = React.useRef<AudioContext | null>(null);
  const pollIntervalRef = React.useRef<number | null>(null);
  const maxTimerRef = React.useRef<number | null>(null);
  const chunksRef = React.useRef<Blob[]>([]);
  const speechDetectedRef = React.useRef(false);
  const maxRmsRef = React.useRef(0);
  const analyserActiveRef = React.useRef(false);
  const unmountedRef = React.useRef(false);
  const finalCallbackRef = React.useRef(onFinal);

  React.useEffect(() => {
    finalCallbackRef.current = onFinal;
  }, [onFinal]);

  const cleanupCaptureResources = React.useCallback(() => {
    if (pollIntervalRef.current !== null) {
      window.clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
    if (maxTimerRef.current !== null) {
      window.clearTimeout(maxTimerRef.current);
      maxTimerRef.current = null;
    }
    if (audioContextRef.current) {
      void audioContextRef.current.close().catch(() => undefined);
      audioContextRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  React.useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        try {
          recorderRef.current.stop();
        } catch {
          // Ignore cleanup stop errors
        }
      }
      recorderRef.current = null;
      cleanupCaptureResources();
    };
  }, [cleanupCaptureResources]);

  const stopListening = React.useCallback(() => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop();
      } catch {
        cleanupCaptureResources();
        setIsListening(false);
      }
    } else {
      cleanupCaptureResources();
      setIsListening(false);
    }
  }, [cleanupCaptureResources]);

  const startListening = React.useCallback(() => {
    if (!isMediaRecorderSupported()) {
      setError('unsupported');
      return;
    }

    if (isTranscribing) return;

    setError(null);
    chunksRef.current = [];
    speechDetectedRef.current = false;
    maxRmsRef.current = 0;
    analyserActiveRef.current = false;

    void (async () => {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
        if (unmountedRef.current) return;
        const errName = err instanceof DOMException ? err.name : '';
        if (
          errName === 'NotAllowedError' ||
          errName === 'PermissionDeniedError' ||
          errName === 'SecurityError'
        ) {
          setError('not-allowed');
        } else {
          setError('network');
        }
        return;
      }

      if (unmountedRef.current) {
        for (const track of stream.getTracks()) track.stop();
        return;
      }

      streamRef.current = stream;
      const activeTrack = stream.getAudioTracks()[0];
      const trackLabel = activeTrack?.label?.trim() || null;
      setDeviceLabel(trackLabel);

      const mimeType = pickRecorderMimeType();
      let recorder: MediaRecorder;
      try {
        recorder = mimeType
          ? new MediaRecorder(stream, { mimeType })
          : new MediaRecorder(stream);
      } catch {
        recorder = new MediaRecorder(stream);
      }

      recorderRef.current = recorder;
      const recordedMime = recorder.mimeType || mimeType || 'audio/webm';

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        cleanupCaptureResources();
        recorderRef.current = null;
        if (unmountedRef.current) return;

        setIsListening(false);

        const chunks = chunksRef.current;
        chunksRef.current = [];

        if (chunks.length === 0) {
          setError('no-speech');
          return;
        }

        // If WebAudio measured literally flat 0.000 digital silence, the selected mic
        // is muted or wrong—report clearly instead of sending blank audio to Whisper.
        if (analyserActiveRef.current && maxRmsRef.current < DIGITAL_SILENCE_RMS) {
          setError('silent-mic');
          return;
        }

        const audioBlob = new Blob(chunks, { type: recordedMime });
        if (audioBlob.size < 250) {
          setError('no-speech');
          return;
        }

        void (async () => {
          setIsTranscribing(true);
          try {
            const audioBase64 = await blobToBase64(audioBlob);
            const response = await fetch('/api/transcribe', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
              },
              body: JSON.stringify({
                audioBase64,
                mimeType: recordedMime,
                language,
              }),
            });

            if (unmountedRef.current) return;

            if (!response.ok) {
              setError('network');
              return;
            }

            const payload = (await response.json()) as { text?: string };
            const transcript = (payload.text ?? '').trim();
            if (!transcript) {
              setError('no-speech');
              return;
            }

            finalCallbackRef.current(transcript);
          } catch {
            if (!unmountedRef.current) {
              setError('network');
            }
          } finally {
            if (!unmountedRef.current) {
              setIsTranscribing(false);
            }
          }
        })();
      };

      // Live volume monitor + auto-stop detector
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          const audioCtx = new AudioCtx();
          audioContextRef.current = audioCtx;
          if (audioCtx.state === 'suspended') {
            await audioCtx.resume().catch(() => undefined);
          }
          const source = audioCtx.createMediaStreamSource(stream);
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 1024;
          source.connect(analyser);

          analyserActiveRef.current = audioCtx.state === 'running';
          const samples = new Float32Array(analyser.fftSize);
          const startedAt = Date.now();
          let lastLoudAt = startedAt;

          pollIntervalRef.current = window.setInterval(() => {
            if (!recorderRef.current || recorderRef.current.state !== 'recording') {
              return;
            }
            if (audioCtx.state === 'running') {
              analyserActiveRef.current = true;
            }
            analyser.getFloatTimeDomainData(samples);
            let sumSq = 0;
            for (let i = 0; i < samples.length; i += 1) {
              sumSq += samples[i] * samples[i];
            }
            const rms = Math.sqrt(sumSq / samples.length);
            if (rms > maxRmsRef.current) {
              maxRmsRef.current = rms;
            }
            setAudioLevel(Math.min(1, rms * 14));

            const now = Date.now();
            if (rms >= SPEECH_THRESHOLD_RMS) {
              speechDetectedRef.current = true;
              lastLoudAt = now;
            } else if (
              speechDetectedRef.current &&
              now - lastLoudAt >= SILENCE_AFTER_SPEECH_MS
            ) {
              recorderRef.current.stop();
            } else if (
              !speechDetectedRef.current &&
              now - startedAt >= AUTO_STOP_FALLBACK_MS
            ) {
              recorderRef.current.stop();
            }
          }, 90);
        }
      } catch {
        // Fallback cleanly to manual stop or max timer
      }

      maxTimerRef.current = window.setTimeout(() => {
        if (recorderRef.current && recorderRef.current.state === 'recording') {
          recorderRef.current.stop();
        }
      }, MAX_RECORDING_MS);

      recorder.start(250);
      setIsListening(true);
    })();
  }, [cleanupCaptureResources, isTranscribing, language]);

  const toggleListening = React.useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  const clearError = React.useCallback(() => setError(null), []);

  return {
    isSupported,
    isListening,
    isTranscribing,
    audioLevel,
    deviceLabel,
    error,
    startListening,
    stopListening,
    toggleListening,
    clearError,
  };
}
