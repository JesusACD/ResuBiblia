import React from 'react';
import { Search } from 'lucide-react';
import { bibleBookList, bibleBooksById } from '../data/books';
import { getBookName } from '../data/bookTranslations';
import { bibleVersionsByLanguage, getDefaultBibleVersion } from '../data/bibleVersions';
import { translations } from '../data/translations';
import { BibleLanguage, SearchFormData } from '../types/bible';

interface SearchFormProps {
  onSearch: (data: SearchFormData) => void;
  isLoading: boolean;
  language: BibleLanguage;
  activeVerse?: {
    bookId: string;
    chapter: number;
    verse: number;
    translationId: string;
  } | null;
}

export function SearchForm({
  onSearch,
  isLoading,
  language,
  activeVerse,
}: SearchFormProps) {
  const [bookId, setBookId] = React.useState<string>(bibleBookList[0].id);
  const [translationId, setTranslationId] = React.useState<string>(
    () => getDefaultBibleVersion(language).id
  );
  const [chapterInput, setChapterInput] = React.useState<string>('1');
  const [verseInput, setVerseInput] = React.useState<string>('1');
  const [validationError, setValidationError] = React.useState<string | null>(null);

  const versions = bibleVersionsByLanguage[language];
  const selectedBook = bibleBooksById[bookId] ?? bibleBookList[0];
  const t = translations[language];

  React.useEffect(() => {
    setTranslationId((current) =>
      versions.some((v) => v.id === current) ? current : versions[0].id
    );
  }, [versions]);

  React.useEffect(() => {
    if (!activeVerse) return;
    setBookId(activeVerse.bookId);
    setChapterInput(String(activeVerse.chapter));
    setVerseInput(String(activeVerse.verse));
    if (versions.some((v) => v.id === activeVerse.translationId)) {
      setTranslationId(activeVerse.translationId);
    }
  }, [activeVerse, versions]);

  const handleBookChange = (nextBookId: string) => {
    setBookId(nextBookId);
    setValidationError(null);
    const nextBook = bibleBooksById[nextBookId];
    const parsedChapter = Number.parseInt(chapterInput, 10);
    if (nextBook && Number.isInteger(parsedChapter) && parsedChapter > nextBook.chapters) {
      setChapterInput(String(nextBook.chapters));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chapter = Number.parseInt(chapterInput, 10);
    const verse = Number.parseInt(verseInput, 10);

    if (
      !Number.isInteger(chapter) ||
      chapter < 1 ||
      chapter > selectedBook.chapters ||
      !Number.isInteger(verse) ||
      verse < 1
    ) {
      setValidationError(t.invalidReference);
      return;
    }

    setValidationError(null);
    onSearch({
      bookId,
      chapter,
      verse,
      language,
      translationId,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-lg space-y-4">
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="book"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              {t.book}
            </label>
            <select
              id="book"
              value={bookId}
              onChange={(e) => handleBookChange(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 bg-white dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600 sm:text-sm"
            >
              {bibleBookList.map((book) => (
                <option key={book.id} value={book.id}>
                  {getBookName(book.id, language)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="version"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              {t.version}
            </label>
            <select
              id="version"
              value={translationId}
              onChange={(e) => setTranslationId(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 bg-white dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600 sm:text-sm"
            >
              {versions.map((version) => (
                <option key={version.id} value={version.id}>
                  {version.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="chapter"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              {t.chapter} (1–{selectedBook.chapters})
            </label>
            <input
              type="number"
              id="chapter"
              min={1}
              max={selectedBook.chapters}
              required
              value={chapterInput}
              onChange={(e) => {
                setChapterInput(e.target.value);
                setValidationError(null);
              }}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 bg-white dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600 sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="verse"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              {t.verse}
            </label>
            <input
              type="number"
              id="verse"
              min={1}
              required
              value={verseInput}
              onChange={(e) => {
                setVerseInput(e.target.value);
                setValidationError(null);
              }}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 bg-white dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600 sm:text-sm"
            />
          </div>
        </div>
      </div>

      {validationError && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {validationError}
        </p>
      )}

      <div className="pt-2">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-900 transition-colors duration-200 disabled:opacity-50"
        >
          {isLoading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
          ) : (
            <>
              <Search className="w-5 h-5" aria-hidden="true" />
              <span>{t.search}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
