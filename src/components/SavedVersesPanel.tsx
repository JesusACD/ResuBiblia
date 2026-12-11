import React from 'react';
import { Bookmark, Clock, Trash2 } from 'lucide-react';
import { BibleLanguage } from '../types/bible';
import { getBookName } from '../data/bookTranslations';
import { translations } from '../data/translations';
import { formatVerseRefRange, getVerseKey, SavedVerseItem } from '../utils/storage';

interface SavedVersesPanelProps {
  language: BibleLanguage;
  favorites: SavedVerseItem[];
  history: SavedVerseItem[];
  onSelect: (item: SavedVerseItem) => void;
  onRemoveFavorite: (item: SavedVerseItem) => void;
  onClearHistory: () => void;
}

export function SavedVersesPanel({
  language,
  favorites,
  history,
  onSelect,
  onRemoveFavorite,
  onClearHistory,
}: SavedVersesPanelProps) {
  const [activeTab, setActiveTab] = React.useState<'recent' | 'favorites'>(
    favorites.length > 0 ? 'favorites' : 'recent'
  );
  const t = translations[language];

  if (favorites.length === 0 && history.length === 0) {
    return null;
  }

  const items = activeTab === 'favorites' ? favorites : history;

  return (
    <section className="w-full max-w-3xl mx-auto bg-white dark:bg-slate-800/90 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-700/80 p-5 sm:p-6 transition-colors">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div
          role="tablist"
          className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-900/70"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'recent'}
            onClick={() => setActiveTab('recent')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'recent'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.recentTab}</span>
            <span className="text-[11px] opacity-70">({history.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'favorites'}
            onClick={() => setActiveTab('favorites')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'favorites'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.favoritesTab}</span>
            <span className="text-[11px] opacity-70">({favorites.length})</span>
          </button>
        </div>

        {activeTab === 'recent' && history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.clearHistory}</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
          {activeTab === 'favorites' ? t.emptyFavorites : t.emptyRecent}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {items.map((item) => {
            const refLabel = `${getBookName(item.bookId, language)} ${item.chapter}:${formatVerseRefRange(item.verse, item.endVerse)}`;
            return (
              <div
                key={`${activeTab}-${getVerseKey(item)}-${item.translationId}`}
                className="group flex items-start justify-between gap-2 p-3 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-700/70 hover:border-indigo-300 dark:hover:border-indigo-600 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  className="text-start flex-1 min-w-0"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {refLabel}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {item.translationName}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {item.text}
                  </p>
                </button>

                {activeTab === 'favorites' && (
                  <button
                    type="button"
                    onClick={() => onRemoveFavorite(item)}
                    aria-label={`${t.clearHistory} ${refLabel}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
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
