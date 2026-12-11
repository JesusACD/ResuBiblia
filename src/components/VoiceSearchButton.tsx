import { Loader2, Mic, MicOff } from 'lucide-react';
import { BibleLanguage } from '../types/bible';
import { translations } from '../data/translations';

interface VoiceSearchButtonProps {
  language: BibleLanguage;
  isSupported: boolean;
  isListening: boolean;
  isTranscribing?: boolean;
  disabled?: boolean;
  onClick: () => void;
  size?: 'sm' | 'md';
}

export function VoiceSearchButton({
  language,
  isSupported,
  isListening,
  isTranscribing = false,
  disabled = false,
  onClick,
  size = 'md',
}: VoiceSearchButtonProps) {
  if (!isSupported) return null;

  const t = translations[language];
  const label = isTranscribing
    ? t.voiceTranscribing
    : isListening
      ? t.voiceSearchStop
      : t.voiceSearchStart;
  const dims = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  const iconDims = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={(disabled && !isListening) || isTranscribing}
      aria-pressed={isListening}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center ${dims} rounded transition-all ${
        isListening
          ? 'bg-[#8b2626] text-[#fbf5e8] dark:bg-[#d4a853] dark:text-[#19110a] ring-2 ring-[#8b2626]/40 dark:ring-[#d4a853]/45 animate-pulse'
          : isTranscribing
            ? 'bg-[#efe2c6] dark:bg-[#2a2017] text-[#8b2626] dark:text-[#d4a853]'
            : 'text-[#7c5d32] dark:text-[#c7a978] hover:text-[#8b2626] dark:hover:text-[#e7c985] hover:bg-[#efe2c6]/70 dark:hover:bg-[#2a2017]'
      } disabled:opacity-45 disabled:cursor-not-allowed`}
    >
      {isTranscribing ? (
        <Loader2 className={`${iconDims} animate-spin`} aria-hidden="true" />
      ) : isListening ? (
        <MicOff className={iconDims} aria-hidden="true" />
      ) : (
        <Mic className={iconDims} aria-hidden="true" />
      )}
    </button>
  );
}
