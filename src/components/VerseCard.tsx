import React from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, Loader2, RefreshCw } from 'lucide-react';
import { BibleLanguage, BibleVerse, VerseAnalysis } from '../types/bible';
import { getVerseAnalysis } from '../services/groqApi';
import { ApiError } from '../services/bibleApi';
import { getBookName } from '../data/bookTranslations';
import { translations } from '../data/translations';

interface VerseCardProps {
  verse: BibleVerse;
  language: BibleLanguage;
  onNavigateVerse?: (nextVerse: number) => void;
  isVerseLoading?: boolean;
}

export function VerseCard({
  verse,
  language,
  onNavigateVerse,
  isVerseLoading = false,
}: VerseCardProps) {
  const [analysis, setAnalysis] = React.useState<VerseAnalysis | null>(null);
  const [analysisError, setAnalysisError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [retryCount, setRetryCount] = React.useState(0);
  const [copied, setCopied] = React.useState(false);

  const t = translations[language];
  const displayBookName = getBookName(verse.bookId, language);
  const canGoPrevious = verse.verse > 1;
  const canGoNext = verse.totalVerses > 0 && verse.verse < verse.totalVerses;

  React.useEffect(() => {
    const controller = new AbortController();

    const fetchAnalysis = async () => {
      try {
        setLoading(true);
        setAnalysisError(null);
        setAnalysis(null);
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

    void fetchAnalysis();

    return () => {
      controller.abort();
    };
  }, [verse, language, displayBookName, retryCount, t.errorAnalysis, t.errorConfig]);

  const handleCopy = async () => {
    const formatted = `${displayBookName} ${verse.chapter}:${verse.verse} (${verse.translationName}) — "${verse.text}"`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <article className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden transition-colors duration-200">
      {/* Versículo */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              {displayBookName} {verse.chapter}:{verse.verse}
            </h2>
            <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mt-0.5">
              {verse.translationName}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            aria-label={copied ? t.copied : t.copy}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-green-600 dark:text-green-400" />
                <span>{t.copied}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>{t.copy}</span>
              </>
            )}
          </button>
        </div>

        <p className="text-lg leading-relaxed text-gray-700 dark:text-gray-300">
          {verse.text}
        </p>

        {onNavigateVerse && (canGoPrevious || canGoNext) && (
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700/70 flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={!canGoPrevious || isVerseLoading}
              onClick={() => onNavigateVerse(verse.verse - 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              <span>{t.previousVerse}</span>
            </button>

            <span className="text-xs text-gray-500 dark:text-gray-400">
              {verse.verse} / {verse.totalVerses}
            </span>

            <button
              type="button"
              disabled={!canGoNext || isVerseLoading}
              onClick={() => onNavigateVerse(verse.verse + 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <span>{t.nextVerse}</span>
              <ChevronRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Análisis */}
      <div className="p-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center space-y-4 py-8">
            <Loader2 className="w-8 h-8 text-indigo-600 dark:text-indigo-400 animate-spin" />
            <p className="text-sm text-gray-500 dark:text-gray-400">{t.loadingAnalysis}</p>
          </div>
        ) : analysisError ? (
          <div
            role="alert"
            className="flex flex-col items-center justify-center space-y-3 py-6 text-center"
          >
            <p className="text-sm text-red-600 dark:text-red-400">{analysisError}</p>
            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>{t.retry}</span>
            </button>
          </div>
        ) : analysis ? (
          <div className="space-y-6">
            {/* Resumen */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {t.summary}
              </h3>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                {analysis.summary}
              </p>
            </div>

            {/* Explicación Detallada */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {t.detailedExplanation}
              </h3>

              {/* Contexto Histórico */}
              <div className="bg-gray-50 dark:bg-gray-700/60 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  {t.historicalContext}
                </h4>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  {analysis.explanation.historical}
                </p>
              </div>

              {/* Aspectos Culturales */}
              <div className="bg-gray-50 dark:bg-gray-700/60 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  {t.culturalAspects}
                </h4>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  {analysis.explanation.cultural}
                </p>
              </div>

              {/* Aplicaciones Prácticas */}
              <div className="bg-gray-50 dark:bg-gray-700/60 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  {t.practicalApplications}
                </h4>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  {analysis.explanation.practical}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </article>
  );
}
