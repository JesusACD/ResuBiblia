import React from 'react';
import { Bookmark, Clock, PenLine, Trash2 } from 'lucide-react';
import { BibleLanguage } from '../types/bible';
import { getBookName } from '../data/bookTranslations';
import { translations } from '../data/translations';
import { formatVerseRefRange, getVerseKey, SavedVerseItem } from '../utils/storage';
import {
  AnnotationsMap,
  getAnnotationKey,
  HIGHLIGHT_INK_STYLES,
  listAnnotations,
  VerseAnnotation,
} from '../utils/annotations';

interface SavedVersesPanelProps {
  language: BibleLanguage;
  favorites: SavedVerseItem[];
  history: SavedVerseItem[];
  annotations: AnnotationsMap;
  onSelect: (item: SavedVerseItem) => void;
  onSelectAnnotation: (item: VerseAnnotation) => void;
  onRemoveFavorite: (item: SavedVerseItem) => void;
  onRemoveAnnotation: (key: string) => void;
  onClearHistory: () => void;
}

export function SavedVersesPanel({
  language,
  favorites,
  history,
  annotations,
  onSelect,
  onSelectAnnotation,
  onRemoveFavorite,
  onRemoveAnnotation,
  onClearHistory,
}: SavedVersesPanelProps) {
  const allAnnotations = React.useMemo(() => listAnnotations(annotations), [annotations]);
  const [activeTab, setActiveTab] = React.useState<'favorites' | 'notes' | 'recent'>(() =>
    allAnnotations.length > 0 ? 'notes' : favorites.length > 0 ? 'favorites' : 'recent'
  );
  const t = translations[language];

  if (favorites.length === 0 && history.length === 0 && allAnnotations.length === 0) {
    return null;
  }

  const savedItems = activeTab === 'favorites' ? favorites : history;

  return (
    <section className="w-full bg-[#fbf5e8]/95 dark:bg-[#1e1711]/95 rounded-xl border border-[#c7a978]/65 dark:border-[#d4a853]/25 p-5 sm:p-6 shadow-md transition-colors">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-[#d6c29f]/65 dark:border-[#d4a853]/15">
        <div role="tablist" className="flex flex-wrap gap-x-4 gap-y-2">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'favorites'}
            onClick={() => setActiveTab('favorites')}
            className={`inline-flex items-center gap-1.5 pb-1 font-display text-xs font-semibold uppercase tracking-[0.12em] border-b-2 transition-colors ${
              activeTab === 'favorites'
                ? 'border-[#8b2626] dark:border-[#d4a853] text-[#8b2626] dark:text-[#e7c985]'
                : 'border-transparent text-[#7a6040] dark:text-[#9c8465] hover:text-[#2a1f16] dark:hover:text-[#efe3cf]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.favoritesTab}</span>
            <span className="opacity-70">({favorites.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'notes'}
            onClick={() => setActiveTab('notes')}
            className={`inline-flex items-center gap-1.5 pb-1 font-display text-xs font-semibold uppercase tracking-[0.12em] border-b-2 transition-colors ${
              activeTab === 'notes'
                ? 'border-[#8b2626] dark:border-[#d4a853] text-[#8b2626] dark:text-[#e7c985]'
                : 'border-transparent text-[#7a6040] dark:text-[#9c8465] hover:text-[#2a1f16] dark:hover:text-[#efe3cf]'
            }`}
          >
            <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.notesTab}</span>
            <span className="opacity-70">({allAnnotations.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'recent'}
            onClick={() => setActiveTab('recent')}
            className={`inline-flex items-center gap-1.5 pb-1 font-display text-xs font-semibold uppercase tracking-[0.12em] border-b-2 transition-colors ${
              activeTab === 'recent'
                ? 'border-[#8b2626] dark:border-[#d4a853] text-[#8b2626] dark:text-[#e7c985]'
                : 'border-transparent text-[#7a6040] dark:text-[#9c8465] hover:text-[#2a1f16] dark:hover:text-[#efe3cf]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.recentTab}</span>
            <span className="opacity-70">({history.length})</span>
          </button>
        </div>

        {activeTab === 'recent' && history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#7a6040] hover:text-[#8b2626] dark:text-[#9c8465] dark:hover:text-[#e07a6d] transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.clearHistory}</span>
          </button>
        )}
      </div>

      {activeTab === 'notes' ? (
        allAnnotations.length === 0 ? (
          <p className="font-scripture italic text-base text-[#7a6040] dark:text-[#9c8465] py-4 text-center">
            {t.emptyNotes}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {allAnnotations.map((item) => {
              const key = getAnnotationKey(
                item.bookId,
                item.chapter,
                item.verse,
                item.endVerse
              );
              const refLabel = `${getBookName(item.bookId, language)} ${item.chapter}:${formatVerseRefRange(item.verse, item.endVerse)}`;
              const inkStyle = item.color ? HIGHLIGHT_INK_STYLES[item.color] : null;
              return (
                <div
                  key={key}
                  className={`group flex items-start justify-between gap-2 p-3.5 rounded-lg bg-[#f4ebd8]/75 dark:bg-[#16110d] border border-[#d6c29f]/70 dark:border-[#d4a853]/20 hover:border-[#8b2626]/55 dark:hover:border-[#d4a853]/65 transition-colors ${
                    inkStyle ? `border-s-4 ${inkStyle.border}` : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectAnnotation(item)}
                    className="text-start flex-1 min-w-0 space-y-1"
                  >
                    <div className="flex items-center gap-2">
                      {inkStyle && (
                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${inkStyle.dot}`}
                          aria-hidden="true"
                        />
                      )}
                      <span className="font-display text-xs font-semibold tracking-wider uppercase text-[#2a1f16] dark:text-[#efe3cf] group-hover:text-[#8b2626] dark:group-hover:text-[#e7c985] transition-colors">
                        {refLabel}
                      </span>
                    </div>
                    {item.note && (
                      <p className="font-scripture text-sm text-[#291e14] dark:text-[#efe3cf] line-clamp-2">
                        {item.note}
                      </p>
                    )}
                    {item.snippet && (
                      <p className="font-scripture text-xs italic text-[#7a6040] dark:text-[#9c8465] line-clamp-1">
                        “{item.snippet}”
                      </p>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveAnnotation(key)}
                    aria-label={`${t.deleteNote} ${refLabel}`}
                    className="p-1.5 rounded text-[#8d7453] hover:text-[#8b2626] dark:hover:text-[#e07a6d] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )
      ) : savedItems.length === 0 ? (
        <p className="font-scripture italic text-base text-[#7a6040] dark:text-[#9c8465] py-4 text-center">
          {activeTab === 'favorites' ? t.emptyFavorites : t.emptyRecent}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {savedItems.map((item) => {
            const refLabel = `${getBookName(item.bookId, language)} ${item.chapter}:${formatVerseRefRange(item.verse, item.endVerse)}`;
            return (
              <div
                key={`${activeTab}-${getVerseKey(item)}-${item.translationId}`}
                className="group flex items-start justify-between gap-2 p-3.5 rounded-lg bg-[#f4ebd8]/75 dark:bg-[#16110d] border border-[#d6c29f]/70 dark:border-[#d4a853]/20 hover:border-[#8b2626]/55 dark:hover:border-[#d4a853]/65 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  className="text-start flex-1 min-w-0"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-display text-xs font-semibold tracking-wider uppercase text-[#2a1f16] dark:text-[#efe3cf] group-hover:text-[#8b2626] dark:group-hover:text-[#e7c985] transition-colors">
                      {refLabel}
                    </span>
                    <span className="font-scripture text-xs text-[#7a6040] dark:text-[#9c8465] truncate">
                      {item.translationName}
                    </span>
                  </div>
                  <p className="mt-1 font-scripture text-sm italic text-[#4d3a27] dark:text-[#c7b69c] line-clamp-2">
                    “{item.text}”
                  </p>
                </button>

                {activeTab === 'favorites' && (
                  <button
                    type="button"
                    onClick={() => onRemoveFavorite(item)}
                    aria-label={`${t.clearHistory} ${refLabel}`}
                    className="p-1.5 rounded text-[#8d7453] hover:text-[#8b2626] dark:hover:text-[#e07a6d] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
