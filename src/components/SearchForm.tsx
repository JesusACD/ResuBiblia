import React from 'react';
import { ArrowRight, BookOpen, ChevronDown, Search } from 'lucide-react';
import { bibleBookList, bibleBooksById } from '../data/books';
import { getBookName } from '../data/bookTranslations';
import { bibleVersionsByLanguage, getDefaultBibleVersion } from '../data/bibleVersions';
import { featuredVerses } from '../data/featuredVerses';
import { LifeTopic, searchLifeTopics, TopicPassage } from '../data/lifeTopics';
import { translations } from '../data/translations';
import { BibleLanguage, SearchFormData } from '../types/bible';
import { parseBibleReference } from '../utils/parseReference';
import { formatVerseRefRange } from '../utils/storage';

const MAX_VERSE_RANGE = 20;

interface SearchFormProps {
  onSearch: (data: SearchFormData) => void;
  isLoading: boolean;
  language: BibleLanguage;
  activeVerse?: {
    bookId: string;
    chapter: number;
    verse: number;
    endVerse?: number;
    translationId: string;
  } | null;
  embedded?: boolean;
}

export function SearchForm({
  onSearch,
  isLoading,
  language,
  activeVerse,
  embedded = false,
}: SearchFormProps) {
  const [quickQuery, setQuickQuery] = React.useState('');
  const [quickError, setQuickError] = React.useState<string | null>(null);
  const [matchedTopics, setMatchedTopics] = React.useState<LifeTopic[]>([]);
  const [bookId, setBookId] = React.useState<string>(bibleBookList[0].id);
  const [translationId, setTranslationId] = React.useState<string>(
    () => getDefaultBibleVersion(language).id
  );
  const [chapterInput, setChapterInput] = React.useState<string>('1');
  const [verseInput, setVerseInput] = React.useState<string>('1');
  const [endVerseInput, setEndVerseInput] = React.useState<string>('');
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
    setEndVerseInput(activeVerse.endVerse ? String(activeVerse.endVerse) : '');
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

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseBibleReference(quickQuery);
    if (!parsed) {
      const topicHits = searchLifeTopics(quickQuery, language);
      if (quickQuery.trim() && topicHits.length > 0) {
        setQuickError(null);
        setMatchedTopics(topicHits.slice(0, 2));
        return;
      }
      setMatchedTopics([]);
      setQuickError(t.quickSearchError);
      return;
    }

    setMatchedTopics([]);
    setQuickError(null);
    setValidationError(null);
    setBookId(parsed.bookId);
    setChapterInput(String(parsed.chapter));
    setVerseInput(String(parsed.verse));
    setEndVerseInput(parsed.endVerse ? String(parsed.endVerse) : '');
    onSearch({
      bookId: parsed.bookId,
      chapter: parsed.chapter,
      verse: parsed.verse,
      endVerse: parsed.endVerse,
      language,
      translationId,
    });
  };

  const handleSelectTopicSuggestion = (passage: TopicPassage) => {
    setMatchedTopics([]);
    setQuickError(null);
    setValidationError(null);
    setQuickQuery('');
    setBookId(passage.bookId);
    setChapterInput(String(passage.chapter));
    setVerseInput(String(passage.verse));
    setEndVerseInput(passage.endVerse ? String(passage.endVerse) : '');
    onSearch({
      bookId: passage.bookId,
      chapter: passage.chapter,
      verse: passage.verse,
      endVerse: passage.endVerse,
      language,
      translationId,
    });
  };

  const handleGuidedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chapter = Number.parseInt(chapterInput, 10);
    const verse = Number.parseInt(verseInput, 10);
    const trimmedEnd = endVerseInput.trim();
    const parsedEnd = trimmedEnd ? Number.parseInt(trimmedEnd, 10) : undefined;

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

    if (parsedEnd !== undefined) {
      if (
        !Number.isInteger(parsedEnd) ||
        parsedEnd < verse ||
        parsedEnd - verse + 1 > MAX_VERSE_RANGE
      ) {
        setValidationError(t.invalidReference);
        return;
      }
    }

    setValidationError(null);
    setQuickError(null);
    onSearch({
      bookId,
      chapter,
      verse,
      endVerse: parsedEnd && parsedEnd > verse ? parsedEnd : undefined,
      language,
      translationId,
    });
  };

  const handleFeaturedClick = (refBookId: string, refChapter: number, refVerse: number) => {
    setQuickError(null);
    setValidationError(null);
    setQuickQuery('');
    setBookId(refBookId);
    setChapterInput(String(refChapter));
    setVerseInput(String(refVerse));
    setEndVerseInput('');
    onSearch({
      bookId: refBookId,
      chapter: refChapter,
      verse: refVerse,
      language,
      translationId,
    });
  };

  return (
    <div
      className={
        embedded
          ? 'w-full p-5 sm:p-7 space-y-6'
          : 'w-full bg-[#fbf5e8] dark:bg-[#1e1711] rounded-xl shadow-lg shadow-[#2a1d15]/15 dark:shadow-black/50 border border-[#c7a978]/70 dark:border-[#d4a853]/30 p-5 sm:p-7 space-y-6 transition-colors duration-200'
      }
    >
      {/* Búsqueda rápida por cita */}
      <form onSubmit={handleQuickSearch} className="space-y-2">
        <label
          htmlFor="quick-search"
          className="block font-display text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7c5d32] dark:text-[#d4a853]"
        >
          {t.quickSearchLabel}
        </label>
        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute start-3.5 h-4 w-4 text-[#8c6734] dark:text-[#b5966a]"
            aria-hidden="true"
          />
          <input
            id="quick-search"
            type="text"
            value={quickQuery}
            onChange={(e) => {
              setQuickQuery(e.target.value);
              if (quickError) setQuickError(null);
              if (matchedTopics.length > 0) setMatchedTopics([]);
            }}
            placeholder={t.quickSearchPlaceholder}
            className="block w-full h-11 rounded-md border-[#c7a978]/70 dark:border-[#d4a853]/30 bg-[#fffdf7] dark:bg-[#15100c] text-[#2a1f16] dark:text-[#f2e6d0] placeholder:text-[#967e5c] dark:placeholder:text-[#7f6a4f] ps-10 pe-12 font-scripture text-base shadow-inner focus:border-[#b88835] focus:ring-[#b88835]"
          />
          <button
            type="submit"
            disabled={isLoading || !quickQuery.trim()}
            aria-label={t.search}
            className="absolute end-1.5 inline-flex items-center justify-center h-8 w-8 rounded text-[#fbf5e8] bg-[#8b2626] hover:bg-[#6e1c1c] dark:bg-[#b88835] dark:text-[#19110a] dark:hover:bg-[#d4a853] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
          >
            <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          </button>
        </div>
        {quickError && (
          <p role="alert" className="text-xs text-[#8b2626] dark:text-[#e07a6d]">
            {quickError}
          </p>
        )}
        {matchedTopics.length > 0 && (
          <div className="rounded-md border border-[#c7a978]/80 dark:border-[#d4a853]/30 bg-[#f4ebd8]/85 dark:bg-[#16110c] p-3 space-y-2.5">
            <p className="font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8b2626] dark:text-[#d4a853]">
              ✦ {t.topicsInlineHeader}
            </p>
            {matchedTopics.map((topic) => (
              <div key={topic.id} className="space-y-1.5">
                <p className="font-scripture text-sm font-semibold text-[#3c2a1a] dark:text-[#e7d6ba]">
                  {topic.title[language]}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {topic.passages.map((passage) => {
                    const label = `${getBookName(passage.bookId, language)} ${passage.chapter}:${formatVerseRefRange(passage.verse, passage.endVerse)}`;
                    return (
                      <button
                        key={`${topic.id}-${passage.bookId}-${passage.chapter}-${passage.verse}`}
                        type="button"
                        disabled={isLoading}
                        onClick={() => handleSelectTopicSuggestion(passage)}
                        title={passage.why[language]}
                        className="px-2.5 py-1 rounded text-xs font-scripture border border-[#d3be97] dark:border-[#d4a853]/30 bg-[#fffdf7] dark:bg-[#1e1711] text-[#3c2a1a] dark:text-[#efe3cf] hover:border-[#8b2626] dark:hover:border-[#d4a853] hover:text-[#8b2626] dark:hover:text-[#e7c985] transition-colors"
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </form>

      {/* Ornamento divisor clásico */}
      <div className="flex items-center gap-3 text-[#b88835]/70 dark:text-[#d4a853]/40">
        <div className="h-px flex-1 bg-current" />
        <span className="text-xs select-none" aria-hidden="true">✦</span>
        <div className="h-px flex-1 bg-current" />
      </div>

      {/* Índice guiado de Libro / Versión / Capítulo / Versículo */}
      <form onSubmit={handleGuidedSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="book"
              className="block font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6d5230] dark:text-[#c7a978] mb-1.5"
            >
              {t.book}
            </label>
            <div className="relative">
              <select
                id="book"
                value={bookId}
                onChange={(e) => handleBookChange(e.target.value)}
                className="appearance-none bg-none w-full h-11 rounded-md border-[#c7a978]/70 dark:border-[#d4a853]/30 bg-[#fffdf7] dark:bg-[#15100c] text-[#2a1f16] dark:text-[#f2e6d0] focus:border-[#b88835] focus:ring-[#b88835] font-scripture text-base ps-3.5 pe-9"
              >
                {bibleBookList.map((book) => (
                  <option key={book.id} value={book.id}>
                    {getBookName(book.id, language)}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8c6734] dark:text-[#c7a978]"
                aria-hidden="true"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="version"
              className="block font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6d5230] dark:text-[#c7a978] mb-1.5"
            >
              {t.version}
            </label>
            <div className="relative">
              <select
                id="version"
                value={translationId}
                onChange={(e) => setTranslationId(e.target.value)}
                className="appearance-none bg-none w-full h-11 rounded-md border-[#c7a978]/70 dark:border-[#d4a853]/30 bg-[#fffdf7] dark:bg-[#15100c] text-[#2a1f16] dark:text-[#f2e6d0] focus:border-[#b88835] focus:ring-[#b88835] font-scripture text-base ps-3.5 pe-9"
              >
                {versions.map((version) => (
                  <option key={version.id} value={version.id}>
                    {version.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8c6734] dark:text-[#c7a978]"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-12 gap-3 sm:gap-4 items-end">
          <div className="sm:col-span-3">
            <div className="flex items-center justify-between gap-1 mb-1.5">
              <label
                htmlFor="chapter"
                className="font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6d5230] dark:text-[#c7a978] whitespace-nowrap"
              >
                {t.chapter}
              </label>
              <span className="text-[11px] tabular-nums text-[#8e7452] dark:text-[#8c7455] whitespace-nowrap">
                1–{selectedBook.chapters}
              </span>
            </div>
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
              className="block w-full h-11 rounded-md border-[#c7a978]/70 dark:border-[#d4a853]/30 bg-[#fffdf7] dark:bg-[#15100c] text-[#2a1f16] dark:text-[#f2e6d0] focus:border-[#b88835] focus:ring-[#b88835] font-scripture text-base"
            />
          </div>

          <div className="sm:col-span-3">
            <label
              htmlFor="verse"
              className="block font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6d5230] dark:text-[#c7a978] mb-1.5 whitespace-nowrap"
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
              className="block w-full h-11 rounded-md border-[#c7a978]/70 dark:border-[#d4a853]/30 bg-[#fffdf7] dark:bg-[#15100c] text-[#2a1f16] dark:text-[#f2e6d0] focus:border-[#b88835] focus:ring-[#b88835] font-scripture text-base"
            />
          </div>

          <div className="sm:col-span-3">
            <div className="flex items-center justify-between gap-1 mb-1.5">
              <label
                htmlFor="end-verse"
                className="font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6d5230] dark:text-[#c7a978] whitespace-nowrap"
              >
                {t.endVerse}
              </label>
              <span className="text-[11px] text-[#8e7452] dark:text-[#8c7455] whitespace-nowrap">
                {t.optionalShort}
              </span>
            </div>
            <input
              type="number"
              id="end-verse"
              min={1}
              placeholder="—"
              value={endVerseInput}
              onChange={(e) => {
                setEndVerseInput(e.target.value);
                setValidationError(null);
              }}
              className="block w-full h-11 rounded-md border-[#c7a978]/70 dark:border-[#d4a853]/30 bg-[#fffdf7] dark:bg-[#15100c] text-[#2a1f16] dark:text-[#f2e6d0] placeholder:text-[#967e5c] focus:border-[#b88835] focus:ring-[#b88835] font-scripture text-base"
            />
          </div>

          <div className="col-span-3 sm:col-span-3">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 flex items-center justify-center gap-2 px-4 rounded-md font-display text-xs font-semibold uppercase tracking-[0.14em] text-[#fbf5e8] bg-gradient-to-b from-[#8b2626] to-[#6b1b1b] hover:from-[#9c2d2d] hover:to-[#7a2020] dark:from-[#c49642] dark:to-[#9b7128] dark:text-[#19110a] dark:hover:from-[#d4a853] dark:hover:to-[#ad8030] border border-[#d4a853]/40 shadow-sm transition-all disabled:opacity-50"
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
              ) : (
                <>
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>{t.search}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {validationError && (
          <p role="alert" className="text-sm text-[#8b2626] dark:text-[#e07a6d]">
            {validationError}
          </p>
        )}
      </form>

      {/* Pasajes célebres estilo índice */}
      <div className="pt-1">
        <div className="font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7c5d32] dark:text-[#b5966a] mb-2.5">
          ✦ {t.popularVerses}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {featuredVerses.map((item) => {
            const label = `${getBookName(item.bookId, language)} ${item.chapter}:${item.verse}`;
            const isActive =
              activeVerse?.bookId === item.bookId &&
              activeVerse?.chapter === item.chapter &&
              activeVerse?.verse === item.verse &&
              !activeVerse?.endVerse;

            return (
              <button
                key={`${item.bookId}-${item.chapter}-${item.verse}`}
                type="button"
                disabled={isLoading}
                onClick={() => handleFeaturedClick(item.bookId, item.chapter, item.verse)}
                className={`px-3 py-2 rounded-md font-scripture text-sm font-medium border text-center truncate transition-colors ${
                  isActive
                    ? 'bg-[#8b2626] text-[#fbf5e8] border-[#8b2626] dark:bg-[#b88835] dark:text-[#19110a] dark:border-[#b88835]'
                    : 'bg-[#f4ebd8]/80 dark:bg-[#16110d] text-[#3c2a1a] dark:text-[#dfd0b8] border-[#d3be97] dark:border-[#d4a853]/25 hover:border-[#8b2626]/60 dark:hover:border-[#d4a853]/70 hover:text-[#8b2626] dark:hover:text-[#e7c985]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
