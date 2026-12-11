import React from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Compass,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { BibleLanguage, BibleVerse, SearchFormData } from '../types/bible';
import { translations } from '../data/translations';
import { parseBibleReference } from '../utils/parseReference';
import { getDefaultBibleVersion } from '../data/bibleVersions';
import { searchLifeTopics, TopicPassage } from '../data/lifeTopics';
import { ThemeToggle } from './ThemeToggle';
import { LanguageSelector } from './LanguageSelector';
import { SearchForm } from './SearchForm';
import { TopicExplorerPanel } from './TopicExplorerPanel';

interface TopBarProps {
  language: BibleLanguage;
  onLanguageChange: (language: BibleLanguage) => void;
  activeVerse: BibleVerse | null;
  isLoading: boolean;
  savedCount: number;
  onSearch: (data: SearchFormData) => void;
  onResetHome: () => void;
  onOpenLibrary: () => void;
}

export function TopBar({
  language,
  onLanguageChange,
  activeVerse,
  isLoading,
  savedCount,
  onSearch,
  onResetHome,
  onOpenLibrary,
}: TopBarProps) {
  const [quickQuery, setQuickQuery] = React.useState('');
  const [quickError, setQuickError] = React.useState(false);
  const [showPickerPopover, setShowPickerPopover] = React.useState(false);
  const [pickerTab, setPickerTab] = React.useState<'reference' | 'topic'>('reference');
  const [topicInitialQuery, setTopicInitialQuery] = React.useState('');
  const t = translations[language];

  React.useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowPickerPopover(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleInlineSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseBibleReference(quickQuery);
    if (!parsed) {
      // If user typed a topic/emotion (e.g. "ansiedad", "perdón"), open Topic Guide directly
      const topicMatches = searchLifeTopics(quickQuery, language);
      if (quickQuery.trim() && topicMatches.length > 0) {
        setQuickError(false);
        setTopicInitialQuery(quickQuery.trim());
        setPickerTab('topic');
        setShowPickerPopover(true);
        setQuickQuery('');
        return;
      }
      setQuickError(true);
      return;
    }

    setQuickError(false);
    setQuickQuery('');
    onSearch({
      bookId: parsed.bookId,
      chapter: parsed.chapter,
      verse: parsed.verse,
      endVerse: parsed.endVerse,
      language,
      translationId: activeVerse?.translationId ?? getDefaultBibleVersion(language).id,
    });
  };

  const handlePopoverSearch = (data: SearchFormData) => {
    setShowPickerPopover(false);
    onSearch(data);
  };

  const handleTopicPassageSelect = (passage: TopicPassage) => {
    setShowPickerPopover(false);
    onSearch({
      bookId: passage.bookId,
      chapter: passage.chapter,
      verse: passage.verse,
      endVerse: passage.endVerse,
      language,
      translationId: activeVerse?.translationId ?? getDefaultBibleVersion(language).id,
    });
  };

  return (
    <>
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[#ebe0cc]/85 dark:bg-[#17110c]/90 border-b border-[#c7a978]/45 dark:border-[#d4a853]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          {/* Sello / Título del códice */}
          <button
            type="button"
            onClick={() => {
              setShowPickerPopover(false);
              onResetHome();
            }}
            className="flex items-center gap-2.5 text-start shrink-0 group focus:outline-none focus-visible:ring-1 focus-visible:ring-[#b88835] rounded-md px-1 py-0.5"
          >
            <div className="h-8 w-8 rounded-md bg-gradient-to-br from-[#6e1c1c] to-[#3f1111] border border-[#d4a853]/60 flex items-center justify-center text-[#e7c985] shadow-sm">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="font-display text-base sm:text-lg font-semibold tracking-[0.14em] uppercase text-[#2d1f14] dark:text-[#ead7b7] group-hover:text-[#8b2626] dark:group-hover:text-[#e7c985] transition-colors hidden sm:inline">
              {t.title}
            </span>
          </button>

          {/* Índice rápido inline cuando el libro está abierto */}
          {activeVerse && (
            <div className="flex-1 max-w-lg flex items-center gap-2">
              <form onSubmit={handleInlineSearch} className="relative flex-1 min-w-0">
                <Search
                  className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8c6734] dark:text-[#b5966a]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={quickQuery}
                  onChange={(e) => {
                    setQuickQuery(e.target.value);
                    if (quickError) setQuickError(false);
                  }}
                  aria-label={t.quickSearchLabel}
                  placeholder={t.quickSearchPlaceholder}
                  className={`block w-full h-9 rounded-md bg-[#fbf5e8]/90 dark:bg-[#221912]/90 text-[#2a1f16] dark:text-[#efe3cf] placeholder:text-[#8d7453] dark:placeholder:text-[#846e55] ps-9 pe-9 text-xs sm:text-sm font-scripture transition-colors ${
                    quickError
                      ? 'border-[#a6362e] focus:border-[#8b2626] focus:ring-[#a6362e]'
                      : 'border-[#c7a978]/60 dark:border-[#d4a853]/25 focus:border-[#b88835] focus:ring-[#b88835]'
                  }`}
                />
                <button
                  type="submit"
                  disabled={isLoading || !quickQuery.trim()}
                  aria-label={t.search}
                  className="absolute end-1 top-1/2 -translate-y-1/2 inline-flex items-center justify-center h-7 w-7 rounded text-[#fbf5e8] bg-[#8b2626] hover:bg-[#6e1c1c] dark:bg-[#b88835] dark:text-[#1a120b] dark:hover:bg-[#d4a853] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                </button>
              </form>

              <button
                type="button"
                onClick={() => setShowPickerPopover((prev) => !prev)}
                aria-expanded={showPickerPopover}
                className={`shrink-0 inline-flex items-center gap-1.5 h-9 px-3 rounded-md text-xs font-medium border transition-colors ${
                  showPickerPopover
                    ? 'bg-[#8b2626] border-[#8b2626] text-[#fbf5e8] dark:bg-[#b88835] dark:border-[#b88835] dark:text-[#19110a]'
                    : 'bg-[#fbf5e8]/90 dark:bg-[#231912]/90 border-[#c7a978]/50 dark:border-[#d4a853]/30 text-[#3c2a1a] dark:text-[#efe3cf] hover:border-[#b88835]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden md:inline">{t.changePassage}</span>
              </button>
            </div>
          )}

          {/* Controles de escritorio (Biblioteca, Vela/Día, Idioma) */}
          <div className="flex items-center gap-2 shrink-0">
            {activeVerse && (
              <button
                type="button"
                onClick={onOpenLibrary}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md text-xs font-medium border border-[#c7a978]/50 dark:border-[#d4a853]/30 bg-[#fbf5e8]/90 dark:bg-[#231912]/90 text-[#3c2a1a] dark:text-[#efe3cf] hover:border-[#b88835] transition-colors"
              >
                <Bookmark className="w-3.5 h-3.5 text-[#8b2626] dark:text-[#d4a853]" aria-hidden="true" />
                <span className="hidden md:inline">{t.library}</span>
                {savedCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold tabular-nums bg-[#8b2626]/15 dark:bg-[#d4a853]/20 text-[#8b2626] dark:text-[#e7c985]">
                    {savedCount}
                  </span>
                )}
              </button>
            )}
            <ThemeToggle language={language} />
            <LanguageSelector value={language} onChange={onLanguageChange} />
          </div>
        </div>
      </header>

      {/* Selector de pasaje estilo índice desplegable (Por cita | Por tema) */}
      {activeVerse && showPickerPopover && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.changePassage}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowPickerPopover(false);
          }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#0f0a06]/70 backdrop-blur-sm pt-16 px-4 pb-6 overflow-y-auto"
        >
          <div className="w-full max-w-3xl bg-[#fbf5e8] dark:bg-[#1e1711] rounded-xl shadow-2xl border border-[#c7a978]/75 dark:border-[#d4a853]/35 overflow-hidden">
            {/* Barra superior de pestañas Por cita / Por tema */}
            <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3 border-b border-[#d6c29f]/70 dark:border-[#d4a853]/20 bg-[#f4ebd8]/60 dark:bg-[#16110c]">
              <div role="tablist" className="inline-flex gap-4">
                <button
                  type="button"
                  role="tab"
                  aria-selected={pickerTab === 'reference'}
                  onClick={() => setPickerTab('reference')}
                  className={`inline-flex items-center gap-1.5 pb-1 font-display text-xs font-semibold uppercase tracking-[0.12em] border-b-2 transition-colors ${
                    pickerTab === 'reference'
                      ? 'border-[#8b2626] dark:border-[#d4a853] text-[#8b2626] dark:text-[#e7c985]'
                      : 'border-transparent text-[#7a6040] dark:text-[#9c8465] hover:text-[#2a1f16] dark:hover:text-[#efe3cf]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.topicsTabReference}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={pickerTab === 'topic'}
                  onClick={() => setPickerTab('topic')}
                  className={`inline-flex items-center gap-1.5 pb-1 font-display text-xs font-semibold uppercase tracking-[0.12em] border-b-2 transition-colors ${
                    pickerTab === 'topic'
                      ? 'border-[#8b2626] dark:border-[#d4a853] text-[#8b2626] dark:text-[#e7c985]'
                      : 'border-transparent text-[#7a6040] dark:text-[#9c8465] hover:text-[#2a1f16] dark:hover:text-[#efe3cf]'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.topicsTabTopic}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowPickerPopover(false)}
                aria-label={t.close}
                className="p-1.5 rounded-md text-[#7c613e] dark:text-[#b5966a] hover:text-[#2a1f16] dark:hover:text-[#efe3cf] hover:bg-[#e8d8ba]/50 dark:hover:bg-[#2d2118] transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {pickerTab === 'reference' ? (
              <SearchForm
                onSearch={handlePopoverSearch}
                isLoading={isLoading}
                language={language}
                activeVerse={activeVerse}
                embedded
              />
            ) : (
              <div className="p-5 sm:p-7">
                <TopicExplorerPanel
                  language={language}
                  isLoading={isLoading}
                  onSelectPassage={handleTopicPassageSelect}
                  initialQuery={topicInitialQuery}
                  embedded
                />
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
