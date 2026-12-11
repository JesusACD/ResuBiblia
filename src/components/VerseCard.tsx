import React from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Database,
  Globe2,
  Landmark,
  Lightbulb,
  RefreshCw,
  Share2,
  Sparkles,
} from 'lucide-react';
import { BibleLanguage, BibleVerse, VerseAnalysis } from '../types/bible';
import { getCachedVerseAnalysis, getVerseAnalysis } from '../services/groqApi';
import { ApiError } from '../services/bibleApi';
import { getBookName } from '../data/bookTranslations';
import { translations } from '../data/translations';

interface VerseCardProps {
  verse: BibleVerse;
  language: BibleLanguage;
  isFavorite: boolean;
  onToggleFavorite: (verse: BibleVerse) => void;
  onNavigateVerse?: (nextVerse: number) => void;
  isVerseLoading?: boolean;
}

export function VerseCard({
  verse,
  language,
  isFavorite,
  onToggleFavorite,
  onNavigateVerse,
  isVerseLoading = false,
}: VerseCardProps) {
  const [analysis, setAnalysis] = React.useState<VerseAnalysis | null>(null);
  const [fromCache, setFromCache] = React.useState(false);
  const [analysisError, setAnalysisError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [copiedVerse, setCopiedVerse] = React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);
  const [copiedAnalysis, setCopiedAnalysis] = React.useState(false);
  const abortRef = React.useRef<AbortController | null>(null);

  const t = translations[language];
  const displayBookName = getBookName(verse.bookId, language);
  const canGoPrevious = verse.verse > 1;
  const canGoNext = verse.totalVerses > 0 && verse.verse < verse.totalVerses;

  // On verse or language change: abort pending AI requests and ONLY restore local cache (0 tokens spent)
  React.useEffect(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    setAnalysisError(null);
    setCopiedVerse(false);
    setCopiedLink(false);
    setCopiedAnalysis(false);

    const cached = getCachedVerseAnalysis(
      verse.bookId,
      verse.chapter,
      verse.verse,
      language
    );
    setAnalysis(cached);
    setFromCache(Boolean(cached));

    return () => {
      abortRef.current?.abort();
    };
  }, [verse.bookId, verse.chapter, verse.verse, language]);

  const handleGenerateAnalysis = async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      setLoading(true);
      setAnalysisError(null);
      const result = await getVerseAnalysis(
        verse.bookId,
        displayBookName,
        verse.chapter,
        verse.verse,
        verse.text,
        language,
        controller.signal
      );
      if (!controller.signal.aborted) {
        setAnalysis(result);
        setFromCache(false);
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      console.error('Error fetching analysis:', error);
      if (!controller.signal.aborted) {
        if (error instanceof ApiError && error.code === 'CONFIG_ERROR') {
          setAnalysisError(t.errorConfig);
        } else {
          setAnalysisError(t.errorAnalysis);
        }
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  };

  const handleCopyVerse = async () => {
    const formatted = `${displayBookName} ${verse.chapter}:${verse.verse} (${verse.translationName}) — "${verse.text}"`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedVerse(true);
      window.setTimeout(() => setCopiedVerse(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleShareLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('book', verse.bookId);
    url.searchParams.set('chapter', String(verse.chapter));
    url.searchParams.set('verse', String(verse.verse));
    url.searchParams.set('lang', language);
    url.searchParams.set('version', verse.translationId);

    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleCopyAnalysis = async () => {
    if (!analysis) return;
    const formatted = [
      `${displayBookName} ${verse.chapter}:${verse.verse} (${verse.translationName})`,
      `"${verse.text}"`,
      '',
      `${t.summary}:`,
      analysis.summary,
      '',
      `${t.historicalContext}:`,
      analysis.explanation.historical,
      '',
      `${t.culturalAspects}:`,
      analysis.explanation.cultural,
      '',
      `${t.practicalApplications}:`,
      analysis.explanation.practical,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedAnalysis(true);
      window.setTimeout(() => setCopiedAnalysis(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <article className="w-full max-w-3xl mx-auto bg-white dark:bg-slate-800/95 rounded-2xl shadow-lg shadow-slate-200/60 dark:shadow-black/30 border border-slate-200/80 dark:border-slate-700/80 overflow-hidden transition-colors duration-200">
      {/* Cabecera y Texto del Versículo */}
      <div className="p-6 sm:p-8 border-b border-slate-200/80 dark:border-slate-700/80 bg-gradient-to-br from-white via-white to-indigo-50/40 dark:from-slate-800 dark:via-slate-800 dark:to-indigo-950/20">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {displayBookName} {verse.chapter}:{verse.verse}
              </h2>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-700/60">
                {verse.translationName}
              </span>
            </div>
          </div>

          {/* Barra de acciones */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFavorite(verse)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                isFavorite
                  ? 'bg-amber-50 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300'
                  : 'bg-white dark:bg-slate-700/70 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
              aria-pressed={isFavorite}
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>{isFavorite ? t.favorited : t.favorite}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyVerse}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700/70 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              {copiedVerse ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{t.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t.copy}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleShareLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700/70 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{t.linkCopied}</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{t.share}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Texto bíblico estilo editorial */}
        <blockquote className="relative ps-5 border-s-4 border-indigo-500/80 dark:border-indigo-400/80 my-4">
          <p className="font-serif text-xl sm:text-2xl leading-relaxed text-slate-800 dark:text-slate-100">
            “{verse.text}”
          </p>
        </blockquote>

        {/* Navegación anterior / siguiente */}
        {onNavigateVerse && (canGoPrevious || canGoNext) && (
          <div className="mt-6 pt-4 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={!canGoPrevious || isVerseLoading}
              onClick={() => onNavigateVerse(verse.verse - 1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700/80 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              <span>{t.previousVerse}</span>
            </button>

            <span className="text-xs font-medium tabular-nums px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-700/60 text-slate-500 dark:text-slate-400">
              {verse.verse} / {verse.totalVerses}
            </span>

            <button
              type="button"
              disabled={!canGoNext || isVerseLoading}
              onClick={() => onNavigateVerse(verse.verse + 1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700/80 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <span>{t.nextVerse}</span>
              <ChevronRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Sección de Análisis IA bajo demanda */}
      <div className="p-6 sm:p-8">
        {loading ? (
          <div className="space-y-5" aria-live="polite">
            <div className="flex items-center gap-2.5 text-sm font-medium text-indigo-600 dark:text-indigo-400">
              <Sparkles className="w-4 h-4 animate-pulse" aria-hidden="true" />
              <span>{t.loadingAnalysis}</span>
            </div>
            <div className="animate-pulse space-y-4">
              <div className="h-20 rounded-xl bg-slate-100 dark:bg-slate-700/60" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="h-36 rounded-xl bg-slate-100 dark:bg-slate-700/60" />
                <div className="h-36 rounded-xl bg-slate-100 dark:bg-slate-700/60" />
                <div className="h-36 rounded-xl bg-slate-100 dark:bg-slate-700/60" />
              </div>
            </div>
          </div>
        ) : analysisError ? (
          <div
            role="alert"
            className="flex flex-col items-center justify-center space-y-3 py-6 text-center rounded-xl bg-red-50/70 dark:bg-red-900/20 border border-red-200/80 dark:border-red-800/60 px-4"
          >
            <p className="text-sm text-red-700 dark:text-red-300">{analysisError}</p>
            <button
              type="button"
              onClick={handleGenerateAnalysis}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>{t.retry}</span>
            </button>
          </div>
        ) : analysis ? (
          <div className="space-y-6">
            {/* Encabezado del análisis + acciones */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {t.aiStudyTitle}
                </h3>
                {fromCache && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60">
                    <Database className="w-3 h-3" aria-hidden="true" />
                    {t.cachedBadge}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleCopyAnalysis}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700/70 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                {copiedAnalysis ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{t.copiedAnalysis}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{t.copyAnalysis}</span>
                  </>
                )}
              </button>
            </div>

            {/* Resumen destacado */}
            <div className="p-5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/35 border border-indigo-200/70 dark:border-indigo-800/60">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 mb-2">
                {t.summary}
              </h4>
              <p className="text-base text-slate-800 dark:text-slate-100 leading-relaxed">
                {analysis.summary}
              </p>
            </div>

            {/* Tarjetas de estudio detallado */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.detailedExplanation}
              </h4>

              <div className="grid grid-cols-1 gap-4">
                <section className="p-5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-700/70">
                  <div className="flex items-center gap-2 mb-2.5">
                    <Landmark className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                    <h5 className="font-semibold text-slate-900 dark:text-white">
                      {t.historicalContext}
                    </h5>
                  </div>
                  <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                    {analysis.explanation.historical}
                  </p>
                </section>

                <section className="p-5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-700/70">
                  <div className="flex items-center gap-2 mb-2.5">
                    <Globe2 className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                    <h5 className="font-semibold text-slate-900 dark:text-white">
                      {t.culturalAspects}
                    </h5>
                  </div>
                  <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                    {analysis.explanation.cultural}
                  </p>
                </section>

                <section className="p-5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-700/70">
                  <div className="flex items-center gap-2 mb-2.5">
                    <Lightbulb className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <h5 className="font-semibold text-slate-900 dark:text-white">
                      {t.practicalApplications}
                    </h5>
                  </div>
                  <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                    {analysis.explanation.practical}
                  </p>
                </section>
              </div>
            </div>
          </div>
        ) : (
          /* Estado inicial bajo demanda: 0 tokens gastados hasta pulsar el botón */
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-xl bg-gradient-to-r from-indigo-50/80 via-slate-50 to-purple-50/70 dark:from-indigo-950/35 dark:via-slate-900/60 dark:to-purple-950/30 border border-indigo-200/70 dark:border-indigo-800/50">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  {t.aiStudyTitle}
                </h3>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl">
                {t.aiStudyDescription}
              </p>
            </div>

            <button
              type="button"
              onClick={handleGenerateAnalysis}
              className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 shadow-sm shadow-indigo-500/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-800 transition-all"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>{t.generateAnalysis}</span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
