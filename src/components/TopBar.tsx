import React from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Compass,
  Download,
  Search,
  SlidersHorizontal,
  WifiOff,
  X,
} from 'lucide-react';
import { BibleLanguage, BibleVerse, SearchFormData } from '../types/bible';
import { translations } from '../data/translations';
import {
  cleanSpokenCommandPrefix,
  parseSpokenBibleReference,
} from '../utils/spokenReference';
import { getDefaultBibleVersion } from '../data/bibleVersions';
import { searchLifeTopics, TopicPassage } from '../data/lifeTopics';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { getVoiceErrorMessage, useVoiceSearch } from '../hooks/useVoiceSearch';
import { VoiceSearchButton } from './VoiceSearchButton';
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
  const pwa = usePwaInstall();
  const t = translations[language];

  React.useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowPickerPopover(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const executeInlineLookup = React.useCallback(
    (rawText: string) => {
      const parsed = parseSpokenBibleReference(rawText);
      if (!parsed) {
        const cleanedTopic = cleanSpokenCommandPrefix(rawText);
        const topicMatches = searchLifeTopics(cleanedTopic || rawText, language);
        if (rawText.trim() && topicMatches.length > 0) {
          setQuickError(false);
          setTopicInitialQuery((cleanedTopic || rawText).trim());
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
    },
    [activeVerse?.translationId, language, onSearch]
  );

  const voice = useVoiceSearch({
    language,
    onInterim: (transcript) => {
      setQuickQuery(transcript);
      if (quickError) setQuickError(false);
    },
    onFinal: (transcript) => {
      setQuickQuery(transcript);
      executeInlineLookup(transcript);
    },
  });

  const handleInlineSearch = (e: React.FormEvent) => {
    e.preventDefault();
    voice.clearError();
    executeInlineLookup(quickQuery);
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

  const renderQuickSearchRow = (mobile = false) => (
    <div
      className={
        mobile
          ? 'flex md:hidden items-center gap-2 pb-2.5'
          : 'hidden md:flex flex-1 min-w-0 max-w-lg items-center gap-2'
      }
    >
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
            if (voice.error) voice.clearError();
          }}
          aria-label={t.quickSearchLabel}
          placeholder={
            voice.isTranscribing
              ? t.voiceTranscribing
              : voice.isListening
                ? t.voiceListening
                : t.quickSearchPlaceholder
          }
          className={`block w-full min-w-0 h-9 rounded-md bg-[#fbf5e8]/90 dark:bg-[#221912]/90 text-[#2a1f16] dark:text-[#efe3cf] placeholder:text-[#8d7453] dark:placeholder:text-[#846e55] ps-9 ${
            voice.isSupported ? 'pe-[4.25rem]' : 'pe-9'
          } text-xs sm:text-sm font-scripture transition-colors ${
            quickError || voice.error
              ? 'border-[#a6362e] focus:border-[#8b2626] focus:ring-[#a6362e]'
              : voice.isListening
                ? 'border-[#8b2626] dark:border-[#d4a853] ring-1 ring-[#8b2626]/40 dark:ring-[#d4a853]/40'
                : 'border-[#c7a978]/60 dark:border-[#d4a853]/25 focus:border-[#b88835] focus:ring-[#b88835]'
          }`}
        />
        <div className="absolute end-1 top-1/2 -translate-y-1/2 inline-flex items-center gap-0.5">
          <VoiceSearchButton
            language={language}
            isSupported={voice.isSupported}
            isListening={voice.isListening}
            isTranscribing={voice.isTranscribing}
            disabled={isLoading}
            onClick={voice.toggleListening}
            size="sm"
          />
          <button
            type="submit"
            disabled={isLoading || !quickQuery.trim()}
            aria-label={t.search}
            className="inline-flex items-center justify-center h-7 w-7 rounded text-[#fbf5e8] bg-[#8b2626] hover:bg-[#6e1c1c] dark:bg-[#b88835] dark:text-[#1a120b] dark:hover:bg-[#d4a853] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
          </button>
        </div>
        {voice.isListening && (
          <div className="absolute top-full mt-1 start-0 end-0 sm:end-auto z-50 flex items-center gap-2 px-2.5 py-1.5 rounded text-[11px] bg-[#fbf5e8] dark:bg-[#1e1711] border border-[#c7a978]/70 dark:border-[#d4a853]/35 text-[#5c4529] dark:text-[#d9c7a8] shadow-md max-w-[calc(100vw-2rem)] sm:max-w-sm">
            <div className="h-1.5 w-14 rounded-full bg-[#d4bf99]/60 dark:bg-[#2a2017] overflow-hidden shrink-0">
              <div
                className="h-full bg-[#8b2626] dark:bg-[#d4a853] transition-[width] duration-75"
                style={{ width: `${Math.max(6, Math.round(voice.audioLevel * 100))}%` }}
              />
            </div>
            <span className="truncate font-scripture italic">
              {voice.deviceLabel ?? t.voiceListening}
            </span>
          </div>
        )}
        {voice.error && (
          <p
            role="alert"
            className="absolute top-full mt-1 start-0 end-0 sm:end-auto z-50 px-2.5 py-1.5 rounded text-[11px] bg-[#fbf1ec] dark:bg-[#2a1714] border border-[#a6362e]/40 text-[#8b2626] dark:text-[#ebb3a7] shadow-md max-w-[calc(100vw-2rem)] sm:max-w-md"
          >
            {getVoiceErrorMessage(voice.error, language, voice.deviceLabel)}
          </p>
        )}
      </form>

      <button
        type="button"
        onClick={() => setShowPickerPopover((prev) => !prev)}
        aria-expanded={showPickerPopover}
        aria-label={t.changePassage}
        className={`shrink-0 inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-md text-xs font-medium border transition-colors ${
          showPickerPopover
            ? 'bg-[#8b2626] border-[#8b2626] text-[#fbf5e8] dark:bg-[#b88835] dark:border-[#b88835] dark:text-[#19110a]'
            : 'bg-[#fbf5e8]/90 dark:bg-[#231912]/90 border-[#c7a978]/50 dark:border-[#d4a853]/30 text-[#3c2a1a] dark:text-[#efe3cf] hover:border-[#b88835]'
        }`}
      >
        <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="hidden md:inline">{t.changePassage}</span>
      </button>
    </div>
  );

  return (
    <>
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#ebe0cc]/85 dark:bg-[#17110c]/90 border-b border-[#c7a978]/45 dark:border-[#d4a853]/20">
        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          <div className="h-14 flex items-center justify-between gap-2 sm:gap-3 min-w-0">
            {/* Sello / Título del códice */}
            <button
              type="button"
              onClick={() => {
                setShowPickerPopover(false);
                onResetHome();
              }}
              className="flex items-center gap-2 text-start shrink-0 group focus:outline-none focus-visible:ring-1 focus-visible:ring-[#b88835] rounded-md px-0.5 py-0.5"
            >
              <div className="h-8 w-8 rounded-md bg-gradient-to-br from-[#6e1c1c] to-[#3f1111] border border-[#d4a853]/60 flex items-center justify-center text-[#e7c985] shadow-sm">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="font-display text-sm sm:text-lg font-semibold tracking-[0.12em] sm:tracking-[0.14em] uppercase text-[#2d1f14] dark:text-[#ead7b7] group-hover:text-[#8b2626] dark:group-hover:text-[#e7c985] transition-colors hidden sm:inline">
                {t.title}
              </span>
            </button>

            {/* Índice rápido inline en escritorio (md+) */}
            {activeVerse && renderQuickSearchRow(false)}

            {/* Controles de escritorio (Instalar PWA, Biblioteca, Vela/Día, Idioma) */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {pwa.canInstall && (
                <button
                  type="button"
                  onClick={() => void pwa.promptInstall()}
                  title={t.installAppTitle}
                  aria-label={t.installAppTitle}
                  className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-md text-xs font-display font-semibold uppercase tracking-[0.08em] text-[#fbf5e8] bg-gradient-to-b from-[#8b2626] to-[#6b1b1b] hover:from-[#9c2d2d] hover:to-[#7a2020] dark:from-[#c49642] dark:to-[#9b7128] dark:text-[#19110a] dark:hover:from-[#d4a853] dark:hover:to-[#ad8030] border border-[#d4a853]/40 shadow-sm transition-all"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{t.installApp}</span>
                </button>
              )}
              {activeVerse && (
                <button
                  type="button"
                  onClick={onOpenLibrary}
                  aria-label={t.library}
                  className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-md text-xs font-medium border border-[#c7a978]/50 dark:border-[#d4a853]/30 bg-[#fbf5e8]/90 dark:bg-[#231912]/90 text-[#3c2a1a] dark:text-[#efe3cf] hover:border-[#b88835] transition-colors"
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

          {/* Fila 2 compacta en móvil (< md) para búsqueda rápida sin comprimir los controles */}
          {activeVerse && renderQuickSearchRow(true)}
        </div>
        {!pwa.isOnline && (
          <div
            role="status"
            className="border-t border-[#c7a978]/50 dark:border-[#d4a853]/20 bg-[#f4e5c8]/95 dark:bg-[#231910]/95 px-4 py-1.5"
          >
            <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-xs text-[#6e3f14] dark:text-[#e7c985] font-scripture">
              <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.offlineBanner}</span>
            </div>
          </div>
        )}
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
