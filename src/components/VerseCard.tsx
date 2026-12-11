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
  GraduationCap,
  HeartHandshake,
  Image as ImageIcon,
  Landmark,
  Lightbulb,
  Loader2,
  Palette,
  Pause,
  Play,
  RefreshCw,
  Share2,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import {
  AnalysisMode,
  BibleChapter,
  BibleLanguage,
  BibleVerse,
  VerseAnalysis,
} from '../types/bible';
import {
  getCachedVerseAnalysis,
  getVerseAnalysis,
  loadAnalysisMode,
  saveAnalysisMode,
} from '../services/groqApi';
import { ApiError, fetchChapter, fetchVerse } from '../services/bibleApi';
import { getBookName } from '../data/bookTranslations';
import {
  findVersionWithLanguage,
  getDefaultComparisonVersion,
  getOrderedComparisonGroups,
} from '../data/bibleVersions';
import { neuralVoicesByLanguage } from '../data/ttsVoices';
import { translations } from '../data/translations';
import { formatVerseRefRange } from '../utils/storage';
import {
  loadReadingFontSize,
  PASSAGE_FONT_CLASSES,
  READING_FONT_SIZES,
  ReadingFontSize,
  saveReadingFontSize,
  SPEECH_RATES,
  stepReadingFontSize,
} from '../utils/readingPreferences';
import { useSpeechReader } from '../hooks/useSpeechReader';
import { VerseImageModal } from './VerseImageModal';
import { SceneVisualizerPanel } from './SceneVisualizerPanel';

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
  fontSize,
  compact = false,
}: {
  verse: BibleVerse;
  fontSize: ReadingFontSize;
  compact?: boolean;
}) {
  const isRange = Boolean(verse.verses && verse.verses.length > 1);
  const textDir = verse.language === 'ar' ? 'rtl' : 'ltr';
  const sizeClass = compact
    ? PASSAGE_FONT_CLASSES[fontSize].compact
    : PASSAGE_FONT_CLASSES[fontSize].standard;

  if (isRange && verse.verses) {
    return (
      <p
        dir={textDir}
        className={`font-serif leading-relaxed text-slate-800 dark:text-slate-100 space-x-1 transition-all duration-150 ${sizeClass}`}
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
      className={`font-serif leading-relaxed text-slate-800 dark:text-slate-100 transition-all duration-150 ${sizeClass}`}
    >
      “{verse.text}”
    </p>
  );
}

function SectionAudioButton({
  sourceId,
  sectionLabel,
  text,
  language,
  speech,
  labels,
}: {
  sourceId: string;
  sectionLabel: string;
  text: string;
  language: BibleLanguage;
  speech: ReturnType<typeof useSpeechReader>;
  labels: {
    listen: string;
    pause: string;
    resume: string;
    stop: string;
    loading: string;
  };
}) {
  if (!speech.isSupported) return null;

  const isActive = speech.status !== 'idle' && speech.activeSource === sourceId;
  const isLoading = speech.status === 'loading' && speech.activeSource === sourceId;

  const handleClick = () => {
    if (isLoading) {
      speech.stop();
      return;
    }
    if (isActive) {
      speech.togglePause();
      return;
    }
    speech.speak(`${sectionLabel}. ${text}`, language, sourceId);
  };

  const buttonTitle = isLoading
    ? labels.loading
    : isActive
      ? speech.status === 'paused'
        ? labels.resume
        : labels.pause
      : `${labels.listen}: ${sectionLabel}`;

  return (
    <div className="inline-flex items-center gap-1 shrink-0">
      <button
        type="button"
        onClick={handleClick}
        title={buttonTitle}
        aria-label={buttonTitle}
        className={`inline-flex items-center justify-center p-1.5 rounded-lg border transition-colors ${
          isActive
            ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
            : 'border-slate-200/80 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:border-indigo-300 dark:hover:border-indigo-700'
        }`}
      >
        {isLoading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
        ) : isActive ? (
          speech.status === 'paused' ? (
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          ) : (
            <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          )
        ) : (
          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
        )}
      </button>

      {isActive && !isLoading && (
        <button
          type="button"
          onClick={speech.stop}
          title={labels.stop}
          aria-label={labels.stop}
          className="inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-200/80 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
        >
          <Square className="w-3 h-3 fill-current" aria-hidden="true" />
        </button>
      )}
    </div>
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
  const [analysisMode, setAnalysisMode] = React.useState<AnalysisMode>(() =>
    loadAnalysisMode()
  );
  const [fromCache, setFromCache] = React.useState(false);
  const [analysisError, setAnalysisError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [copiedVerse, setCopiedVerse] = React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);
  const [copiedAnalysis, setCopiedAnalysis] = React.useState(false);
  const [showImageModal, setShowImageModal] = React.useState(false);
  const [showScenePanel, setShowScenePanel] = React.useState(false);

  // Reading font size preference
  const [fontSize, setFontSize] = React.useState<ReadingFontSize>(() =>
    loadReadingFontSize()
  );

  // Read aloud (Hybrid Neural TTS + smart browser fallback)
  const speech = useSpeechReader(language);
  const neuralVoices = neuralVoicesByLanguage[language];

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

  const canDecreaseFont = fontSize !== READING_FONT_SIZES[0];
  const canIncreaseFont = fontSize !== READING_FONT_SIZES[READING_FONT_SIZES.length - 1];
  const fontClasses = PASSAGE_FONT_CLASSES[fontSize];

  const isSpeakingPassage =
    speech.status !== 'idle' && speech.activeSource === 'passage';
  const isLoadingPassageAudio =
    speech.status === 'loading' && speech.activeSource === 'passage';
  const isSpeakingAnalysis =
    speech.status !== 'idle' && speech.activeSource === 'analysis';
  const isLoadingAnalysisAudio =
    speech.status === 'loading' && speech.activeSource === 'analysis';
  const isSpeakingChapter =
    speech.status !== 'idle' && speech.activeSource === 'chapter';
  const isLoadingChapterAudio =
    speech.status === 'loading' && speech.activeSource === 'chapter';
  const playingChapterVerseNumber =
    isSpeakingChapter && typeof speech.activeQueueItemId === 'number'
      ? speech.activeQueueItemId
      : null;

  const comparisonGroups = React.useMemo(
    () => getOrderedComparisonGroups(language, verse.translationId),
    [language, verse.translationId]
  );

  const handleStepFont = (delta: -1 | 1) => {
    setFontSize((current) => {
      const next = stepReadingFontSize(current, delta);
      saveReadingFontSize(next);
      return next;
    });
  };

  // Ensure compared translation never duplicates the primary version
  React.useEffect(() => {
    if (compareTranslationId === verse.translationId) {
      const nextDefault = getDefaultComparisonVersion(language, verse.translationId);
      setCompareTranslationId(nextDefault.version.id);
    }
  }, [compareTranslationId, language, verse.translationId]);

  const handleSelectAnalysisMode = (nextMode: AnalysisMode) => {
    if (nextMode === analysisMode) return;
    setAnalysisMode(nextMode);
    saveAnalysisMode(nextMode);
  };

  // On verse/range/language/mode change: stop audio, abort pending AI requests, and ONLY restore local cache (0 tokens)
  const stopSpeech = speech.stop;
  React.useEffect(() => {
    stopSpeech();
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
      verse.endVerse,
      analysisMode
    );
    setAnalysis(cached);
    setFromCache(Boolean(cached));

    return () => {
      abortRef.current?.abort();
    };
  }, [
    verse.bookId,
    verse.chapter,
    verse.verse,
    verse.endVerse,
    language,
    analysisMode,
    stopSpeech,
  ]);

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

  // Smoothly scroll highlighted or actively spoken verse into view inside chapter panel
  React.useEffect(() => {
    if (showChapter && chapterData && activeChapterVerseRef.current) {
      activeChapterVerseRef.current.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth',
      });
    }
  }, [showChapter, chapterData, verse.verse, playingChapterVerseNumber]);

  const startChapterPlayback = React.useCallback(
    (startIndex: number) => {
      if (!chapterData || chapterData.verses.length === 0) return;
      const items = chapterData.verses.map((entry, idx) => ({
        id: entry.number,
        text:
          idx === 0
            ? `${displayBookName} ${verse.chapter}. ${entry.text}`
            : entry.text,
      }));
      speech.speakQueue(items, language, 'chapter', startIndex);
    },
    [chapterData, displayBookName, language, speech, verse.chapter]
  );

  const handleListenChapter = () => {
    if (isLoadingChapterAudio) {
      speech.stop();
      return;
    }
    if (isSpeakingChapter) {
      speech.togglePause();
      return;
    }
    startChapterPlayback(0);
  };

  const handleListenPassage = () => {
    if (isLoadingPassageAudio) {
      speech.stop();
      return;
    }
    if (isSpeakingPassage) {
      speech.togglePause();
      return;
    }
    const spokenText = `${displayBookName} ${verse.chapter}, ${rangeLabel}. ${verse.text}`;
    speech.speak(spokenText, language, 'passage');
  };

  const handleListenAnalysis = () => {
    if (!analysis) return;
    if (isLoadingAnalysisAudio) {
      speech.stop();
      return;
    }
    if (isSpeakingAnalysis) {
      speech.togglePause();
      return;
    }
    const spokenText = [
      `${t.summary}. ${analysis.summary}`,
      `${t.historicalContext}. ${analysis.explanation.historical}`,
      `${t.culturalAspects}. ${analysis.explanation.cultural}`,
      `${t.practicalApplications}. ${analysis.explanation.practical}`,
    ].join(' ');
    speech.speak(spokenText, language, 'analysis');
  };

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
        analysisMode,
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
        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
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
              onClick={() => setShowScenePanel((prev) => !prev)}
              aria-pressed={showScenePanel}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                showScenePanel
                  ? 'bg-amber-50 dark:bg-amber-900/35 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300'
                  : 'bg-white dark:bg-slate-700/70 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <Palette className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.visualizeScene}</span>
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

        {/* Barra de lectura: Voz alta + Control de tamaño A- / A+ */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 py-2.5 px-3 rounded-xl bg-slate-100/80 dark:bg-slate-900/55 border border-slate-200/70 dark:border-slate-700/60 mb-5">
          {/* Controles de lectura en voz alta */}
          {speech.isSupported ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleListenPassage}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  isSpeakingPassage
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-300 border border-slate-200/80 dark:border-slate-700'
                }`}
              >
                {isLoadingPassageAudio ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    <span>{t.loadingAudio}</span>
                  </>
                ) : isSpeakingPassage ? (
                  speech.status === 'paused' ? (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      <span>{t.resumeAudio}</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      <span>{t.pauseAudio}</span>
                    </>
                  )
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.listen}</span>
                  </>
                )}
              </button>

              {isSpeakingPassage && !isLoadingPassageAudio && (
                <button
                  type="button"
                  onClick={speech.stop}
                  aria-label={t.stopAudio}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 border border-slate-200/80 dark:border-slate-700 transition-colors"
                >
                  <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                  <span>{t.stopAudio}</span>
                </button>
              )}

              {/* Selector de voz (Neural HD + voces del navegador ordenadas por calidad) */}
              <div className="relative">
                <label htmlFor="tts-voice-select" className="sr-only">
                  {t.voiceLabel}
                </label>
                <select
                  id="tts-voice-select"
                  value={speech.selectedVoiceId}
                  onChange={(e) => speech.setSelectedVoiceId(e.target.value)}
                  className="appearance-none bg-none h-[30px] max-w-[185px] rounded-lg border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium ps-2.5 pe-7 py-0 focus:border-indigo-500 focus:ring-indigo-500"
                >
                  <optgroup label={t.neuralVoicesGroup}>
                    {neuralVoices.map((voice) => (
                      <option key={voice.id} value={`neural:${voice.id}`}>
                        {voice.label}
                      </option>
                    ))}
                  </optgroup>
                  {speech.browserVoices.length > 0 && (
                    <optgroup label={t.browserVoicesGroup}>
                      {speech.browserVoices.map((voice) => (
                        <option key={voice.voiceURI} value={`browser:${voice.voiceURI}`}>
                          {voice.name}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute end-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400"
                  aria-hidden="true"
                />
              </div>

              {/* Selector de velocidad */}
              <div
                role="group"
                aria-label={t.speechSpeed}
                className="inline-flex items-center rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 p-0.5 ms-1"
              >
                {SPEECH_RATES.map((rateOption) => {
                  const active = speech.rate === rateOption;
                  return (
                    <button
                      key={rateOption}
                      type="button"
                      onClick={() => speech.setRate(rateOption)}
                      aria-pressed={active}
                      className={`px-2 py-1 rounded-md text-[11px] font-semibold tabular-nums transition-colors ${
                        active
                          ? 'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      {rateOption}×
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div />
          )}

          {/* Control de tamaño de fuente A- / A+ */}
          <div
            role="group"
            aria-label={t.readingSize}
            className="inline-flex items-center rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 p-0.5 ms-auto"
          >
            <button
              type="button"
              onClick={() => handleStepFont(-1)}
              disabled={!canDecreaseFont}
              aria-label={t.decreaseFontSize}
              className="px-2.5 py-1 rounded-md text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
            >
              A-
            </button>
            <span className="h-3.5 w-px bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
            <button
              type="button"
              onClick={() => handleStepFont(1)}
              disabled={!canIncreaseFont}
              aria-label={t.increaseFontSize}
              className="px-2.5 py-1 rounded-md text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
            >
              A+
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
                <PassageText verse={verse} fontSize={fontSize} compact />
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
                  <PassageText verse={comparedVerse} fontSize={fontSize} compact />
                ) : null}
              </blockquote>
            </div>
          </div>
        ) : (
          <blockquote className="relative ps-5 border-s-4 border-indigo-500/80 dark:border-indigo-400/80 my-4">
            <PassageText verse={verse} fontSize={fontSize} />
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

      {/* Panel desplegable: Visualización de escena bíblica con IA (bajo demanda) */}
      {showScenePanel && (
        <SceneVisualizerPanel
          verse={verse}
          language={language}
          onClose={() => setShowScenePanel(false)}
        />
      )}

      {/* Panel desplegable: Lector de capítulo completo */}
      {showChapter && (
        <div className="border-b border-slate-200/80 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-900/50 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {displayBookName} {verse.chapter}
              </h3>
              {playingChapterVerseNumber !== null && chapterData && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300">
                  <Volume2 className="w-3 h-3 animate-pulse" aria-hidden="true" />
                  <span>
                    {t.readingVerseLabel} {playingChapterVerseNumber} / {chapterData.totalVerses}
                  </span>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {speech.isSupported && chapterData && !chapterLoading && (
                <>
                  <button
                    type="button"
                    onClick={handleListenChapter}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      isSpeakingChapter
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-300'
                    }`}
                  >
                    {isLoadingChapterAudio ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        <span>{t.loadingAudio}</span>
                      </>
                    ) : isSpeakingChapter ? (
                      speech.status === 'paused' ? (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                          <span>{t.resumeAudio}</span>
                        </>
                      ) : (
                        <>
                          <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                          <span>{t.pauseAudio}</span>
                        </>
                      )
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.listenChapter}</span>
                      </>
                    )}
                  </button>

                  {isSpeakingChapter && !isLoadingChapterAudio && (
                    <button
                      type="button"
                      onClick={speech.stop}
                      aria-label={t.stopAudio}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                    >
                      <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                      <span>{t.stopAudio}</span>
                    </button>
                  )}
                </>
              )}
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {t.chapterClickHint}
              </span>
            </div>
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
              {chapterData.verses.map((entry, idx) => {
                const isCurrentlySpoken = playingChapterVerseNumber === entry.number;
                const isHighlighted =
                  entry.number >= verse.verse && entry.number <= lastVerseInSelection;
                const shouldScrollTarget =
                  playingChapterVerseNumber !== null
                    ? isCurrentlySpoken
                    : entry.number === verse.verse;

                return (
                  <button
                    key={entry.number}
                    ref={shouldScrollTarget ? activeChapterVerseRef : undefined}
                    type="button"
                    onClick={() => {
                      if (isSpeakingChapter) {
                        startChapterPlayback(idx);
                      } else {
                        onNavigateVerse?.(entry.number);
                      }
                    }}
                    className={`w-full text-start px-3 py-2 rounded-lg leading-relaxed transition-colors ${
                      isCurrentlySpoken
                        ? 'bg-emerald-100/80 dark:bg-emerald-950/60 text-slate-900 dark:text-white ring-2 ring-emerald-400/80 dark:ring-emerald-500/70'
                        : isHighlighted
                          ? 'bg-indigo-100/80 dark:bg-indigo-900/40 text-slate-900 dark:text-white ring-1 ring-indigo-300 dark:ring-indigo-700'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1 min-w-[2rem] font-semibold tabular-nums text-xs text-indigo-600 dark:text-indigo-400">
                      {isCurrentlySpoken && (
                        <Volume2
                          className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span>{entry.number}</span>
                    </span>
                    <span className={`font-serif ${fontClasses.chapter}`}>{entry.text}</span>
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

              <div className="flex flex-wrap items-center gap-2">
                {/* Selector de nivel de lectura */}
                <div
                  role="group"
                  aria-label={t.analysisModeLabel}
                  className="inline-flex items-center rounded-lg bg-slate-100 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700 p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => handleSelectAnalysisMode('simple')}
                    aria-pressed={analysisMode === 'simple'}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                      analysisMode === 'simple'
                        ? 'bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.analysisModeSimple}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectAnalysisMode('deep')}
                    aria-pressed={analysisMode === 'deep'}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                      analysisMode === 'deep'
                        ? 'bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.analysisModeDeep}</span>
                  </button>
                </div>
                {speech.isSupported && (
                  <>
                    <button
                      type="button"
                      onClick={handleListenAnalysis}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        isSpeakingAnalysis
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700/70 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      {isLoadingAnalysisAudio ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          <span>{t.loadingAudio}</span>
                        </>
                      ) : isSpeakingAnalysis ? (
                        speech.status === 'paused' ? (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                            <span>{t.resumeAudio}</span>
                          </>
                        ) : (
                          <>
                            <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                            <span>{t.pauseAudio}</span>
                          </>
                        )
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.listenAnalysis}</span>
                        </>
                      )}
                    </button>

                    {isSpeakingAnalysis && !isLoadingAnalysisAudio && (
                      <button
                        type="button"
                        onClick={speech.stop}
                        aria-label={t.stopAudio}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700/70 text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                      >
                        <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                        <span>{t.stopAudio}</span>
                      </button>
                    )}
                  </>
                )}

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
            </div>

            {/* Resumen destacado */}
            <div className="p-5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/35 border border-indigo-200/70 dark:border-indigo-800/60">
              <div className="flex items-center justify-between gap-2 mb-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  {t.summary}
                </h4>
                <SectionAudioButton
                  sourceId="analysis-summary"
                  sectionLabel={t.summary}
                  text={analysis.summary}
                  language={language}
                  speech={speech}
                  labels={{
                    listen: t.listen,
                    pause: t.pauseAudio,
                    resume: t.resumeAudio,
                    stop: t.stopAudio,
                    loading: t.loadingAudio,
                  }}
                />
              </div>
              <p
                className={`text-slate-800 dark:text-slate-100 leading-relaxed ${fontClasses.analysis}`}
              >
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
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <Landmark className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                      <h5 className="font-semibold text-slate-900 dark:text-white">
                        {t.historicalContext}
                      </h5>
                    </div>
                    <SectionAudioButton
                      sourceId="analysis-historical"
                      sectionLabel={t.historicalContext}
                      text={analysis.explanation.historical}
                      language={language}
                      speech={speech}
                      labels={{
                        listen: t.listen,
                        pause: t.pauseAudio,
                        resume: t.resumeAudio,
                        stop: t.stopAudio,
                        loading: t.loadingAudio,
                      }}
                    />
                  </div>
                  <p
                    className={`text-slate-700 dark:text-slate-300 leading-relaxed ${fontClasses.analysis}`}
                  >
                    {analysis.explanation.historical}
                  </p>
                </section>

                <section className="p-5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-700/70">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <Globe2 className="w-4 h-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
                      <h5 className="font-semibold text-slate-900 dark:text-white">
                        {t.culturalAspects}
                      </h5>
                    </div>
                    <SectionAudioButton
                      sourceId="analysis-cultural"
                      sectionLabel={t.culturalAspects}
                      text={analysis.explanation.cultural}
                      language={language}
                      speech={speech}
                      labels={{
                        listen: t.listen,
                        pause: t.pauseAudio,
                        resume: t.resumeAudio,
                        stop: t.stopAudio,
                        loading: t.loadingAudio,
                      }}
                    />
                  </div>
                  <p
                    className={`text-slate-700 dark:text-slate-300 leading-relaxed ${fontClasses.analysis}`}
                  >
                    {analysis.explanation.cultural}
                  </p>
                </section>

                <section className="p-5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-700/70">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      <h5 className="font-semibold text-slate-900 dark:text-white">
                        {t.practicalApplications}
                      </h5>
                    </div>
                    <SectionAudioButton
                      sourceId="analysis-practical"
                      sectionLabel={t.practicalApplications}
                      text={analysis.explanation.practical}
                      language={language}
                      speech={speech}
                      labels={{
                        listen: t.listen,
                        pause: t.pauseAudio,
                        resume: t.resumeAudio,
                        stop: t.stopAudio,
                        loading: t.loadingAudio,
                      }}
                    />
                  </div>
                  <p
                    className={`text-slate-700 dark:text-slate-300 leading-relaxed ${fontClasses.analysis}`}
                  >
                    {analysis.explanation.practical}
                  </p>
                </section>
              </div>
            </div>
          </div>
        ) : (
          /* Estado inicial bajo demanda: 0 tokens gastados hasta pulsar el botón */
          <div className="space-y-4 p-5 rounded-xl bg-gradient-to-r from-indigo-50/80 via-slate-50 to-purple-50/70 dark:from-indigo-950/35 dark:via-slate-900/60 dark:to-purple-950/30 border border-indigo-200/70 dark:border-indigo-800/50">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    {t.aiStudyTitle}
                  </h3>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl">
                  {analysisMode === 'simple'
                    ? t.analysisModeSimpleDesc
                    : t.analysisModeDeepDesc}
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

            {/* Selector de nivel de explicación */}
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-indigo-200/50 dark:border-indigo-800/40">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.analysisModeLabel}:
              </span>
              <div
                role="group"
                aria-label={t.analysisModeLabel}
                className="inline-flex items-center rounded-lg bg-white/90 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => handleSelectAnalysisMode('simple')}
                  aria-pressed={analysisMode === 'simple'}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                    analysisMode === 'simple'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.analysisModeSimple}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectAnalysisMode('deep')}
                  aria-pressed={analysisMode === 'deep'}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                    analysisMode === 'deep'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.analysisModeDeep}</span>
                </button>
              </div>
            </div>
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
