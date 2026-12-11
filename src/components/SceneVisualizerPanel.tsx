import React from 'react';
import {
  Download,
  Palette,
  RefreshCw,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import {
  BibleLanguage,
  BibleVerse,
  SceneArtStyle,
  VerseSceneResult,
} from '../types/bible';
import { SCENE_ART_STYLES } from '../data/sceneStyles';
import { getBookName } from '../data/bookTranslations';
import { translations } from '../data/translations';
import {
  fetchVerseScene,
  getCachedVerseScene,
  loadSceneStyle,
  saveSceneStyle,
  VisualizeApiError,
} from '../services/visualizeApi';
import { formatVerseRefRange } from '../utils/storage';

interface SceneVisualizerPanelProps {
  verse: BibleVerse;
  language: BibleLanguage;
  onClose: () => void;
}

export function SceneVisualizerPanel({
  verse,
  language,
  onClose,
}: SceneVisualizerPanelProps) {
  const [style, setStyle] = React.useState<SceneArtStyle>(() => loadSceneStyle());
  const [scene, setScene] = React.useState<VerseSceneResult | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const abortRef = React.useRef<AbortController | null>(null);

  const t = translations[language];
  const displayBookName = getBookName(verse.bookId, language);
  const rangeLabel = formatVerseRefRange(verse.verse, verse.endVerse);

  const styleLabels: Record<SceneArtStyle, string> = {
    painting: t.sceneStylePainting,
    watercolor: t.sceneStyleWatercolor,
    cinematic: t.sceneStyleCinematic,
    engraving: t.sceneStyleEngraving,
  };

  // Restore cached scene on verse/style/language change without spending quota
  React.useEffect(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    setError(null);

    const cached = getCachedVerseScene(
      verse.bookId,
      verse.chapter,
      verse.verse,
      language,
      style,
      verse.endVerse
    );
    setScene(cached);

    return () => {
      abortRef.current?.abort();
    };
  }, [verse.bookId, verse.chapter, verse.verse, verse.endVerse, language, style]);

  const handleSelectStyle = (nextStyle: SceneArtStyle) => {
    setStyle(nextStyle);
    saveSceneStyle(nextStyle);
  };

  const handleGenerate = async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      setLoading(true);
      setError(null);
      const result = await fetchVerseScene({
        bookId: verse.bookId,
        book: displayBookName,
        chapter: verse.chapter,
        verse: verse.verse,
        endVerse: verse.endVerse,
        text: verse.text,
        language,
        style,
        signal: controller.signal,
      });
      if (!controller.signal.aborted) {
        setScene(result);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (!controller.signal.aborted) {
        if (err instanceof VisualizeApiError && err.code === 'IMAGE_CONFIG_ERROR') {
          setError(t.sceneConfigError);
        } else {
          setError(t.sceneError);
        }
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  };

  const handleDownload = () => {
    if (!scene) return;
    const rangeSlug = verse.endVerse ? `${verse.verse}-${verse.endVerse}` : String(verse.verse);
    const ext = scene.imageDataUrl.includes('image/png') ? 'png' : 'jpg';
    const link = document.createElement('a');
    link.download = `resubiblia-scene-${verse.bookId.toLowerCase()}-${verse.chapter}-${rangeSlug}-${scene.style}.${ext}`;
    link.href = scene.imageDataUrl;
    link.click();
  };

  return (
    <section className="border-b border-slate-200/80 dark:border-slate-700/80 bg-gradient-to-b from-amber-50/40 via-slate-50/70 to-slate-50/90 dark:from-amber-950/15 dark:via-slate-900/60 dark:to-slate-900/70 p-5 sm:p-6 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">
            <Palette className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
              {t.scenePanelTitle}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {displayBookName} {verse.chapter}:{rangeLabel}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Style selector */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {t.sceneStyleLabel}:
        </span>
        <div
          role="group"
          aria-label={t.sceneStyleLabel}
          className="flex flex-wrap gap-1.5"
        >
          {SCENE_ART_STYLES.map((item) => {
            const selected = item.id === style;
            return (
              <button
                key={item.id}
                type="button"
                disabled={loading}
                onClick={() => handleSelectStyle(item.id)}
                aria-pressed={selected}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  selected
                    ? 'bg-amber-600 border-amber-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-400 dark:hover:border-amber-600'
                }`}
              >
                {styleLabels[item.id]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content area */}
      {loading ? (
        <div className="space-y-3" aria-live="polite">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-amber-700 dark:text-amber-300">
            <Sparkles className="w-4 h-4 animate-pulse" aria-hidden="true" />
            <span>{t.sceneLoading}</span>
          </div>
          <div className="w-full aspect-[4/3] max-h-[380px] rounded-xl bg-slate-200/70 dark:bg-slate-800 animate-pulse border border-slate-200 dark:border-slate-700" />
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 p-4 space-y-3"
        >
          <p className="text-sm text-amber-900 dark:text-amber-200 leading-relaxed">
            {error}
          </p>
          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.retry}</span>
          </button>
        </div>
      ) : scene ? (
        <figure className="space-y-3">
          <div className="overflow-hidden rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-900/10 shadow-md">
            <img
              src={scene.imageDataUrl}
              alt={scene.caption}
              className="w-full max-h-[460px] object-cover block"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <figcaption className="space-y-1">
              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                {scene.caption}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t.sceneDisclaimer}
              </p>
            </figcaption>

            <button
              type="button"
              onClick={handleDownload}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.sceneDownload}</span>
            </button>
          </div>
        </figure>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-white/80 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700">
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl">
            {t.sceneDescription}
          </p>
          <button
            type="button"
            onClick={handleGenerate}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 shadow-sm transition-colors"
          >
            <Wand2 className="w-4 h-4" aria-hidden="true" />
            <span>{t.sceneGenerate}</span>
          </button>
        </div>
      )}
    </section>
  );
}
