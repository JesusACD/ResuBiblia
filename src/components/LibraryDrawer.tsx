import React from 'react';
import { Bookmark, Clock, Trash2, X } from 'lucide-react';
import { BibleLanguage } from '../types/bible';
import { getBookName } from '../data/bookTranslations';
import { translations } from '../data/translations';
import { formatVerseRefRange, getVerseKey, SavedVerseItem } from '../utils/storage';

interface LibraryDrawerProps {
  open: boolean;
  language: BibleLanguage;
  favorites: SavedVerseItem[];
  history: SavedVerseItem[];
  onClose: () => void;
  onSelect: (item: SavedVerseItem) => void;
  onRemoveFavorite: (item: SavedVerseItem) => void;
  onClearHistory: () => void;
}

export function LibraryDrawer({
  open,
  language,
  favorites,
  history,
  onClose,
  onSelect,
  onRemoveFavorite,
  onClearHistory,
}: LibraryDrawerProps) {
  const [activeTab, setActiveTab] = React.useState<'favorites' | 'recent'>(
    favorites.length > 0 ? 'favorites' : 'recent'
  );
  const t = translations[language];

  React.useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const items = activeTab === 'favorites' ? favorites : history;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.library}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-[#0f0a06]/70 backdrop-blur-sm"
    >
      <div className="w-full max-w-md h-full bg-[#fbf5e8] dark:bg-[#1c1510] border-s border-[#c7a978]/65 dark:border-[#d4a853]/30 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#d6c29f]/70 dark:border-[#d4a853]/20">
          <h2 className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-[#2a1f16] dark:text-[#e7c985]">
            ✦ {t.library}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-1.5 rounded-md text-[#7a6040] dark:text-[#b5966a] hover:text-[#2a1f16] dark:hover:text-[#efe3cf] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 py-3 border-b border-[#d6c29f]/60 dark:border-[#d4a853]/15 flex items-center justify-between gap-2">
          <div role="tablist" className="inline-flex gap-4">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'favorites'}
              onClick={() => setActiveTab('favorites')}
              className={`inline-flex items-center gap-1.5 pb-1 font-display text-xs font-semibold uppercase tracking-[0.12em] border-b-2 transition-colors ${
                activeTab === 'favorites'
                  ? 'border-[#8b2626] dark:border-[#d4a853] text-[#8b2626] dark:text-[#e7c985]'
                  : 'border-transparent text-[#7a6040] dark:text-[#9c8465]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.favoritesTab}</span>
              <span className="opacity-70">({favorites.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'recent'}
              onClick={() => setActiveTab('recent')}
              className={`inline-flex items-center gap-1.5 pb-1 font-display text-xs font-semibold uppercase tracking-[0.12em] border-b-2 transition-colors ${
                activeTab === 'recent'
                  ? 'border-[#8b2626] dark:border-[#d4a853] text-[#8b2626] dark:text-[#e7c985]'
                  : 'border-transparent text-[#7a6040] dark:text-[#9c8465]'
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

        {/* List */}
        <div className="flex-1 overflow-y-auto codex-scroll p-4 space-y-2.5">
          {items.length === 0 ? (
            <p className="font-scripture italic text-base text-[#7a6040] dark:text-[#9c8465] py-10 text-center">
              {activeTab === 'favorites' ? t.emptyFavorites : t.emptyRecent}
            </p>
          ) : (
            items.map((item) => {
              const refLabel = `${getBookName(item.bookId, language)} ${item.chapter}:${formatVerseRefRange(item.verse, item.endVerse)}`;
              return (
                <div
                  key={`${activeTab}-${getVerseKey(item)}-${item.translationId}`}
                  className="group flex items-start justify-between gap-2 p-3.5 rounded-lg bg-[#f4ebd8]/80 dark:bg-[#15100c] border border-[#d6c29f]/70 dark:border-[#d4a853]/20 hover:border-[#8b2626]/60 dark:hover:border-[#d4a853]/65 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(item);
                      onClose();
                    }}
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
            })
          )}
        </div>
      </div>
    </div>
  );
}
