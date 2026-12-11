import React from 'react';
import { Check, Copy, Download, RectangleVertical, Square, X } from 'lucide-react';
import { BibleLanguage, BibleVerse } from '../types/bible';
import { getBookName } from '../data/bookTranslations';
import { translations } from '../data/translations';
import { formatVerseRefRange } from '../utils/storage';
import {
  renderVerseCardToCanvas,
  VERSE_IMAGE_THEMES,
  VerseImageFormat,
  VerseImageThemeId,
} from '../utils/verseImage';

interface VerseImageModalProps {
  verse: BibleVerse;
  language: BibleLanguage;
  onClose: () => void;
}

export function VerseImageModal({ verse, language, onClose }: VerseImageModalProps) {
  const [themeId, setThemeId] = React.useState<VerseImageThemeId>('indigo');
  const [format, setFormat] = React.useState<VerseImageFormat>('square');
  const [copiedImage, setCopiedImage] = React.useState(false);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  const t = translations[language];
  const displayBookName = getBookName(verse.bookId, language);
  const rangeLabel = formatVerseRefRange(verse.verse, verse.endVerse);
  const reference = `${displayBookName} ${verse.chapter}:${rangeLabel}`;

  const themeLabels: Record<VerseImageThemeId, string> = {
    indigo: t.themeIndigo,
    parchment: t.themeParchment,
    emerald: t.themeEmerald,
    sunset: t.themeSunset,
  };

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  React.useEffect(() => {
    if (!canvasRef.current) return;
    renderVerseCardToCanvas(canvasRef.current, {
      text: verse.text,
      reference,
      versionName: verse.translationName,
      language,
      themeId,
      format,
    });
  }, [verse.text, verse.translationName, reference, language, themeId, format]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rangeSlug = verse.endVerse ? `${verse.verse}-${verse.endVerse}` : String(verse.verse);
    const filename = `resubiblia-${verse.bookId.toLowerCase()}-${verse.chapter}-${rangeSlug}-${format}.png`;

    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleCopyImage = () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) {
      return;
    }

    canvas.toBlob(async (blob) => {
      if (!blob) return;
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setCopiedImage(true);
        window.setTimeout(() => setCopiedImage(false), 2000);
      } catch {
        // Clipboard image write denied or unsupported
      }
    }, 'image/png');
  };

  const supportsClipboardImage =
    typeof window !== 'undefined' &&
    typeof ClipboardItem !== 'undefined' &&
    Boolean(navigator.clipboard?.write);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="verse-image-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f0a06]/75 backdrop-blur-sm p-4 overflow-y-auto"
    >
      <div className="w-full max-w-2xl bg-[#fbf5e8] dark:bg-[#1c1510] rounded-xl shadow-2xl border border-[#c7a978]/70 dark:border-[#d4a853]/30 overflow-hidden my-auto">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#d6c29f]/70 dark:border-[#d4a853]/20">
          <h3
            id="verse-image-modal-title"
            className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-[#291e14] dark:text-[#e7c985]"
          >
            ✦ {t.imageModalTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-1.5 rounded text-[#7a6040] dark:text-[#b5966a] hover:text-[#291e14] dark:hover:text-[#f2e6d0] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Canvas preview */}
          <div className="md:col-span-7 flex items-center justify-center bg-[#efe3cb]/80 dark:bg-[#120d09] rounded-lg p-4 border border-[#d4bf99]/70 dark:border-[#d4a853]/20">
            <canvas
              ref={canvasRef}
              className={`rounded-lg shadow-lg max-w-full ${
                format === 'story' ? 'max-h-[380px] w-auto' : 'max-h-[340px] w-auto'
              }`}
            />
          </div>

          {/* Controls */}
          <div className="md:col-span-5 space-y-5">
            {/* Theme selector */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.imageTheme}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {VERSE_IMAGE_THEMES.map((theme) => {
                  const selected = theme.id === themeId;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => setThemeId(theme.id)}
                      className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-medium text-start transition-all ${
                        selected
                          ? 'border-indigo-500 ring-2 ring-indigo-500/30 bg-indigo-50/50 dark:bg-indigo-950/40 text-slate-900 dark:text-white'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <span
                        className={`shrink-0 w-5 h-5 rounded-md bg-gradient-to-br ${theme.swatchClass} border border-black/15`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{themeLabels[theme.id]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Format selector */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.imageFormat}
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormat('square')}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
                    format === 'square'
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Square className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.formatSquare}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFormat('story')}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
                    format === 'story'
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <RectangleVertical className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.formatStory}</span>
                </button>
              </div>
            </div>

            {/* Action buttons */}
            <div className="pt-2 space-y-2.5">
              <button
                type="button"
                onClick={handleDownload}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md font-display text-xs font-semibold uppercase tracking-[0.12em] text-[#fbf5e8] bg-gradient-to-b from-[#8b2626] to-[#6b1b1b] hover:from-[#9c2d2d] hover:to-[#7a2020] dark:from-[#c49642] dark:to-[#9b7128] dark:text-[#19110a] dark:hover:from-[#d4a853] shadow-sm transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{t.downloadPng}</span>
              </button>

              {supportsClipboardImage && (
                <button
                  type="button"
                  onClick={handleCopyImage}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                  {copiedImage ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>{t.imageCopied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>{t.copyImage}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
