import React from 'react';
import {
  Bookmark,
  BookText,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Copy,
  Database,
  Globe2,
  Image as ImageIcon,
  Landmark,
  Lightbulb,
  Loader2,
  RefreshCw,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { BibleChapter, BibleLanguage, BibleVerse, VerseAnalysis } from '../types/bible';
import { getCachedVerseAnalysis, getVerseAnalysis } from '../services/groqApi';
import { ApiError, fetchChapter, fetchVerse } from '../services/bibleApi';
import { getBookName } from '../data/bookTranslations';
import {
  findVersionWithLanguage,
  getDefaultComparisonVersion,
  getOrderedComparisonGroups,
} from '../data/bibleVersions';
import { translations } from '../data/translations';
import { formatVerseRefRange } from '../utils/storage';
import { VerseImageModal } from './VerseImageModal';

interface VerseCardProps {
  verse: BibleVerse;
  language: BibleLanguage;
  isFavorite: boolean;
  onToggleFavorite: (verse: BibleVerse) => void;
  onNavigateVerse?: (nextVerse: number) => void;
  isVerseLoading?: boolean;
}

function PassageText({
  verse,
  compact = false,
}: {
  verse: BibleVerse;
  compact?: boolean;
}) {
  const isRange = Boolean(verse.verses && verse.verses.length > 1);
  const textDir = verse.language === 'ar' ? 'rtl' : 'ltr';

  if (isRange && verse.verses) {
    return (
      <p
        dir={textDir}
        className={`font-serif leading-relaxed text-slate-800 dark:text-slate-100 space-x-1 ${
          compact ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
        }`}
      >
        {verse.verses.map((v) => (
          <span key={v.number} className="inline">
            <sup className="font-sans text-xs font-bold text-indigo-600 dark:text-indigo-400 me-1 select-none">
              {v.number}
            </sup>
            {v.text}{' '}
          </span>
        ))}
      </p>
    );
  }

  return (
    <p
      dir={textDir}
      className={`font-serif leading-relaxed text-slate-800 dark:text-slate-100 ${
        compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'
      }`}
    >
      “{verse.text}”
    </p>
  );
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
  const [showImageModal, setShowImageModal] = React.useState(false);

  // Full chapter reader state
  const [showChapter, setShowChapter] = React.useState(false);
  const [chapterData, setChapterData] = React.useState<BibleChapter | null>(null);
  const [chapterLoading, setChapterLoading] = React.useState(false);
  const [chapterError, setChapterError] = React.useState<string | null>(null);

  // Parallel comparison state
  const [showCompare, setShowCompare] = React.useState(false);
  const [compareTranslationId, setCompareTranslationId] = React.useState<string>(
    () => getDefaultComparisonVersion(language, verse.translationId).version.id
  );
  const [comparedVerse, setComparedVerse] = React.useState<BibleVerse | null>(null);
  const [compareLoading, setCompareLoading] = React.useState(false);
  const [compareError, setCompareError] = React.useState<string | null>(null);

  const abortRef = React.useRef<AbortController | null>(null);
  const chapterAbortRef = React.useRef<AbortController | null>(null);
  const compareAbortRef = React.useRef<AbortController | null>(null);
  const activeChapterVerseRef = React.useRef<HTMLButtonElement | null>(null);

  const t = translations[language];
  const displayBookName = getBookName(verse.bookId, language);
  const rangeLabel = formatVerseRefRange(verse.verse, verse.endVerse);
  const lastVerseInSelection = verse.endVerse ?? verse.verse;
  const canGoPrevious = verse.verse > 1;
  const canGoNext = verse.totalVerses > 0 && lastVerseInSelection < verse.totalVerses;

  const comparisonGroups = React.useMemo(
    () => getOrderedComparisonGroups(language, verse.translationId),
    [language, verse.translationId]
  );

  // Ensure compared translation never duplicates the primary version
  React.useEffect(() => {
    if (compareTranslationId === verse.translationId) {
      const nextDefault = getDefaultComparisonVersion(language, verse.translationId);
      setCompareTranslationId(nextDefault.version.id);
    }
  }, [compareTranslationId, language, verse.translationId]);

  // On verse/range/language change: abort pending AI requests and ONLY restore local cache (0 tokens)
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
      language,
      verse.endVerse
    );
    setAnalysis(cached);
    setFromCache(Boolean(cached));

    return () => {
      abortRef.current?.abort();
    };
  }, [verse.bookId, verse.chapter, verse.verse, verse.endVerse, language]);

  // Fetch parallel comparison version whenever comparison is active or passage/version changes
  React.useEffect(() => {
    if (!showCompare) {
      compareAbortRef.current?.abort();
      return;
    }

    const target = findVersionWithLanguage(compareTranslationId);
    if (!target || target.version.id === verse.translationId) {
      return;
    }

    compareAbortRef.current?.abort();
    const controller = new AbortController();
    compareAbortRef.current = controller;

    const loadComparison = async () => {
      try {
        setCompareLoading(true);
        setCompareError(null);
        const result = await fetchVerse(
          verse.bookId,
          verse.chapter,
          verse.verse,
          target.language,
          target.version.id,
          verse.endVerse,
          controller.signal
        );
        if (!controller.signal.aborted) {
          setComparedVerse(result);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!controller.signal.aborted) {
          setComparedVerse(null);
          setCompareError(t.comparisonError);
        }
      } finally {
        if (!controller.signal.aborted) {
          setCompareLoading(false);
        }
      }
    };

    void loadComparison();

    return () => {
      controller.abort();
    };
  }, [
    showCompare,
    compareTranslationId,
    verse.bookId,
    verse.chapter,
    verse.verse,
    verse.endVerse,
    verse.translationId,
    t.comparisonError,
  ]);

  // Keep chapter reader synced if user toggles it on or changes chapter/version/language
  React.useEffect(() => {
    if (!showChapter) return;

    const alreadyMatches =
      chapterData &&
      chapterData.bookId === verse.bookId &&
      chapterData.chapter === verse.chapter &&
      chapterData.language === language &&
      chapterData.translationId === verse.translationId;

    if (alreadyMatches) {
      return;
    }

    chapterAbortRef.current?.abort();
    const controller = new AbortController();
    chapterAbortRef.current = controller;

    const loadChapter = async () => {
      try {
        setChapterLoading(true);
        setChapterError(null);
        const result = await fetchChapter(
          verse.bookId,
          verse.chapter,
          language,
          verse.translationId,
          controller.signal
        );
        if (!controller.signal.aborted) {
          setChapterData(result);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!controller.signal.aborted) {
          setChapterError(t.chapterLoadError);
        }
      } finally {
        if (!controller.signal.aborted) {
          setChapterLoading(false);
        }
      }
    };

    void loadChapter();

    return () => {
      controller.abort();
    };
  }, [
    showChapter,
    verse.bookId,
    verse.chapter,
    verse.translationId,
    language,
    chapterData,
    t.chapterLoadError,
  ]);

  // Smoothly scroll highlighted verse into view inside chapter panel
  React.useEffect(() => {
    if (showChapter && chapterData && activeChapterVerseRef.current) {
      activeChapterVerseRef.current.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth',
      });
    }
  }, [showChapter, chapterData, verse.verse]);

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
        verse.endVerse,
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
    const primaryLine = `${displayBookName} ${verse.chapter}:${rangeLabel} (${verse.translationName}) — "${verse.text}"`;
    const formatted =
      showCompare && comparedVerse
        ? `${primaryLine}\n\n${getBookName(comparedVerse.bookId, comparedVerse.language)} ${comparedVerse.chapter}:${rangeLabel} (${comparedVerse.translationName}) — "${comparedVerse.text}"`
        : primaryLine;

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
    if (verse.endVerse && verse.endVerse > verse.verse) {
      url.searchParams.set('endVerse', String(verse.endVerse));
    } else {
      url.searchParams.delete('endVerse');
    }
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
      `${displayBookName} ${verse.chapter}:${rangeLabel} (${verse.translationName})`,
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
      {/* Cabecera y Texto del Versículo / Pasaje */}
      <div className="p-6 sm:p-8 border-b border-slate-200/80 dark:border-slate-700/80 bg-gradient-to-br from-white via-white to-indigo-50/40 dark:from-slate-800 dark:via-slate-800 dark:to-indigo-950/20">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {displayBookName} {verse.chapter}:{rangeLabel}
              </h2>
              {!showCompare && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-700/60">
                  {verse.translationName}
                </span>
              )}
            </div>
          </div>

          {/* Barra de acciones */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCompare((prev) => !prev)}
              aria-pressed={showCompare}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                showCompare
                  ? 'bg-violet-50 dark:bg-violet-900/35 border-violet-300 dark:border-violet-700 text-violet-700 dark:text-violet-300'
                  : 'bg-white dark:bg-slate-700/70 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showCompare ? t.closeCompare : t.compare}</span>
            </button>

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
              onClick={() => setShowImageModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700/70 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.createImage}</span>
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

        {/* Vista única o comparación paralela de 2 versiones */}
        {showCompare ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
            {/* Columna 1: Versión principal */}
            <div className="flex flex-col p-4 sm:p-5 rounded-xl bg-slate-50/90 dark:bg-slate-900/50 border border-indigo-200/80 dark:border-indigo-800/60">
              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200/70 dark:border-slate-700/70 min-h-[38px]">
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-100/80 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                  {verse.translationName}
                </span>
              </div>
              <blockquote className="ps-4 border-s-4 border-indigo-500/80 dark:border-indigo-400/80 flex-1">
                <PassageText verse={verse} compact />
              </blockquote>
            </div>

            {/* Columna 2: Versión comparada */}
            <div className="flex flex-col p-4 sm:p-5 rounded-xl bg-slate-50/90 dark:bg-slate-900/50 border border-violet-200/80 dark:border-violet-800/60">
              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200/70 dark:border-slate-700/70">
                <div className="relative flex-1 min-w-0">
                  <label htmlFor="compare-version" className="sr-only">
                    {t.compareWith}
                  </label>
                  <select
                    id="compare-version"
                    value={compareTranslationId}
                    onChange={(e) => setCompareTranslationId(e.target.value)}
                    className="appearance-none bg-none w-full h-8 rounded-lg border-violet-200 dark:border-violet-800/80 bg-white dark:bg-slate-800 text-violet-800 dark:text-violet-200 text-xs font-semibold ps-2.5 pe-7 py-0 focus:border-violet-500 focus:ring-violet-500"
                  >
                    {comparisonGroups.map((group) => (
                      <optgroup key={group.language} label={group.label}>
                        {group.versions.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute end-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-violet-500"
                    aria-hidden="true"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowCompare(false)}
                  aria-label={t.closeCompare}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <blockquote className="ps-4 border-s-4 border-violet-500/80 dark:border-violet-400/80 flex-1">
                {compareLoading ? (
                  <div className="flex items-center gap-2 py-4 text-sm text-slate-500 dark:text-slate-400">
                    <Loader2 className="w-4 h-4 animate-spin text-violet-500" aria-hidden="true" />
                    <span>{t.loadingComparison}</span>
                  </div>
                ) : compareError ? (
                  <p role="alert" className="text-sm text-red-600 dark:text-red-400 py-2">
                    {compareError}
                  </p>
                ) : comparedVerse ? (
                  <PassageText verse={comparedVerse} compact />
                ) : null}
              </blockquote>
            </div>
          </div>
        ) : (
          <blockquote className="relative ps-5 border-s-4 border-indigo-500/80 dark:border-indigo-400/80 my-4">
            <PassageText verse={verse} />
          </blockquote>
        )}

        {/* Barra de navegación y botón de capítulo completo */}
        <div className="mt-6 pt-4 border-t border-slate-200/70 dark:border-slate-700/70 flex flex-wrap items-center justify-between gap-3">
          {onNavigateVerse && (
            <button
              type="button"
              disabled={!canGoPrevious || isVerseLoading}
              onClick={() => onNavigateVerse(verse.verse - 1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700/80 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              <span>{t.previousVerse}</span>
            </button>
          )}

          <div className="flex items-center gap-2 mx-auto">
            <span className="text-xs font-medium tabular-nums px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-700/60 text-slate-500 dark:text-slate-400">
              {rangeLabel} / {verse.totalVerses}
            </span>

            <button
              type="button"
              onClick={() => setShowChapter((prev) => !prev)}
              aria-expanded={showChapter}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                showChapter
                  ? 'bg-indigo-50 dark:bg-indigo-900/40 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300'
                  : 'bg-white dark:bg-slate-700/60 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <BookText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showChapter ? t.hideChapter : t.viewChapter}</span>
            </button>
          </div>

          {onNavigateVerse && (
            <button
              type="button"
              disabled={!canGoNext || isVerseLoading}
              onClick={() => onNavigateVerse(lastVerseInSelection + 1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700/80 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <span>{t.nextVerse}</span>
              <ChevronRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Panel desplegable: Lector de capítulo completo */}
      {showChapter && (
        <div className="border-b border-slate-200/80 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-900/50 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {displayBookName} {verse.chapter}
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {t.chapterClickHint}
            </span>
          </div>

          {chapterLoading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500 dark:text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-500" aria-hidden="true" />
              <span>{t.loadingChapter}</span>
            </div>
          ) : chapterError ? (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400 py-4 text-center">
              {chapterError}
            </p>
          ) : chapterData ? (
            <div className="max-h-80 overflow-y-auto pe-2 space-y-1.5">
              {chapterData.verses.map((entry) => {
                const isHighlighted =
                  entry.number >= verse.verse && entry.number <= lastVerseInSelection;
                const isFirstHighlighted = entry.number === verse.verse;

                return (
                  <button
                    key={entry.number}
                    ref={isFirstHighlighted ? activeChapterVerseRef : undefined}
                    type="button"
                    onClick={() => onNavigateVerse?.(entry.number)}
                    className={`w-full text-start px-3 py-2 rounded-lg text-sm leading-relaxed transition-colors ${
                      isHighlighted
                        ? 'bg-indigo-100/80 dark:bg-indigo-900/40 text-slate-900 dark:text-white ring-1 ring-indigo-300 dark:ring-indigo-700'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <span className="inline-block min-w-[1.75rem] font-semibold tabular-nums text-xs text-indigo-600 dark:text-indigo-400">
                      {entry.number}
                    </span>
                    <span className="font-serif text-[15px]">{entry.text}</span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      )}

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
      {showImageModal && (
        <VerseImageModal
          verse={verse}
          language={language}
          onClose={() => setShowImageModal(false)}
        />
      )}
    </article>
  );
}
