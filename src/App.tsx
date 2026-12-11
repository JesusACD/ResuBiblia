import React from 'react';
import { Book } from 'lucide-react';
import { SearchForm } from './components/SearchForm';
import { VerseCard } from './components/VerseCard';
import { ErrorMessage } from './components/ErrorMessage';
import { LanguageSelector } from './components/LanguageSelector';
import { ThemeToggle } from './components/ThemeToggle';
import { ApiError, fetchVerse } from './services/bibleApi';
import { BibleLanguage, BibleVerse, SearchFormData } from './types/bible';
import { getDefaultBibleVersion } from './data/bibleVersions';
import { translations } from './data/translations';

const LANGUAGE_STORAGE_KEY = 'resubiblia-language';
const SUPPORTED_LANGUAGES: BibleLanguage[] = ['es', 'en', 'pt', 'ar', 'zh'];

function getInitialLanguage(): BibleLanguage {
  const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  if (saved && SUPPORTED_LANGUAGES.includes(saved as BibleLanguage)) {
    return saved as BibleLanguage;
  }
  return 'es';
}

function App() {
  const [verse, setVerse] = React.useState<BibleVerse | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [language, setLanguage] = React.useState<BibleLanguage>(getInitialLanguage);
  const lastQueryRef = React.useRef<{
    bookId: string;
    chapter: number;
    verse: number;
    translationId: string;
  } | null>(null);
  const abortControllerRef = React.useRef<AbortController | null>(null);

  React.useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  }, [language]);

  const executeFetch = React.useCallback(
    async (
      bookId: string,
      chapter: number,
      verseNumber: number,
      targetLanguage: BibleLanguage,
      translationId?: string
    ) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const resolvedTranslationId =
        translationId || getDefaultBibleVersion(targetLanguage).id;

      try {
        setIsLoading(true);
        setError(null);
        lastQueryRef.current = {
          bookId,
          chapter,
          verse: verseNumber,
          translationId: resolvedTranslationId,
        };
        const result = await fetchVerse(
          bookId,
          chapter,
          verseNumber,
          targetLanguage,
          resolvedTranslationId,
          controller.signal
        );
        if (!controller.signal.aborted) {
          setVerse(result);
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
    []
  );

  React.useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleSearch = (data: SearchFormData) => {
    void executeFetch(
      data.bookId,
      data.chapter,
      data.verse,
      data.language,
      data.translationId
    );
  };

  const handleLanguageChange = (nextLanguage: BibleLanguage) => {
    setLanguage(nextLanguage);
    if (lastQueryRef.current) {
      const { bookId, chapter, verse: verseNumber } = lastQueryRef.current;
      void executeFetch(
        bookId,
        chapter,
        verseNumber,
        nextLanguage,
        getDefaultBibleVersion(nextLanguage).id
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

  const t = translations[language];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      {/* Header controls */}
      <header className="fixed top-4 end-4 z-50 flex items-center gap-3">
        <ThemeToggle language={language} />
        <LanguageSelector value={language} onChange={handleLanguageChange} />
      </header>

      <main className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <Book
              className="mx-auto h-12 w-12 text-indigo-600 dark:text-indigo-400"
              aria-hidden="true"
            />
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
              {t.title}
            </h1>
            <p className="mt-3 text-lg text-gray-500 dark:text-gray-400">
              {t.subtitle}
            </p>
          </div>

          <div className="flex flex-col items-center space-y-8">
            <SearchForm
              onSearch={handleSearch}
              isLoading={isLoading}
              language={language}
              activeVerse={verse}
            />

            {error && <ErrorMessage message={error} />}

            {verse && (
              <VerseCard
                verse={verse}
                language={language}
                onNavigateVerse={handleNavigateVerse}
                isVerseLoading={isLoading}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
