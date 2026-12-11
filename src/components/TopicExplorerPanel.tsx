import React from 'react';
import {
  Anchor,
  ArrowRight,
  Clock,
  Compass,
  Feather,
  Flame,
  HandHeart,
  Heart,
  Leaf,
  Search,
  Shield,
  Sparkles,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { BibleLanguage } from '../types/bible';
import { getBookName } from '../data/bookTranslations';
import { translations } from '../data/translations';
import {
  LIFE_TOPICS,
  LifeTopicIcon,
  searchLifeTopics,
  TopicPassage,
} from '../data/lifeTopics';
import { formatVerseRefRange } from '../utils/storage';
import { cleanSpokenCommandPrefix } from '../utils/spokenReference';
import { getVoiceErrorMessage, useVoiceSearch } from '../hooks/useVoiceSearch';
import { VoiceSearchButton } from './VoiceSearchButton';

interface TopicExplorerPanelProps {
  language: BibleLanguage;
  isLoading: boolean;
  onSelectPassage: (passage: TopicPassage) => void;
  initialQuery?: string;
  embedded?: boolean;
}

function TopicIcon({ icon, className }: { icon: LifeTopicIcon; className?: string }) {
  switch (icon) {
    case 'feather':
      return <Feather className={className} aria-hidden="true" />;
    case 'shield':
      return <Shield className={className} aria-hidden="true" />;
    case 'heart':
      return <Heart className={className} aria-hidden="true" />;
    case 'sun':
      return <Sun className={className} aria-hidden="true" />;
    case 'flame':
      return <Flame className={className} aria-hidden="true" />;
    case 'compass':
      return <Compass className={className} aria-hidden="true" />;
    case 'anchor':
      return <Anchor className={className} aria-hidden="true" />;
    case 'users':
      return <Users className={className} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'leaf':
      return <Leaf className={className} aria-hidden="true" />;
    case 'clock':
      return <Clock className={className} aria-hidden="true" />;
    case 'hand-heart':
      return <HandHeart className={className} aria-hidden="true" />;
  }
}

export function TopicExplorerPanel({
  language,
  isLoading,
  onSelectPassage,
  initialQuery = '',
  embedded = false,
}: TopicExplorerPanelProps) {
  const [query, setQuery] = React.useState(initialQuery);
  const [selectedTopicId, setSelectedTopicId] = React.useState<string>(LIFE_TOPICS[0].id);

  const t = translations[language];
  const matchingTopics = React.useMemo(
    () => searchLifeTopics(query, language),
    [query, language]
  );

  const voice = useVoiceSearch({
    language,
    onInterim: (transcript) => setQuery(cleanSpokenCommandPrefix(transcript)),
    onFinal: (transcript) => setQuery(cleanSpokenCommandPrefix(transcript)),
  });

  React.useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
    }
  }, [initialQuery]);

  // Keep active topic synchronized with search results
  const activeTopic = React.useMemo(() => {
    if (matchingTopics.length === 0) return null;
    const stillVisible = matchingTopics.find((item) => item.id === selectedTopicId);
    return stillVisible ?? matchingTopics[0];
  }, [matchingTopics, selectedTopicId]);

  return (
    <section
      className={
        embedded
          ? 'space-y-4'
          : 'w-full bg-[#fbf5e8] dark:bg-[#1e1711] rounded-xl shadow-lg shadow-[#2a1d15]/15 dark:shadow-black/50 border border-[#c7a978]/70 dark:border-[#d4a853]/30 p-5 sm:p-7 space-y-5 transition-colors duration-200'
      }
    >
      {/* Encabezado */}
      <div className="space-y-1">
        <h2 className="font-display text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-[#8b2626] dark:text-[#d4a853]">
          ✦ {t.topicsTitle}
        </h2>
        <p className="font-scripture italic text-sm sm:text-base text-[#664e32] dark:text-[#b59c78]">
          {t.topicsSubtitle}
        </p>
      </div>

      {/* Buscador instantáneo por tema o emoción */}
      <div className="space-y-1.5">
        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute start-3.5 h-4 w-4 text-[#8c6734] dark:text-[#b5966a]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (voice.error) voice.clearError();
            }}
            aria-label={t.topicsTitle}
            placeholder={
              voice.isTranscribing
                ? t.voiceTranscribing
                : voice.isListening
                  ? t.voiceListening
                  : t.topicsSearchPlaceholder
            }
            className={`block w-full h-10 rounded-md border-[#c7a978]/70 dark:border-[#d4a853]/30 bg-[#fffdf7] dark:bg-[#15100c] text-[#2a1f16] dark:text-[#f2e6d0] placeholder:text-[#967e5c] dark:placeholder:text-[#7f6a4f] ps-10 ${
              voice.isSupported ? 'pe-[4.5rem]' : 'pe-9'
            } font-scripture text-sm sm:text-base shadow-inner focus:border-[#b88835] focus:ring-[#b88835] ${
              voice.isListening ? 'ring-1 ring-[#8b2626] dark:ring-[#d4a853]' : ''
            }`}
          />
          <div className="absolute end-1.5 inline-flex items-center gap-0.5">
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t.close}
                className="p-1 rounded text-[#8c6734] hover:text-[#8b2626] dark:text-[#b5966a] dark:hover:text-[#e7c985] transition-colors"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            <VoiceSearchButton
              language={language}
              isSupported={voice.isSupported}
              isListening={voice.isListening}
              isTranscribing={voice.isTranscribing}
              disabled={isLoading}
              onClick={voice.toggleListening}
              size="sm"
            />
          </div>
        </div>
        {voice.isListening && (
          <div className="flex items-center gap-2 text-xs text-[#6d5230] dark:text-[#c7a978]">
            <div className="h-1.5 w-20 rounded-full bg-[#d4bf99]/60 dark:bg-[#2a2017] overflow-hidden shrink-0">
              <div
                className="h-full bg-[#8b2626] dark:bg-[#d4a853] transition-[width] duration-75"
                style={{ width: `${Math.max(6, Math.round(voice.audioLevel * 100))}%` }}
              />
            </div>
            <span className="truncate font-scripture italic">
              {voice.deviceLabel ? `${t.voiceListening} (${voice.deviceLabel})` : t.voiceListening}
            </span>
          </div>
        )}
        {voice.error && (
          <p role="alert" className="text-xs text-[#8b2626] dark:text-[#e07a6d]">
            {getVoiceErrorMessage(voice.error, language, voice.deviceLabel)}
          </p>
        )}
      </div>

      {/* Chips de temas */}
      {matchingTopics.length === 0 ? (
        <p className="font-scripture italic text-base text-[#7a6040] dark:text-[#9c8465] py-6 text-center">
          {t.topicsEmpty}
        </p>
      ) : (
        <>
          <div
            role="tablist"
            aria-label={t.topicsTitle}
            className="flex flex-wrap gap-1.5 sm:gap-2"
          >
            {matchingTopics.map((topic) => {
              const isSelected = activeTopic?.id === topic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedTopicId(topic.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-scripture text-xs sm:text-sm border transition-colors ${
                    isSelected
                      ? 'bg-[#8b2626] border-[#8b2626] text-[#fbf5e8] dark:bg-[#b88835] dark:border-[#b88835] dark:text-[#19110a] font-semibold shadow-sm'
                      : 'bg-[#f4ebd8]/80 dark:bg-[#16110d] border-[#d3be97] dark:border-[#d4a853]/25 text-[#3c2a1a] dark:text-[#dfd0b8] hover:border-[#8b2626]/60 dark:hover:border-[#d4a853]/65 hover:text-[#8b2626] dark:hover:text-[#e7c985]'
                  }`}
                >
                  <TopicIcon icon={topic.icon} className="w-3.5 h-3.5 shrink-0" />
                  <span>{topic.title[language]}</span>
                </button>
              );
            })}
          </div>

          {/* Pasajes curados del tema activo */}
          {activeTopic && (
            <div className="pt-2 border-t border-[#d4bf99]/65 dark:border-[#d4a853]/15 space-y-3">
              <div className="flex items-center gap-2 text-[#5c4529] dark:text-[#cbb898]">
                <TopicIcon
                  icon={activeTopic.icon}
                  className="w-4 h-4 text-[#8b2626] dark:text-[#d4a853] shrink-0"
                />
                <p className="font-scripture italic text-sm sm:text-base">
                  {activeTopic.subtitle[language]}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeTopic.passages.map((passage) => {
                  const refLabel = `${getBookName(passage.bookId, language)} ${passage.chapter}:${formatVerseRefRange(passage.verse, passage.endVerse)}`;
                  return (
                    <button
                      key={`${activeTopic.id}-${passage.bookId}-${passage.chapter}-${passage.verse}`}
                      type="button"
                      disabled={isLoading}
                      onClick={() => onSelectPassage(passage)}
                      className="group text-start p-3.5 rounded-lg bg-[#f4ebd8]/75 dark:bg-[#16110d] border border-[#d6c29f]/75 dark:border-[#d4a853]/20 hover:border-[#8b2626]/65 dark:hover:border-[#d4a853]/70 transition-all disabled:opacity-50 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-xs font-semibold uppercase tracking-[0.1em] text-[#8b2626] dark:text-[#e7c985]">
                          {refLabel}
                        </span>
                        <ArrowRight
                          className="w-3.5 h-3.5 text-[#8c6734] dark:text-[#b5966a] group-hover:translate-x-0.5 rtl:rotate-180 transition-transform shrink-0"
                          aria-hidden="true"
                        />
                      </div>
                      <p className="font-scripture text-sm text-[#3c2a1a] dark:text-[#d6c5aa] leading-snug">
                        {passage.why[language]}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
