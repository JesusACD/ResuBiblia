import React from 'react';
import { TopBar } from './components/TopBar';
import { SearchForm } from './components/SearchForm';
import { ScriptureStudio } from './components/ScriptureStudio';
import { ErrorMessage } from './components/ErrorMessage';
import { SavedVersesPanel } from './components/SavedVersesPanel';
import { DailyVerseCard } from './components/DailyVerseCard';
import { LibraryDrawer } from './components/LibraryDrawer';
import { TopicExplorerPanel } from './components/TopicExplorerPanel';
import { ReadingPlansPanel } from './components/ReadingPlansPanel';
import { TopicPassage } from './data/lifeTopics';
import { READING_PLANS_BY_ID, ReadingPlan } from './data/readingPlans';
import { ApiError, fetchVerse } from './services/bibleApi';
import { BibleLanguage, BibleVerse, SearchFormData } from './types/bible';
import { getDefaultBibleVersion, resolveBibleVersion } from './data/bibleVersions';
import { bibleBooksById } from './data/books';
import { translations } from './data/translations';
import {
  getVerseKey,
  loadFavorites,
  loadHistory,
  SavedVerseItem,
  saveFavorites,
  saveHistory,
} from './utils/storage';
import {
  AnnotationsMap,
  loadAnnotations,
  removeAnnotation,
  saveAnnotations,
  UpsertAnnotationInput,
  upsertAnnotation,
  VerseAnnotation,
} from './utils/annotations';
import {
  activatePlanAtDay,
  getPlanBookmarkInfo,
  loadReadingPlanState,
  ReadingPlansState,
  resetPlanProgress,
  saveReadingPlanState,
  togglePlanDayCompleted,
} from './utils/readingPlanProgress';

const LANGUAGE_STORAGE_KEY = 'resubiblia-language';
const SUPPORTED_LANGUAGES: BibleLanguage[] = ['es', 'en', 'pt', 'ar', 'zh'];

function isSupportedLanguage(value: string | null): value is BibleLanguage {
  return Boolean(value && SUPPORTED_LANGUAGES.includes(value as BibleLanguage));
}

function getInitialLanguage(): BibleLanguage {
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang');
  if (isSupportedLanguage(urlLang)) {
    return urlLang;
  }
  const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  if (isSupportedLanguage(saved)) {
    return saved;
  }
  return 'es';
}

function App() {
  const [verse, setVerse] = React.useState<BibleVerse | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [language, setLanguage] = React.useState<BibleLanguage>(getInitialLanguage);
  const [favorites, setFavorites] = React.useState<SavedVerseItem[]>(() => loadFavorites());
  const [history, setHistory] = React.useState<SavedVerseItem[]>(() => loadHistory());
  const [annotations, setAnnotations] = React.useState<AnnotationsMap>(() => loadAnnotations());
  const [readingPlansState, setReadingPlansState] = React.useState<ReadingPlansState>(() =>
    loadReadingPlanState()
  );
  const [preferredTab, setPreferredTab] = React.useState<{
    tab: 'passage' | 'chapter';
    nonce: number;
  } | null>(null);
  const [showLibrary, setShowLibrary] = React.useState(false);

  const lastQueryRef = React.useRef<{
    bookId: string;
    chapter: number;
    verse: number;
    endVerse?: number;
    translationId: string;
  } | null>(null);
  const abortControllerRef = React.useRef<AbortController | null>(null);

  React.useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  }, [language]);

  const recordHistory = React.useCallback((loaded: BibleVerse) => {
    const entry: SavedVerseItem = {
      bookId: loaded.bookId,
      chapter: loaded.chapter,
      verse: loaded.verse,
      endVerse: loaded.endVerse,
      language: loaded.language,
      translationId: loaded.translationId,
      translationName: loaded.translationName,
      text: loaded.text,
      savedAt: Date.now(),
    };

    setHistory((prev) => {
      const key = getVerseKey(entry);
      const filtered = prev.filter((item) => getVerseKey(item) !== key);
      const next = [entry, ...filtered].slice(0, 12);
      saveHistory(next);
      return next;
    });
  }, []);

  const syncUrlParams = React.useCallback((loaded: BibleVerse) => {
    const url = new URL(window.location.href);
    url.searchParams.set('book', loaded.bookId);
    url.searchParams.set('chapter', String(loaded.chapter));
    url.searchParams.set('verse', String(loaded.verse));
    if (loaded.endVerse && loaded.endVerse > loaded.verse) {
      url.searchParams.set('endVerse', String(loaded.endVerse));
    } else {
      url.searchParams.delete('endVerse');
    }
    url.searchParams.set('lang', loaded.language);
    url.searchParams.set('version', loaded.translationId);
    window.history.replaceState({}, '', url.toString());
  }, []);

  const executeFetch = React.useCallback(
    async (
      bookId: string,
      chapter: number,
      verseNumber: number,
      targetLanguage: BibleLanguage,
      translationId?: string,
      endVerse?: number
    ) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const resolvedVersion =
        resolveBibleVersion(targetLanguage, translationId) ??
        getDefaultBibleVersion(targetLanguage);
      const normalizedEnd = endVerse && endVerse > verseNumber ? endVerse : undefined;

      try {
        setIsLoading(true);
        setError(null);
        lastQueryRef.current = {
          bookId,
          chapter,
          verse: verseNumber,
          endVerse: normalizedEnd,
          translationId: resolvedVersion.id,
        };
        const result = await fetchVerse(
          bookId,
          chapter,
          verseNumber,
          targetLanguage,
          resolvedVersion.id,
          normalizedEnd,
          controller.signal
        );
        if (!controller.signal.aborted) {
          setVerse(result);
          recordHistory(result);
          syncUrlParams(result);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const t = translations[targetLanguage];
        if (err instanceof ApiError) {
          if (err.code === 'NOT_FOUND') {
            setError(t.errorNotFound);
          } else if (err.code === 'CONFIG_ERROR') {
            setError(t.errorConfig);
          } else if (err.code === 'BAD_REQUEST') {
            setError(t.invalidReference);
          } else {
            setError(t.errorUnexpected);
          }
        } else {
          setError(t.errorUnexpected);
        }
        setVerse(null);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [recordHistory, syncUrlParams]
  );

  // Load verse or range from shareable URL query params on initial mount (0 AI tokens)
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlBook = params.get('book')?.trim().toUpperCase();
    const urlChapter = Number(params.get('chapter'));
    const urlVerse = Number(params.get('verse'));
    const urlEndVerseParam = params.get('endVerse');
    const urlEndVerse = urlEndVerseParam ? Number(urlEndVerseParam) : undefined;
    const urlVersion = params.get('version') ?? undefined;
    const initialLang = getInitialLanguage();

    if (
      urlBook &&
      bibleBooksById[urlBook] &&
      Number.isInteger(urlChapter) &&
      urlChapter >= 1 &&
      urlChapter <= bibleBooksById[urlBook].chapters &&
      Number.isInteger(urlVerse) &&
      urlVerse >= 1
    ) {
      void executeFetch(
        urlBook,
        urlChapter,
        urlVerse,
        initialLang,
        urlVersion,
        urlEndVerse && Number.isInteger(urlEndVerse) && urlEndVerse > urlVerse
          ? urlEndVerse
          : undefined
      );
    }

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [executeFetch]);

  const handleSearch = (data: SearchFormData) => {
    void executeFetch(
      data.bookId,
      data.chapter,
      data.verse,
      data.language,
      data.translationId,
      data.endVerse
    );
  };

  const handleLanguageChange = (nextLanguage: BibleLanguage) => {
    setLanguage(nextLanguage);
    if (lastQueryRef.current) {
      const { bookId, chapter, verse: verseNumber, endVerse } = lastQueryRef.current;
      void executeFetch(
        bookId,
        chapter,
        verseNumber,
        nextLanguage,
        getDefaultBibleVersion(nextLanguage).id,
        endVerse
      );
    }
  };

  const handleNavigateVerse = (nextVerseNumber: number) => {
    if (!verse) return;
    void executeFetch(
      verse.bookId,
      verse.chapter,
      nextVerseNumber,
      language,
      verse.translationId
    );
  };

  const handleChangeVersion = (nextTranslationId: string) => {
    if (!verse) return;
    void executeFetch(
      verse.bookId,
      verse.chapter,
      verse.verse,
      language,
      nextTranslationId,
      verse.endVerse
    );
  };

  const handleToggleFavorite = (target: BibleVerse) => {
    const key = getVerseKey(target);
    setFavorites((prev) => {
      const exists = prev.some((item) => getVerseKey(item) === key);
      const next = exists
        ? prev.filter((item) => getVerseKey(item) !== key)
        : [
            {
              bookId: target.bookId,
              chapter: target.chapter,
              verse: target.verse,
              endVerse: target.endVerse,
              language: target.language,
              translationId: target.translationId,
              translationName: target.translationName,
              text: target.text,
              savedAt: Date.now(),
            },
            ...prev,
          ];
      saveFavorites(next);
      return next;
    });
  };

  const handleRemoveFavorite = (item: SavedVerseItem) => {
    const key = getVerseKey(item);
    setFavorites((prev) => {
      const next = prev.filter((f) => getVerseKey(f) !== key);
      saveFavorites(next);
      return next;
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    saveHistory([]);
  };

  const handleUpdateAnnotation = (input: UpsertAnnotationInput) => {
    setAnnotations((prev) => {
      const next = upsertAnnotation(prev, input);
      saveAnnotations(next);
      return next;
    });
  };

  const handleRemoveAnnotation = (key: string) => {
    setAnnotations((prev) => {
      const next = removeAnnotation(prev, key);
      saveAnnotations(next);
      return next;
    });
  };

  const handleReplaceAnnotations = (nextMap: AnnotationsMap) => {
    setAnnotations(nextMap);
    saveAnnotations(nextMap);
  };

  const handleSelectAnnotation = (item: VerseAnnotation) => {
    const versionForCurrentLang = resolveBibleVersion(language, item.translationId)?.id;
    void executeFetch(
      item.bookId,
      item.chapter,
      item.verse,
      language,
      versionForCurrentLang,
      item.endVerse
    );
  };

  const handleSelectTopicPassage = (passage: TopicPassage) => {
    const defaultVersionId =
      verse?.translationId && resolveBibleVersion(language, verse.translationId)
        ? verse.translationId
        : getDefaultBibleVersion(language).id;
    void executeFetch(
      passage.bookId,
      passage.chapter,
      passage.verse,
      language,
      defaultVersionId,
      passage.endVerse
    );
  };

  const handleOpenReference = (ref: {
    bookId: string;
    chapter: number;
    verse: number;
    endVerse?: number;
  }) => {
    const targetVersionId =
      verse?.translationId && resolveBibleVersion(language, verse.translationId)
        ? verse.translationId
        : getDefaultBibleVersion(language).id;
    void executeFetch(
      ref.bookId,
      ref.chapter,
      ref.verse,
      language,
      targetVersionId,
      ref.endVerse
    );
  };

  const handleOpenPlanDay = (plan: ReadingPlan, dayNumber?: number) => {
    const { nextState, targetDay } = activatePlanAtDay(
      readingPlansState,
      plan,
      dayNumber
    );
    setReadingPlansState(nextState);
    saveReadingPlanState(nextState);
    setPreferredTab((prev) => ({ tab: 'chapter', nonce: (prev?.nonce ?? 0) + 1 }));

    const targetVersionId =
      verse?.translationId && resolveBibleVersion(language, verse.translationId)
        ? verse.translationId
        : getDefaultBibleVersion(language).id;

    void executeFetch(
      targetDay.bookId,
      targetDay.chapter,
      targetDay.verse ?? 1,
      language,
      targetVersionId
    );
  };

  const handleTogglePlanDay = (plan: ReadingPlan, dayNumber: number) => {
    setReadingPlansState((prev) => {
      const next = togglePlanDayCompleted(prev, plan, dayNumber);
      saveReadingPlanState(next);
      return next;
    });
  };

  const handleResetPlan = (planId: string) => {
    setReadingPlansState((prev) => {
      const next = resetPlanProgress(prev, planId);
      saveReadingPlanState(next);
      return next;
    });
  };

  const handleSelectSaved = (item: SavedVerseItem) => {
    const versionForCurrentLang = resolveBibleVersion(language, item.translationId)?.id;
    void executeFetch(
      item.bookId,
      item.chapter,
      item.verse,
      language,
      versionForCurrentLang,
      item.endVerse
    );
  };

  const handleSelectDailyVerse = (daily: BibleVerse) => {
    setError(null);
    lastQueryRef.current = {
      bookId: daily.bookId,
      chapter: daily.chapter,
      verse: daily.verse,
      endVerse: daily.endVerse,
      translationId: daily.translationId,
    };
    setVerse(daily);
    recordHistory(daily);
    syncUrlParams(daily);
  };

  const handleResetHome = () => {
    abortControllerRef.current?.abort();
    lastQueryRef.current = null;
    setVerse(null);
    setError(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('book');
    url.searchParams.delete('chapter');
    url.searchParams.delete('verse');
    url.searchParams.delete('endVerse');
    url.searchParams.delete('version');
    window.history.replaceState({}, '', url.toString());
  };

  const t = translations[language];
  const isCurrentFavorite = verse
    ? favorites.some((item) => getVerseKey(item) === getVerseKey(verse))
    : false;
  const totalSavedCount = favorites.length + Object.keys(annotations).length;

  const activePlanContext = React.useMemo(() => {
    if (!verse || !readingPlansState.activePlanId) return null;
    const plan = READING_PLANS_BY_ID[readingPlansState.activePlanId];
    if (!plan) return null;
    const matchedDay = plan.days.find(
      (entry) => entry.bookId === verse.bookId && entry.chapter === verse.chapter
    );
    if (!matchedDay) return null;

    const info = getPlanBookmarkInfo(readingPlansState, plan);
    const isCompleted = info.completedDays.includes(matchedDay.day);
    const nextDayEntry =
      plan.days.find((entry) => entry.day === matchedDay.day + 1) ?? null;

    return {
      plan,
      dayEntry: matchedDay,
      isCompleted,
      nextDayEntry,
      completedCount: info.completedCount,
      totalDays: info.totalDays,
    };
  }, [readingPlansState, verse]);

  return (
    <div className="min-h-screen codex-desk text-[#291e14] dark:text-[#efe3cf] transition-colors duration-300">
      <TopBar
        language={language}
        onLanguageChange={handleLanguageChange}
        activeVerse={verse}
        isLoading={isLoading}
        savedCount={totalSavedCount}
        onSearch={handleSearch}
        onResetHome={handleResetHome}
        onOpenLibrary={() => setShowLibrary(true)}
      />

      <main className={verse ? 'py-3 sm:py-4 px-3 sm:px-6' : 'py-8 sm:py-12 px-4 sm:px-6'}>
        {verse ? (
          /* EL LIBRO SAGRADO ABIERTO EN DOS PÁGINAS */
          <div className="max-w-7xl mx-auto space-y-5">
            {error && (
              <div className="flex justify-center">
                <ErrorMessage message={error} />
              </div>
            )}

            <ScriptureStudio
              verse={verse}
              language={language}
              isFavorite={isCurrentFavorite}
              isVerseLoading={isLoading}
              annotations={annotations}
              preferredTab={preferredTab}
              activePlanContext={activePlanContext}
              onToggleFavorite={handleToggleFavorite}
              onNavigateVerse={handleNavigateVerse}
              onOpenReference={handleOpenReference}
              onChangeVersion={handleChangeVersion}
              onUpdateAnnotation={handleUpdateAnnotation}
              onTogglePlanDay={handleTogglePlanDay}
              onOpenPlanDay={handleOpenPlanDay}
            />
          </div>
        ) : (
          /* PORTADA DEL CÓDICE Y PÁGINA PRELIMINAR */
          <div className="max-w-3xl mx-auto space-y-7">
            <div className="text-center space-y-3 py-2">
              <div className="flex items-center justify-center gap-3 text-[#b88835] dark:text-[#d4a853]">
                <span className="h-px w-12 bg-current opacity-60" />
                <span className="text-sm select-none" aria-hidden="true">✦</span>
                <span className="h-px w-12 bg-current opacity-60" />
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-[0.16em] uppercase text-[#2d1f14] dark:text-[#f2e4c9]">
                {t.title}
              </h1>
              <p className="font-scripture italic text-lg sm:text-xl text-[#664e32] dark:text-[#bda686] max-w-xl mx-auto">
                {t.subtitle}
              </p>
            </div>

            {!isLoading && (
              <DailyVerseCard
                language={language}
                onSelectVerse={handleSelectDailyVerse}
              />
            )}

            <SearchForm
              onSearch={handleSearch}
              isLoading={isLoading}
              language={language}
              activeVerse={verse}
            />

            <ReadingPlansPanel
              language={language}
              planState={readingPlansState}
              isLoading={isLoading}
              onOpenPlanDay={handleOpenPlanDay}
              onToggleDay={handleTogglePlanDay}
              onResetPlan={handleResetPlan}
            />

            <TopicExplorerPanel
              language={language}
              isLoading={isLoading}
              onSelectPassage={handleSelectTopicPassage}
            />

            {error && (
              <div className="flex justify-center">
                <ErrorMessage message={error} />
              </div>
            )}

            <SavedVersesPanel
              language={language}
              favorites={favorites}
              history={history}
              annotations={annotations}
              onSelect={handleSelectSaved}
              onSelectAnnotation={handleSelectAnnotation}
              onRemoveFavorite={handleRemoveFavorite}
              onRemoveAnnotation={handleRemoveAnnotation}
              onClearHistory={handleClearHistory}
            />
          </div>
        )}
      </main>

      <LibraryDrawer
        open={showLibrary}
        language={language}
        favorites={favorites}
        history={history}
        annotations={annotations}
        onClose={() => setShowLibrary(false)}
        onSelect={handleSelectSaved}
        onSelectAnnotation={handleSelectAnnotation}
        onRemoveFavorite={handleRemoveFavorite}
        onRemoveAnnotation={handleRemoveAnnotation}
        onImportAnnotations={handleReplaceAnnotations}
        onClearHistory={handleClearHistory}
      />
    </div>
  );
}

export default App;
