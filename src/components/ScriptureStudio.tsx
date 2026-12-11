import React from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  BookText,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Copy,
  Image as ImageIcon,
  Loader2,
  Pause,
  PenLine,
  Play,
  Share2,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { BibleChapter, BibleLanguage, BibleVerse } from '../types/bible';
import { fetchChapter, fetchVerse } from '../services/bibleApi';
import { bibleBooksById } from '../data/books';
import { getBookName } from '../data/bookTranslations';
import { ReadingPlan, ReadingPlanDay } from '../data/readingPlans';
import {
  bibleVersionsByLanguage,
  findVersionWithLanguage,
  getDefaultComparisonVersion,
  getOrderedComparisonGroups,
} from '../data/bibleVersions';
import { neuralVoicesByLanguage } from '../data/ttsVoices';
import { translations } from '../data/translations';
import { formatVerseRefRange } from '../utils/storage';
import {
  AnnotationsMap,
  getAnnotationKey,
  HIGHLIGHT_COLORS,
  HIGHLIGHT_INK_STYLES,
  HighlightColor,
  UpsertAnnotationInput,
} from '../utils/annotations';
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
import { EraGuidePanel } from './EraGuidePanel';

type ReadingTab = 'passage' | 'chapter' | 'compare';

export interface ActivePlanContext {
  plan: ReadingPlan;
  dayEntry: ReadingPlanDay;
  isCompleted: boolean;
  nextDayEntry: ReadingPlanDay | null;
  completedCount: number;
  totalDays: number;
}

interface ScriptureStudioProps {
  verse: BibleVerse;
  language: BibleLanguage;
  isFavorite: boolean;
  isVerseLoading: boolean;
  annotations: AnnotationsMap;
  preferredTab?: { tab: 'passage' | 'chapter'; nonce: number } | null;
  activePlanContext?: ActivePlanContext | null;
  onToggleFavorite: (verse: BibleVerse) => void;
  onNavigateVerse: (nextVerse: number) => void;
  onOpenReference: (ref: {
    bookId: string;
    chapter: number;
    verse: number;
    endVerse?: number;
  }) => void;
  onChangeVersion: (nextTranslationId: string) => void;
  onUpdateAnnotation: (input: UpsertAnnotationInput) => void;
  onTogglePlanDay?: (plan: ReadingPlan, dayNumber: number) => void;
  onOpenPlanDay?: (plan: ReadingPlan, dayNumber?: number) => void;
}

function PassageText({
  verse,
  fontSize,
  compact = false,
  dropCap = false,
  highlightColor,
}: {
  verse: BibleVerse;
  fontSize: ReadingFontSize;
  compact?: boolean;
  dropCap?: boolean;
  highlightColor?: HighlightColor;
}) {
  const isRange = Boolean(verse.verses && verse.verses.length > 1);
  const textDir = verse.language === 'ar' ? 'rtl' : 'ltr';
  const sizeClass = compact
    ? PASSAGE_FONT_CLASSES[fontSize].compact
    : PASSAGE_FONT_CLASSES[fontSize].standard;
  const useDropCap = dropCap && !isRange && verse.language !== 'zh' && verse.language !== 'ar';
  const highlightWash = highlightColor
    ? `${HIGHLIGHT_INK_STYLES[highlightColor].wash} rounded-sm px-1 py-0.5 [box-decoration-break:clone]`
    : '';

  if (isRange && verse.verses) {
    return (
      <p
        dir={textDir}
        className={`font-scripture leading-[1.85] text-[#291e14] dark:text-[#f2e6d0] space-x-1 transition-all duration-150 ${sizeClass}`}
      >
        {verse.verses.map((v) => (
          <span key={v.number} className="inline">
            <sup className="font-display text-xs font-bold text-[#8b2626] dark:text-[#d4a853] me-1 select-none">
              {v.number}
            </sup>
            {highlightColor ? (
              <mark className={`text-inherit ${highlightWash}`}>{v.text}</mark>
            ) : (
              v.text
            )}{' '}
          </span>
        ))}
      </p>
    );
  }

  return (
    <p
      dir={textDir}
      className={`font-scripture leading-[1.85] text-[#291e14] dark:text-[#f2e6d0] transition-all duration-150 ${sizeClass} ${
        useDropCap ? 'codex-dropcap' : ''
      }`}
    >
      {highlightColor ? (
        <mark className={`text-inherit ${highlightWash}`}>{verse.text}</mark>
      ) : (
        verse.text
      )}
    </p>
  );
}

export function ScriptureStudio({
  verse,
  language,
  isFavorite,
  isVerseLoading,
  annotations,
  preferredTab,
  activePlanContext,
  onToggleFavorite,
  onNavigateVerse,
  onOpenReference,
  onChangeVersion,
  onUpdateAnnotation,
  onTogglePlanDay,
  onOpenPlanDay,
}: ScriptureStudioProps) {
  const [readingTab, setReadingTab] = React.useState<ReadingTab>(
    () => preferredTab?.tab ?? 'passage'
  );

  React.useEffect(() => {
    if (preferredTab) {
      setReadingTab(preferredTab.tab);
    }
  }, [preferredTab]);
  const [fontSize, setFontSize] = React.useState<ReadingFontSize>(() =>
    loadReadingFontSize()
  );
  const [copiedVerse, setCopiedVerse] = React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);
  const [showImageModal, setShowImageModal] = React.useState(false);
  const [isEditingNote, setIsEditingNote] = React.useState(false);
  const [noteDraft, setNoteDraft] = React.useState('');

  // Full chapter state
  const [chapterData, setChapterData] = React.useState<BibleChapter | null>(null);
  const [chapterLoading, setChapterLoading] = React.useState(false);
  const [chapterError, setChapterError] = React.useState<string | null>(null);

  // Comparison state
  const [compareTranslationId, setCompareTranslationId] = React.useState<string>(
    () => getDefaultComparisonVersion(language, verse.translationId).version.id
  );
  const [comparedVerse, setComparedVerse] = React.useState<BibleVerse | null>(null);
  const [compareLoading, setCompareLoading] = React.useState(false);
  const [compareError, setCompareError] = React.useState<string | null>(null);

  const chapterAbortRef = React.useRef<AbortController | null>(null);
  const compareAbortRef = React.useRef<AbortController | null>(null);
  const activeChapterVerseRef = React.useRef<HTMLButtonElement | null>(null);
  const touchStartRef = React.useRef<{ x: number; y: number; time: number } | null>(null);
  const turnTimerRef = React.useRef<number | null>(null);
  const lastManualTurnAtRef = React.useRef<number>(0);
  const prevVerseLocRef = React.useRef<{
    bookId: string;
    chapter: number;
    verse: number;
  } | null>(null);

  const [turnAnim, setTurnAnim] = React.useState<{
    direction: 'next' | 'prev' | null;
    nonce: number;
  }>({ direction: null, nonce: 0 });

  const speech = useSpeechReader(language);
  const t = translations[language];
  const displayBookName = getBookName(verse.bookId, language);
  const rangeLabel = formatVerseRefRange(verse.verse, verse.endVerse);
  const lastVerseInSelection = verse.endVerse ?? verse.verse;
  const totalBookChapters = bibleBooksById[verse.bookId]?.chapters ?? verse.chapter;

  const canGoPrevious =
    readingTab === 'chapter'
      ? verse.chapter > 1
      : verse.verse > 1 || verse.chapter > 1;
  const canGoNext =
    readingTab === 'chapter'
      ? verse.chapter < totalBookChapters
      : (verse.totalVerses > 0 && lastVerseInSelection < verse.totalVerses) ||
        verse.chapter < totalBookChapters;

  const versionsForLanguage = bibleVersionsByLanguage[language];
  const neuralVoices = neuralVoicesByLanguage[language];
  const comparisonGroups = React.useMemo(
    () => getOrderedComparisonGroups(language, verse.translationId),
    [language, verse.translationId]
  );

  const canDecreaseFont = fontSize !== READING_FONT_SIZES[0];
  const canIncreaseFont = fontSize !== READING_FONT_SIZES[READING_FONT_SIZES.length - 1];
  const fontClasses = PASSAGE_FONT_CLASSES[fontSize];
  const currentAnnotationKey = getAnnotationKey(
    verse.bookId,
    verse.chapter,
    verse.verse,
    verse.endVerse
  );
  const currentAnnotation = annotations[currentAnnotationKey];

  const triggerPageTurn = React.useCallback((dir: 'next' | 'prev') => {
    if (turnTimerRef.current !== null) {
      window.clearTimeout(turnTimerRef.current);
    }
    setTurnAnim((state) => ({ direction: dir, nonce: state.nonce + 1 }));
    turnTimerRef.current = window.setTimeout(() => {
      setTurnAnim((state) => ({ ...state, direction: null }));
      turnTimerRef.current = null;
    }, 720);
  }, []);

  React.useEffect(() => {
    return () => {
      if (turnTimerRef.current !== null) {
        window.clearTimeout(turnTimerRef.current);
      }
    };
  }, []);

  // Also trigger turn animation when jumping from search or related passages
  React.useEffect(() => {
    const prev = prevVerseLocRef.current;
    const current = {
      bookId: verse.bookId,
      chapter: verse.chapter,
      verse: verse.verse,
    };

    if (prev) {
      const changed =
        prev.bookId !== current.bookId ||
        prev.chapter !== current.chapter ||
        prev.verse !== current.verse;

      if (changed && Date.now() - lastManualTurnAtRef.current > 500) {
        let dir: 'next' | 'prev' = 'next';
        if (prev.bookId === current.bookId) {
          if (current.chapter < prev.chapter) {
            dir = 'prev';
          } else if (current.chapter === prev.chapter && current.verse < prev.verse) {
            dir = 'prev';
          }
        }
        triggerPageTurn(dir);
      }
    }

    prevVerseLocRef.current = current;
  }, [triggerPageTurn, verse.bookId, verse.chapter, verse.verse]);

  const handleTurnPrevious = React.useCallback(() => {
    if (!canGoPrevious || isVerseLoading) return;
    lastManualTurnAtRef.current = Date.now();
    triggerPageTurn('prev');
    if (readingTab === 'chapter') {
      onOpenReference({
        bookId: verse.bookId,
        chapter: verse.chapter - 1,
        verse: 1,
      });
      return;
    }
    if (verse.verse > 1) {
      onNavigateVerse(verse.verse - 1);
    } else if (verse.chapter > 1) {
      onOpenReference({
        bookId: verse.bookId,
        chapter: verse.chapter - 1,
        verse: 1,
      });
    }
  }, [
    canGoPrevious,
    isVerseLoading,
    onNavigateVerse,
    onOpenReference,
    readingTab,
    triggerPageTurn,
    verse.bookId,
    verse.chapter,
    verse.verse,
  ]);

  const handleTurnNext = React.useCallback(() => {
    if (!canGoNext || isVerseLoading) return;
    lastManualTurnAtRef.current = Date.now();
    triggerPageTurn('next');
    if (readingTab === 'chapter') {
      onOpenReference({
        bookId: verse.bookId,
        chapter: verse.chapter + 1,
        verse: 1,
      });
      return;
    }
    if (verse.totalVerses > 0 && lastVerseInSelection < verse.totalVerses) {
      onNavigateVerse(lastVerseInSelection + 1);
    } else if (verse.chapter < totalBookChapters) {
      onOpenReference({
        bookId: verse.bookId,
        chapter: verse.chapter + 1,
        verse: 1,
      });
    }
  }, [
    canGoNext,
    isVerseLoading,
    lastVerseInSelection,
    onNavigateVerse,
    onOpenReference,
    readingTab,
    totalBookChapters,
    triggerPageTurn,
    verse.bookId,
    verse.chapter,
    verse.totalVerses,
  ]);

  // Keyboard shortcuts: Left / Right arrow keys to turn pages
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      if (showImageModal || isEditingNote) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (document.querySelector('[role="dialog"]')) {
        return;
      }

      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;

      const isRtl = language === 'ar' || document.documentElement.dir === 'rtl';
      const isNextKey = isRtl ? e.key === 'ArrowLeft' : e.key === 'ArrowRight';

      if (isNextKey && canGoNext) {
        e.preventDefault();
        handleTurnNext();
      } else if (!isNextKey && canGoPrevious) {
        e.preventDefault();
        handleTurnPrevious();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    canGoNext,
    canGoPrevious,
    handleTurnNext,
    handleTurnPrevious,
    isEditingNote,
    language,
    showImageModal,
  ]);

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      time: Date.now(),
    };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || e.changedTouches.length !== 1) return;

    const selectedText = window.getSelection()?.toString().trim();
    if (selectedText) return;

    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    const dt = Date.now() - start.time;

    if (dt > 650 || Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.4) {
      return;
    }

    const isRtl = language === 'ar' || document.documentElement.dir === 'rtl';
    const swipedNext = isRtl ? dx > 0 : dx < 0;

    if (swipedNext) {
      handleTurnNext();
    } else {
      handleTurnPrevious();
    }
  };

  const highlightColorLabels: Record<HighlightColor, string> = {
    gold: t.highlightGold,
    crimson: t.highlightCrimson,
    olive: t.highlightOlive,
    sapphire: t.highlightSapphire,
  };

  React.useEffect(() => {
    setIsEditingNote(false);
    setNoteDraft(currentAnnotation?.note ?? '');
  }, [currentAnnotationKey, currentAnnotation?.note]);

  const handleToggleHighlight = (color: HighlightColor) => {
    const nextColor = currentAnnotation?.color === color ? null : color;
    onUpdateAnnotation({
      bookId: verse.bookId,
      chapter: verse.chapter,
      verse: verse.verse,
      endVerse: verse.endVerse,
      color: nextColor,
      snippet: verse.text,
      language,
      translationId: verse.translationId,
      translationName: verse.translationName,
    });
  };

  const handleOpenNoteEditor = () => {
    setNoteDraft(currentAnnotation?.note ?? '');
    setIsEditingNote(true);
  };

  const handleSaveNote = () => {
    onUpdateAnnotation({
      bookId: verse.bookId,
      chapter: verse.chapter,
      verse: verse.verse,
      endVerse: verse.endVerse,
      note: noteDraft,
      snippet: verse.text,
      language,
      translationId: verse.translationId,
      translationName: verse.translationName,
    });
    setIsEditingNote(false);
  };

  const handleDeleteNote = () => {
    onUpdateAnnotation({
      bookId: verse.bookId,
      chapter: verse.chapter,
      verse: verse.verse,
      endVerse: verse.endVerse,
      note: null,
    });
    setNoteDraft('');
    setIsEditingNote(false);
  };

  const isSpeakingPassage =
    speech.status !== 'idle' && speech.activeSource === 'passage';
  const isLoadingPassageAudio =
    speech.status === 'loading' && speech.activeSource === 'passage';
  const isSpeakingChapter =
    speech.status !== 'idle' && speech.activeSource === 'chapter';
  const isLoadingChapterAudio =
    speech.status === 'loading' && speech.activeSource === 'chapter';
  const playingChapterVerseNumber =
    isSpeakingChapter && typeof speech.activeQueueItemId === 'number'
      ? speech.activeQueueItemId
      : null;

  // Keep the right-hand EraGuidePanel synchronized with the active verse in Chapter mode
  // (whether selected or currently being read/paused during continuous chapter playback).
  const effectiveStudyVerse = React.useMemo<BibleVerse>(() => {
    if (readingTab !== 'chapter' || !chapterData) {
      return verse;
    }

    const activeChapterNum =
      playingChapterVerseNumber !== null ? playingChapterVerseNumber : verse.verse;
    const matchedEntry = chapterData.verses.find(
      (entry) => entry.number === activeChapterNum
    );

    if (!matchedEntry) {
      return verse;
    }

    if (matchedEntry.number === verse.verse && !verse.endVerse) {
      return verse;
    }

    return {
      ...verse,
      verse: matchedEntry.number,
      endVerse: undefined,
      text: matchedEntry.text,
      verses: undefined,
    };
  }, [readingTab, chapterData, playingChapterVerseNumber, verse]);

  const stopSpeech = speech.stop;
  React.useEffect(() => {
    stopSpeech();
    setCopiedVerse(false);
    setCopiedLink(false);
  }, [verse.bookId, verse.chapter, verse.verse, verse.endVerse, language, stopSpeech]);

  React.useEffect(() => {
    if (compareTranslationId === verse.translationId) {
      const nextDefault = getDefaultComparisonVersion(language, verse.translationId);
      setCompareTranslationId(nextDefault.version.id);
    }
  }, [compareTranslationId, language, verse.translationId]);

  // Load full chapter whenever the Chapter tab is active
  React.useEffect(() => {
    if (readingTab !== 'chapter') return;

    const alreadyMatches =
      chapterData &&
      chapterData.bookId === verse.bookId &&
      chapterData.chapter === verse.chapter &&
      chapterData.language === language &&
      chapterData.translationId === verse.translationId;

    if (alreadyMatches) return;

    chapterAbortRef.current?.abort();
    const controller = new AbortController();
    chapterAbortRef.current = controller;

    const load = async () => {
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

    void load();
    return () => controller.abort();
  }, [
    readingTab,
    verse.bookId,
    verse.chapter,
    verse.translationId,
    language,
    chapterData,
    t.chapterLoadError,
  ]);

  // Auto-scroll active verse inside Chapter tab
  React.useEffect(() => {
    if (readingTab === 'chapter' && chapterData && activeChapterVerseRef.current) {
      activeChapterVerseRef.current.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth',
      });
    }
  }, [readingTab, chapterData, verse.verse, playingChapterVerseNumber]);

  // Load compared version whenever Compare tab is active
  React.useEffect(() => {
    if (readingTab !== 'compare') {
      compareAbortRef.current?.abort();
      return;
    }

    const target = findVersionWithLanguage(compareTranslationId);
    if (!target || target.version.id === verse.translationId) return;

    compareAbortRef.current?.abort();
    const controller = new AbortController();
    compareAbortRef.current = controller;

    const load = async () => {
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

    void load();
    return () => controller.abort();
  }, [
    readingTab,
    compareTranslationId,
    verse.bookId,
    verse.chapter,
    verse.verse,
    verse.endVerse,
    verse.translationId,
    t.comparisonError,
  ]);

  const handleStepFont = (delta: -1 | 1) => {
    setFontSize((current) => {
      const next = stepReadingFontSize(current, delta);
      saveReadingFontSize(next);
      return next;
    });
  };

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

  const handlePrimaryListen = () => {
    if (readingTab === 'chapter') {
      if (isLoadingChapterAudio) {
        speech.stop();
        return;
      }
      if (isSpeakingChapter) {
        speech.togglePause();
        return;
      }
      startChapterPlayback(0);
      return;
    }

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

  const isPrimaryAudioActive =
    readingTab === 'chapter' ? isSpeakingChapter : isSpeakingPassage;
  const isPrimaryAudioLoading =
    readingTab === 'chapter' ? isLoadingChapterAudio : isLoadingPassageAudio;
  const primaryAudioIdleLabel =
    readingTab === 'chapter' ? t.listenChapter : t.listen;

  const handleCopyVerse = async () => {
    const primaryLine = `${displayBookName} ${verse.chapter}:${rangeLabel} (${verse.translationName}) — "${verse.text}"`;
    const formatted =
      readingTab === 'compare' && comparedVerse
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

  return (
    <div className="codex-binding rounded-[18px] p-2.5 sm:p-3.5 md:p-4 relative">
      {/* Borde cosido dorado interior de la cubierta de cuero */}
      <div className="pointer-events-none absolute inset-1.5 rounded-[14px] border border-[#d4a853]/25" />

      {/* Bloque físico de páginas abiertas (2 hojas + lomo central) */}
      <div className="codex-pages-block rounded-md overflow-x-clip grid grid-cols-1 lg:grid-cols-2 relative min-h-[640px]">
        {/* Hoja física girando en 3D sobre el lomo central del libro abierto (escritorio) */}
        {turnAnim.direction && turnAnim.nonce > 0 && (
          <div
            key={`book-flip-${turnAnim.nonce}`}
            aria-hidden="true"
            className="hidden lg:block pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-md codex-flip-stage"
          >
            <div
              className={`codex-flip-cast-shadow ${
                turnAnim.direction === 'next' ? 'codex-shadow-next' : 'codex-shadow-prev'
              }`}
            />
            <div
              className={`codex-flip-leaf ${
                turnAnim.direction === 'next' ? 'codex-leaf-next' : 'codex-leaf-prev'
              }`}
            >
              <div className="codex-flip-face codex-flip-face-front">
                <div className="codex-flip-sheen" />
              </div>
              <div className="codex-flip-face codex-flip-face-back">
                <div className="codex-flip-sheen" />
              </div>
            </div>
          </div>
        )}

        {/* Cinta marcapáginas carmesí colgando del lomo central (clic para guardar favorito) */}
        <button
          type="button"
          onClick={() => onToggleFavorite(verse)}
          title={isFavorite ? t.favorited : t.favorite}
          aria-label={isFavorite ? t.favorited : t.favorite}
          aria-pressed={isFavorite}
          className={`hidden lg:flex codex-ribbon absolute top-0 left-1/2 -translate-x-1/2 z-20 w-7 items-start justify-center pt-2 transition-all duration-200 ${
            isFavorite
              ? 'h-14 bg-gradient-to-b from-[#9c2424] to-[#681616] text-[#f4d483]'
              : 'h-11 bg-gradient-to-b from-[#7b2824]/85 to-[#541815]/85 text-[#e7c985]/60 hover:h-13 hover:text-[#f4d483]'
          }`}
        >
          <Bookmark
            className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`}
            aria-hidden="true"
          />
        </button>

        {/* PÁGINA IZQUIERDA: LA SAGRADA ESCRITURA */}
        <article
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="codex-page-left relative min-w-0 rounded-t-md lg:rounded-t-none lg:rounded-s-md p-4 sm:p-7 lg:px-9 lg:py-7 touch-pan-y"
        >
          {/* Barrido diagonal de hoja para móvil (1 columna) */}
          {turnAnim.direction && turnAnim.nonce > 0 && (
            <div
              key={`mobile-flip-${turnAnim.nonce}`}
              aria-hidden="true"
              className={`lg:hidden pointer-events-none absolute inset-0 z-30 rounded-t-md codex-flip-face-front ${
                turnAnim.direction === 'next'
                  ? 'codex-mobile-peel-next'
                  : 'codex-mobile-peel-prev'
              }`}
            />
          )}
          <div className="flex flex-col gap-4 lg:sticky lg:top-20">
            <div className="space-y-4">
              {/* Encabezado clásico de hoja bíblica */}
              <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 pb-3 border-b border-[#d4bf99]/80 dark:border-[#d4a853]/20">
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 min-w-0">
                <span className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-[#8b2626] dark:text-[#d4a853]">
                  {displayBookName} · {t.chapter} {verse.chapter}
                </span>

                {/* Selector de versión integrado como metadato impreso */}
                <div className="relative inline-flex items-center">
                  <label htmlFor="inline-version-select" className="sr-only">
                    {t.version}
                  </label>
                  <select
                    id="inline-version-select"
                    value={verse.translationId}
                    onChange={(e) => onChangeVersion(e.target.value)}
                    disabled={isVerseLoading}
                    className="appearance-none bg-none h-6 max-w-[165px] sm:max-w-none truncate rounded border border-[#d4bf99]/80 dark:border-[#d4a853]/25 bg-[#f4ebd8]/75 dark:bg-[#17120d] text-[#6d5230] dark:text-[#d4a853] font-scripture text-xs ps-2.5 pe-6 py-0 cursor-pointer focus:border-[#b88835] focus:ring-0"
                  >
                    {versionsForLanguage.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute end-1.5 h-3 w-3 text-[#8c6734] dark:text-[#d4a853]"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Acciones discretas de página */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(verse)}
                  aria-pressed={isFavorite}
                  title={isFavorite ? t.favorited : t.favorite}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs border transition-colors ${
                    isFavorite
                      ? 'bg-[#8b2626]/10 dark:bg-[#d4a853]/20 border-[#8b2626]/40 dark:border-[#d4a853]/60 text-[#8b2626] dark:text-[#e7c985]'
                      : 'border-[#d4bf99]/80 dark:border-[#d4a853]/25 text-[#7a6040] dark:text-[#b59c78] hover:text-[#2a1f16] dark:hover:text-[#efe3cf]'
                  }`}
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">{isFavorite ? t.favorited : t.favorite}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowImageModal(true)}
                  title={t.createImage}
                  aria-label={t.createImage}
                  className="p-1.5 rounded border border-[#d4bf99]/80 dark:border-[#d4a853]/25 text-[#7a6040] dark:text-[#b59c78] hover:text-[#2a1f16] dark:hover:text-[#efe3cf] transition-colors"
                >
                  <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={handleCopyVerse}
                  title={copiedVerse ? t.copied : t.copy}
                  aria-label={copiedVerse ? t.copied : t.copy}
                  className="p-1.5 rounded border border-[#d4bf99]/80 dark:border-[#d4a853]/25 text-[#7a6040] dark:text-[#b59c78] hover:text-[#2a1f16] dark:hover:text-[#efe3cf] transition-colors"
                >
                  {copiedVerse ? (
                    <Check className="w-3.5 h-3.5 text-[#4f773c] dark:text-[#9cc981]" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleShareLink}
                  title={copiedLink ? t.linkCopied : t.share}
                  aria-label={copiedLink ? t.linkCopied : t.share}
                  className="p-1.5 rounded border border-[#d4bf99]/80 dark:border-[#d4a853]/25 text-[#7a6040] dark:text-[#b59c78] hover:text-[#2a1f16] dark:hover:text-[#efe3cf] transition-colors"
                >
                  {copiedLink ? (
                    <Check className="w-3.5 h-3.5 text-[#4f773c] dark:text-[#9cc981]" aria-hidden="true" />
                  ) : (
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Pestañas editoriales discretas de vista de página */}
            <div
              role="tablist"
              className="shrink-0 grid grid-cols-3 border-b border-[#d4bf99]/75 dark:border-[#d4a853]/20"
            >
              <button
                type="button"
                role="tab"
                aria-selected={readingTab === 'passage'}
                onClick={() => setReadingTab('passage')}
                className={`min-w-0 inline-flex items-center justify-center gap-1 sm:gap-1.5 px-1 py-2 font-display text-[10px] sm:text-xs font-semibold uppercase tracking-[0.04em] sm:tracking-[0.1em] border-b-2 -mb-px transition-colors ${
                  readingTab === 'passage'
                    ? 'border-[#8b2626] dark:border-[#d4a853] text-[#291e14] dark:text-[#f2e6d0]'
                    : 'border-transparent text-[#856b49] dark:text-[#967f60] hover:text-[#291e14] dark:hover:text-[#e7d6ba]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{t.tabPassage}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={readingTab === 'chapter'}
                onClick={() => setReadingTab('chapter')}
                className={`min-w-0 inline-flex items-center justify-center gap-1 sm:gap-1.5 px-1 py-2 font-display text-[10px] sm:text-xs font-semibold uppercase tracking-[0.04em] sm:tracking-[0.1em] border-b-2 -mb-px transition-colors ${
                  readingTab === 'chapter'
                    ? 'border-[#8b2626] dark:border-[#d4a853] text-[#291e14] dark:text-[#f2e6d0]'
                    : 'border-transparent text-[#856b49] dark:text-[#967f60] hover:text-[#291e14] dark:hover:text-[#e7d6ba]'
                }`}
              >
                <BookText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{t.tabChapter}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={readingTab === 'compare'}
                onClick={() => setReadingTab('compare')}
                className={`min-w-0 inline-flex items-center justify-center gap-1 sm:gap-1.5 px-1 py-2 font-display text-[10px] sm:text-xs font-semibold uppercase tracking-[0.04em] sm:tracking-[0.1em] border-b-2 -mb-px transition-colors ${
                  readingTab === 'compare'
                    ? 'border-[#8b2626] dark:border-[#d4a853] text-[#291e14] dark:text-[#f2e6d0]'
                    : 'border-transparent text-[#856b49] dark:text-[#967f60] hover:text-[#291e14] dark:hover:text-[#e7d6ba]'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{t.tabCompare}</span>
              </button>
            </div>

            {/* Marcapáginas discreto del plan de lectura activo */}
            {activePlanContext && onTogglePlanDay && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-md border border-[#c7a978]/75 dark:border-[#d4a853]/30 bg-[#f4e8ce]/70 dark:bg-[#17120d]/90">
                <div className="flex items-center gap-2 min-w-0">
                  <Bookmark
                    className="w-3.5 h-3.5 shrink-0 fill-current text-[#8b2626] dark:text-[#d4a853]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 leading-tight">
                    <span className="block font-display text-[10px] font-semibold uppercase tracking-[0.1em] text-[#291e14] dark:text-[#f2e6d0] truncate">
                      {activePlanContext.plan.title[language]} ·{' '}
                      {language === 'zh'
                        ? `${t.planDayLabel} ${activePlanContext.dayEntry.day} ${t.planDaysUnit}`
                        : `${t.planDayLabel} ${activePlanContext.dayEntry.day}`}
                      /{activePlanContext.totalDays}
                    </span>
                    <span className="block font-scripture italic text-xs text-[#6d5230] dark:text-[#b59c78] truncate">
                      {activePlanContext.dayEntry.focus[language]}
                    </span>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onTogglePlanDay(
                        activePlanContext.plan,
                        activePlanContext.dayEntry.day
                      )
                    }
                    aria-pressed={activePlanContext.isCompleted}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-display text-[10px] font-semibold uppercase tracking-[0.08em] border transition-colors ${
                      activePlanContext.isCompleted
                        ? 'bg-[#5d7d47] border-[#5d7d47] text-white dark:bg-[#7ea664] dark:border-[#7ea664] dark:text-[#15100c]'
                        : 'bg-[#8b2626] border-[#8b2626] text-[#fbf5e8] hover:bg-[#6e1c1c] dark:bg-[#b88835] dark:border-[#b88835] dark:text-[#19110a] dark:hover:bg-[#d4a853]'
                    }`}
                  >
                    <Check className="w-3 h-3" aria-hidden="true" />
                    <span>
                      {activePlanContext.isCompleted ? t.planMarkedDone : t.planMarkDone}
                    </span>
                  </button>

                  {activePlanContext.isCompleted &&
                    activePlanContext.nextDayEntry &&
                    onOpenPlanDay && (
                      <button
                        type="button"
                        disabled={isVerseLoading}
                        onClick={() =>
                          onOpenPlanDay(
                            activePlanContext.plan,
                            activePlanContext.nextDayEntry!.day
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded font-display text-[10px] font-semibold uppercase tracking-[0.08em] border border-[#c7a978] dark:border-[#d4a853]/40 bg-[#fffdf7]/80 dark:bg-[#221a13] text-[#6d5230] dark:text-[#e7c985] hover:border-[#8b2626] dark:hover:border-[#d4a853] transition-colors"
                      >
                        <span>{t.planNextDay}</span>
                        <ArrowRight className="w-3 h-3 rtl:rotate-180" aria-hidden="true" />
                      </button>
                    )}
                </div>
              </div>
            )}

            {/* CUERPO SAGRADO DE LA PÁGINA IZQUIERDA */}
            <div>
              <div
                key={`${readingTab}-${verse.bookId}-${verse.chapter}-${verse.verse}`}
                className={turnAnim.nonce > 0 ? 'codex-content-settle' : undefined}
              >
              {readingTab === 'passage' && (
                <div className="py-4 sm:py-6 space-y-5">
                  {/* Título monumental de la cita */}
                  <div className="text-center space-y-2">
                    <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-[0.08em] text-[#291e14] dark:text-[#f4e8d2]">
                      {displayBookName} {verse.chapter}:{rangeLabel}
                    </h1>
                    <div className="flex items-center justify-center gap-3 text-[#b88835]/80 dark:text-[#d4a853]/50">
                      <span className="h-px w-12 bg-current" />
                      <span className="text-xs select-none" aria-hidden="true">✦</span>
                      <span className="h-px w-12 bg-current" />
                    </div>
                  </div>

                  {/* Pasaje con Capitular Iluminada */}
                  <div className="px-1 sm:px-3">
                    <PassageText
                      verse={verse}
                      fontSize={fontSize}
                      dropCap
                      highlightColor={currentAnnotation?.color}
                    />
                  </div>

                  {/* Ornamento de cierre */}
                  <div className="text-center pt-1">
                    <span className="font-scripture italic text-sm text-[#8a704d] dark:text-[#9c8465]">
                      — {verse.translationName} —
                    </span>
                  </div>

                  {/* Barra editorial de tintas de subrayado y nota al margen */}
                  <div className="pt-2 border-t border-[#d4bf99]/55 dark:border-[#d4a853]/15 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div
                        role="group"
                        aria-label={t.highlightLabel}
                        className="inline-flex items-center gap-1.5"
                      >
                        <span className="font-display text-[10px] uppercase tracking-[0.12em] text-[#8a704d] dark:text-[#9c8465] me-1">
                          {t.highlightLabel}:
                        </span>
                        {HIGHLIGHT_COLORS.map((color) => {
                          const isSelected = currentAnnotation?.color === color;
                          const style = HIGHLIGHT_INK_STYLES[color];
                          const label = highlightColorLabels[color];
                          return (
                            <button
                              key={color}
                              type="button"
                              onClick={() => handleToggleHighlight(color)}
                              aria-pressed={isSelected}
                              aria-label={label}
                              title={isSelected ? `${label} (${t.clearHighlight})` : label}
                              className={`w-5 h-5 rounded-full transition-transform ${style.dot} ${
                                isSelected
                                  ? `ring-2 ring-offset-2 ring-offset-[#fbf5e8] dark:ring-offset-[#1c1610] ${style.ring} scale-110`
                                  : 'opacity-70 hover:opacity-100 hover:scale-105'
                              }`}
                            />
                          );
                        })}
                        {currentAnnotation?.color && (
                          <button
                            type="button"
                            onClick={() => handleToggleHighlight(currentAnnotation.color!)}
                            aria-label={t.clearHighlight}
                            title={t.clearHighlight}
                            className="p-0.5 ms-0.5 rounded text-[#8a704d] hover:text-[#8b2626] dark:text-[#9c8465] dark:hover:text-[#e07a6d] transition-colors"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={handleOpenNoteEditor}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs border transition-colors ${
                          currentAnnotation?.note || isEditingNote
                            ? 'bg-[#8b2626]/10 dark:bg-[#d4a853]/15 border-[#8b2626]/35 dark:border-[#d4a853]/45 text-[#8b2626] dark:text-[#e7c985] font-medium'
                            : 'border-[#d4bf99] dark:border-[#d4a853]/25 bg-[#fffdf7]/70 dark:bg-[#17120d] text-[#6d5230] dark:text-[#c7a978] hover:border-[#8b2626]/60 dark:hover:border-[#d4a853]/65'
                        }`}
                      >
                        <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {currentAnnotation?.note ? t.editMarginNote : t.addMarginNote}
                        </span>
                      </button>
                    </div>

                    {/* Editor inline de nota al margen */}
                    {isEditingNote ? (
                      <div className="rounded-md border border-[#c7a978]/85 dark:border-[#d4a853]/35 bg-[#f4ebd8]/80 dark:bg-[#16110c] p-3 space-y-2.5">
                        <label
                          htmlFor="margin-note-input"
                          className="block font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8b2626] dark:text-[#d4a853]"
                        >
                          ✦ {t.marginNoteTitle}
                        </label>
                        <textarea
                          id="margin-note-input"
                          rows={3}
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                              e.preventDefault();
                              handleSaveNote();
                            }
                          }}
                          placeholder={t.marginNotePlaceholder}
                          className="w-full rounded border border-[#d4bf99] dark:border-[#d4a853]/25 bg-[#fffdf7] dark:bg-[#1e1711] px-3 py-2 font-scripture text-sm sm:text-base text-[#291e14] dark:text-[#efe3cf] placeholder-[#9b8262] dark:placeholder-[#7d684d] focus:border-[#b88835] focus:ring-1 focus:ring-[#b88835] resize-y"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            {currentAnnotation?.note && (
                              <button
                                type="button"
                                onClick={handleDeleteNote}
                                className="inline-flex items-center gap-1 text-xs text-[#8b2626] dark:text-[#e07a6d] hover:underline"
                              >
                                <Trash2 className="w-3 h-3" aria-hidden="true" />
                                <span>{t.deleteNote}</span>
                              </button>
                            )}
                          </div>
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setNoteDraft(currentAnnotation?.note ?? '');
                                setIsEditingNote(false);
                              }}
                              className="px-2.5 py-1 rounded text-xs border border-[#d4bf99] dark:border-[#d4a853]/25 text-[#6d5230] dark:text-[#b59c78] hover:text-[#291e14] dark:hover:text-[#efe3cf] transition-colors"
                            >
                              {t.cancel}
                            </button>
                            <button
                              type="button"
                              onClick={handleSaveNote}
                              className="px-3 py-1 rounded font-display text-[10px] font-semibold uppercase tracking-[0.12em] text-[#fbf5e8] bg-[#8b2626] hover:bg-[#6e1c1c] dark:bg-[#b88835] dark:hover:bg-[#d4a853] dark:text-[#19110a] transition-colors"
                            >
                              {t.saveNote}
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : currentAnnotation?.note ? (
                      <div
                        className={`rounded-e-md border-s-2 ${
                          currentAnnotation.color
                            ? HIGHLIGHT_INK_STYLES[currentAnnotation.color].border
                            : 'border-[#b88835] dark:border-[#d4a853]'
                        } bg-[#f4ebd8]/65 dark:bg-[#17120d]/90 px-3.5 py-2.5 space-y-1`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8b2626] dark:text-[#d4a853]">
                            ✦ {t.marginNoteTitle}
                          </span>
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={handleOpenNoteEditor}
                              aria-label={t.editMarginNote}
                              title={t.editMarginNote}
                              className="p-1 rounded text-[#7a6040] hover:text-[#291e14] dark:text-[#9c8465] dark:hover:text-[#e7c985] transition-colors"
                            >
                              <PenLine className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={handleDeleteNote}
                              aria-label={t.deleteNote}
                              title={t.deleteNote}
                              className="p-1 rounded text-[#7a6040] hover:text-[#8b2626] dark:text-[#9c8465] dark:hover:text-[#e07a6d] transition-colors"
                            >
                              <Trash2 className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                        <p className="font-scripture italic text-sm sm:text-base text-[#3c2a1a] dark:text-[#dfd1b8] leading-relaxed whitespace-pre-wrap">
                          {currentAnnotation.note}
                        </p>
                      </div>
                    ) : null}
                  </div>
                </div>
              )}

              {readingTab === 'chapter' && (
                <div className="space-y-2.5 py-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h1 className="font-display text-lg font-semibold tracking-[0.08em] text-[#291e14] dark:text-[#f2e6d0]">
                      {displayBookName} {verse.chapter}
                    </h1>
                    <span className="font-scripture italic text-xs text-[#856b49] dark:text-[#9c8465]">
                      {t.chapterClickHint}
                    </span>
                  </div>

                  {chapterLoading ? (
                    <div className="flex items-center justify-center gap-2 py-12 font-scripture italic text-base text-[#7a6040] dark:text-[#b59c78]">
                      <Loader2 className="w-4 h-4 animate-spin text-[#b88835]" aria-hidden="true" />
                      <span>{t.loadingChapter}</span>
                    </div>
                  ) : chapterError ? (
                    <p role="alert" className="font-scripture text-sm text-[#8b2626] dark:text-[#e07a6d] py-6 text-center">
                      {chapterError}
                    </p>
                  ) : chapterData ? (
                    <div className="h-[380px] sm:h-[420px] lg:h-[calc(100vh-22rem)] lg:min-h-[320px] lg:max-h-[500px] overflow-y-auto codex-scroll pe-2 space-y-1">
                      {chapterData.verses.map((entry, idx) => {
                        const isCurrentlySpoken = playingChapterVerseNumber === entry.number;
                        const isHighlighted =
                          entry.number >= verse.verse && entry.number <= lastVerseInSelection;
                        const entryAnnotation =
                          annotations[getAnnotationKey(verse.bookId, verse.chapter, entry.number)];
                        const entryInkClass = entryAnnotation?.color
                          ? HIGHLIGHT_INK_STYLES[entryAnnotation.color].chapterRow
                          : '';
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
                              if (
                                isSpeakingChapter &&
                                (speech.status === 'speaking' || speech.status === 'loading')
                              ) {
                                startChapterPlayback(idx);
                              } else {
                                if (isSpeakingChapter) {
                                  speech.stop();
                                }
                                onNavigateVerse(entry.number);
                              }
                            }}
                            className={`w-full text-start px-3 py-2 rounded-md leading-relaxed transition-colors ${
                              isCurrentlySpoken
                                ? 'bg-[#e7c985]/35 dark:bg-[#d4a853]/20 text-[#1d140c] dark:text-[#fff7e6] ring-1 ring-[#b88835] dark:ring-[#d4a853]'
                                : isHighlighted
                                  ? `${entryInkClass || 'bg-[#8b2626]/10 dark:bg-[#8b2626]/25'} text-[#291e14] dark:text-[#f4e8d2] ring-1 ring-[#8b2626]/35 dark:ring-[#d4a853]/40`
                                  : entryInkClass
                                    ? `${entryInkClass} text-[#291e14] dark:text-[#f2e6d0] hover:brightness-95 dark:hover:brightness-110`
                                    : 'text-[#362719] dark:text-[#ded0b8] hover:bg-[#efe2c6]/60 dark:hover:bg-[#261e16]'
                            }`}
                          >
                            <span className="inline-flex items-center gap-1 min-w-[2.25rem] font-display font-bold tabular-nums text-[11px] text-[#8b2626] dark:text-[#d4a853]">
                              {isCurrentlySpoken && (
                                <Volume2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                              )}
                              <span>{entry.number}</span>
                              {entryAnnotation?.note && (
                                <PenLine
                                  className="w-3 h-3 shrink-0 opacity-80"
                                  aria-label={t.marginNoteTitle}
                                />
                              )}
                            </span>
                            <span className={`font-scripture ${fontClasses.chapter}`}>
                              {entry.text}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              )}

              {readingTab === 'compare' && (
                <div className="space-y-4 py-2">
                  <h1 className="font-display text-xl font-semibold tracking-[0.08em] text-center text-[#291e14] dark:text-[#f2e6d0]">
                    {displayBookName} {verse.chapter}:{rangeLabel}
                  </h1>

                  <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#d4bf99]/80 dark:divide-[#d4a853]/20 border-y border-[#d4bf99]/70 dark:border-[#d4a853]/20">
                    {/* Columna 1 */}
                    <div className="py-4 sm:pe-5 space-y-3">
                      <div className="h-7 flex items-center">
                        <span className="font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8b2626] dark:text-[#d4a853]">
                          {verse.translationName}
                        </span>
                      </div>
                      <PassageText verse={verse} fontSize={fontSize} compact />
                    </div>

                    {/* Columna 2 */}
                    <div className="py-4 sm:ps-5 space-y-3">
                      <div className="relative h-7 flex items-center">
                        <label htmlFor="compare-version" className="sr-only">
                          {t.compareWith}
                        </label>
                        <select
                          id="compare-version"
                          value={compareTranslationId}
                          onChange={(e) => setCompareTranslationId(e.target.value)}
                          className="appearance-none bg-none w-full h-7 rounded border border-[#d4bf99] dark:border-[#d4a853]/30 bg-[#f4ebd8]/75 dark:bg-[#17120d] text-[#6d5230] dark:text-[#e7c985] font-display text-[11px] font-semibold uppercase tracking-wide ps-2.5 pe-7 py-0 focus:border-[#b88835] focus:ring-0"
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
                          className="pointer-events-none absolute end-2 h-3.5 w-3.5 text-[#8c6734] dark:text-[#d4a853]"
                          aria-hidden="true"
                        />
                      </div>

                      {compareLoading ? (
                        <div className="flex items-center gap-2 py-4 font-scripture italic text-sm text-[#7a6040] dark:text-[#b59c78]">
                          <Loader2 className="w-4 h-4 animate-spin text-[#b88835]" aria-hidden="true" />
                          <span>{t.loadingComparison}</span>
                        </div>
                      ) : compareError ? (
                        <p role="alert" className="font-scripture text-sm text-[#8b2626] dark:text-[#e07a6d]">
                          {compareError}
                        </p>
                      ) : comparedVerse ? (
                        <PassageText verse={comparedVerse} fontSize={fontSize} compact />
                      ) : null}
                    </div>
                  </div>
                </div>
              )}
              </div>
            </div>
          </div>

          {/* PIE DE PÁGINA IZQUIERDA: Dock de Voz Neural + A-/A+ + Pasar página */}
          <div className="shrink-0 space-y-4">
            {/* Barra discreta de Voz Neural y tamaño de lectura */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-md bg-[#efe3cb]/75 dark:bg-[#15100c]/85 border border-[#d4bf99]/80 dark:border-[#d4a853]/20">
              {speech.isSupported ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={readingTab === 'chapter' && (!chapterData || chapterLoading)}
                    onClick={handlePrimaryListen}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-display text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors disabled:opacity-45 ${
                      isPrimaryAudioActive
                        ? 'bg-[#6b1b1b] text-[#f4d483] dark:bg-[#d4a853] dark:text-[#19110a]'
                        : 'bg-[#8b2626] hover:bg-[#6e1c1c] text-[#fbf5e8] dark:bg-[#b88835] dark:hover:bg-[#d4a853] dark:text-[#19110a]'
                    }`}
                  >
                    {isPrimaryAudioLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        <span>{t.loadingAudio}</span>
                      </>
                    ) : isPrimaryAudioActive ? (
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
                        <span>{primaryAudioIdleLabel}</span>
                      </>
                    )}
                  </button>

                  {isPrimaryAudioActive && !isPrimaryAudioLoading && (
                    <button
                      type="button"
                      onClick={speech.stop}
                      aria-label={t.stopAudio}
                      className="inline-flex items-center gap-1 px-2 py-1.5 rounded text-xs border border-[#d4bf99] dark:border-[#d4a853]/25 bg-[#fffdf7] dark:bg-[#201812] text-[#6d5230] dark:text-[#d9c7a8] hover:text-[#8b2626] transition-colors"
                    >
                      <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                      <span>{t.stopAudio}</span>
                    </button>
                  )}

                  {playingChapterVerseNumber !== null && chapterData && (
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold tabular-nums bg-[#b88835]/20 text-[#6e4c1e] dark:text-[#e7c985]">
                      {t.readingVerseLabel} {playingChapterVerseNumber}/{chapterData.totalVerses}
                    </span>
                  )}

                  {/* Selector de voz */}
                  <div className="relative">
                    <label htmlFor="tts-voice-select" className="sr-only">
                      {t.voiceLabel}
                    </label>
                    <select
                      id="tts-voice-select"
                      value={speech.selectedVoiceId}
                      onChange={(e) => speech.setSelectedVoiceId(e.target.value)}
                      className="appearance-none bg-none h-7 max-w-[145px] sm:max-w-[165px] truncate rounded border border-[#d4bf99] dark:border-[#d4a853]/25 bg-[#fffdf7] dark:bg-[#201812] text-[#3c2a1a] dark:text-[#e9dac0] text-[11px] font-medium ps-2 pe-6 py-0 focus:border-[#b88835] focus:ring-0"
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
                      className="pointer-events-none absolute end-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-[#8c6734] dark:text-[#c7a978]"
                      aria-hidden="true"
                    />
                  </div>

                  {/* Velocidad */}
                  <div
                    role="group"
                    aria-label={t.speechSpeed}
                    className="inline-flex items-center rounded border border-[#d4bf99] dark:border-[#d4a853]/25 bg-[#fffdf7] dark:bg-[#201812] p-0.5"
                  >
                    {SPEECH_RATES.map((rateOption) => {
                      const active = speech.rate === rateOption;
                      return (
                        <button
                          key={rateOption}
                          type="button"
                          onClick={() => speech.setRate(rateOption)}
                          aria-pressed={active}
                          className={`px-1.5 py-0.5 rounded-sm text-[11px] font-semibold tabular-nums transition-colors ${
                            active
                              ? 'bg-[#8b2626] text-[#fbf5e8] dark:bg-[#b88835] dark:text-[#19110a]'
                              : 'text-[#7a6040] dark:text-[#a8906e] hover:text-[#291e14] dark:hover:text-[#f2e6d0]'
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

              {/* A- / A+ */}
              <div
                role="group"
                aria-label={t.readingSize}
                className="inline-flex items-center rounded border border-[#d4bf99] dark:border-[#d4a853]/25 bg-[#fffdf7] dark:bg-[#201812] p-0.5 ms-auto"
              >
                <button
                  type="button"
                  onClick={() => handleStepFont(-1)}
                  disabled={!canDecreaseFont}
                  aria-label={t.decreaseFontSize}
                  className="px-2 py-0.5 font-display text-[11px] font-semibold text-[#3c2a1a] dark:text-[#e9dac0] hover:bg-[#efe2c6] dark:hover:bg-[#2d2219] disabled:opacity-35 transition-colors"
                >
                  A-
                </button>
                <span className="h-3 w-px bg-[#d4bf99] dark:bg-[#d4a853]/25" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => handleStepFont(1)}
                  disabled={!canIncreaseFont}
                  aria-label={t.increaseFontSize}
                  className="px-2 py-0.5 font-display text-[11px] font-semibold text-[#3c2a1a] dark:text-[#e9dac0] hover:bg-[#efe2c6] dark:hover:bg-[#2d2219] disabled:opacity-35 transition-colors"
                >
                  A+
                </button>
              </div>
            </div>

            {/* Pasar página (folio inferior clásico) */}
            <div className="pt-3 border-t border-[#d4bf99]/60 dark:border-[#d4a853]/15 flex items-center justify-between gap-2 sm:gap-3">
              <button
                type="button"
                disabled={!canGoPrevious || isVerseLoading}
                onClick={handleTurnPrevious}
                className="min-w-0 inline-flex items-center gap-1 font-display text-[11px] sm:text-xs font-semibold uppercase tracking-[0.06em] sm:tracking-[0.12em] text-[#6d5230] dark:text-[#d4a853] hover:text-[#8b2626] dark:hover:text-[#f4d483] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                <span className="truncate">
                  {readingTab === 'chapter' ? t.previousChapter : t.previousVerse}
                </span>
              </button>

              <div className="shrink-0 text-center leading-tight">
                <span className="block font-display text-[11px] tracking-[0.12em] sm:tracking-[0.18em] tabular-nums text-[#8a704d] dark:text-[#8c7556]">
                  {readingTab === 'chapter'
                    ? `${t.chapter} ${verse.chapter} / ${totalBookChapters}`
                    : `${rangeLabel} / ${verse.totalVerses}`}
                </span>
                <span className="hidden sm:block font-scripture italic text-[11px] text-[#9b805c] dark:text-[#786349]">
                  {t.pageTurnShortcutHint}
                </span>
              </div>

              <button
                type="button"
                disabled={!canGoNext || isVerseLoading}
                onClick={handleTurnNext}
                className="min-w-0 inline-flex items-center gap-1 font-display text-[11px] sm:text-xs font-semibold uppercase tracking-[0.06em] sm:tracking-[0.12em] text-[#6d5230] dark:text-[#d4a853] hover:text-[#8b2626] dark:hover:text-[#f4d483] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
              >
                <span className="truncate">
                  {readingTab === 'chapter' ? t.nextChapter : t.nextVerse}
                </span>
                <ChevronRight className="w-4 h-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          </div>
          </div>
        </article>

        {/* PÁGINA DERECHA: CRÓNICA E ILUSTRACIÓN DE LA ERA */}
        <EraGuidePanel
          verse={effectiveStudyVerse}
          language={language}
          fontSize={fontSize}
          speech={speech}
          onOpenReference={onOpenReference}
        />
      </div>

      {showImageModal && (
        <VerseImageModal
          verse={verse}
          language={language}
          onClose={() => setShowImageModal(false)}
        />
      )}
    </div>
  );
}
