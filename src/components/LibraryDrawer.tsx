import React from 'react';
import { Bookmark, Clock, Download, PenLine, Trash2, Upload, X } from 'lucide-react';
import { BibleLanguage } from '../types/bible';
import { getBookName } from '../data/bookTranslations';
import { translations } from '../data/translations';
import { formatVerseRefRange, getVerseKey, SavedVerseItem } from '../utils/storage';
import {
  AnnotationsMap,
  exportAnnotationsJson,
  getAnnotationKey,
  HIGHLIGHT_COLORS,
  HIGHLIGHT_INK_STYLES,
  HighlightColor,
  importAnnotationsJson,
  listAnnotations,
  VerseAnnotation,
} from '../utils/annotations';

interface LibraryDrawerProps {
  open: boolean;
  language: BibleLanguage;
  favorites: SavedVerseItem[];
  history: SavedVerseItem[];
  annotations: AnnotationsMap;
  onClose: () => void;
  onSelect: (item: SavedVerseItem) => void;
  onSelectAnnotation: (item: VerseAnnotation) => void;
  onRemoveFavorite: (item: SavedVerseItem) => void;
  onRemoveAnnotation: (key: string) => void;
  onImportAnnotations: (nextMap: AnnotationsMap) => void;
  onClearHistory: () => void;
}

type LibraryTab = 'favorites' | 'notes' | 'recent';

export function LibraryDrawer({
  open,
  language,
  favorites,
  history,
  annotations,
  onClose,
  onSelect,
  onSelectAnnotation,
  onRemoveFavorite,
  onRemoveAnnotation,
  onImportAnnotations,
  onClearHistory,
}: LibraryDrawerProps) {
  const allAnnotations = React.useMemo(() => listAnnotations(annotations), [annotations]);
  const [activeTab, setActiveTab] = React.useState<LibraryTab>(() =>
    allAnnotations.length > 0 ? 'notes' : favorites.length > 0 ? 'favorites' : 'recent'
  );
  const [colorFilter, setColorFilter] = React.useState<HighlightColor | 'all'>('all');
  const [importFeedback, setImportFeedback] = React.useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const t = translations[language];

  React.useEffect(() => {
    if (!open) {
      setImportFeedback(null);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const filteredAnnotations =
    colorFilter === 'all'
      ? allAnnotations
      : allAnnotations.filter((item) => item.color === colorFilter);

  const colorLabels: Record<HighlightColor, string> = {
    gold: t.highlightGold,
    crimson: t.highlightCrimson,
    olive: t.highlightOlive,
    sapphire: t.highlightSapphire,
  };

  const handleExport = () => {
    const json = exportAnnotationsJson(annotations);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const link = document.createElement('a');
    link.href = url;
    link.download = `resubiblia-notas-${dateStamp}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const { merged } = importAnnotationsJson(annotations, text);
      onImportAnnotations(merged);
      setImportFeedback({ type: 'success', message: t.importSuccess });
    } catch {
      setImportFeedback({ type: 'error', message: t.importError });
    }
  };

  const savedItems = activeTab === 'favorites' ? favorites : history;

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
          <div role="tablist" className="inline-flex gap-3.5">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'favorites'}
              onClick={() => setActiveTab('favorites')}
              className={`inline-flex items-center gap-1 pb-1 font-display text-[11px] font-semibold uppercase tracking-[0.1em] border-b-2 transition-colors ${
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
              aria-selected={activeTab === 'notes'}
              onClick={() => setActiveTab('notes')}
              className={`inline-flex items-center gap-1 pb-1 font-display text-[11px] font-semibold uppercase tracking-[0.1em] border-b-2 transition-colors ${
                activeTab === 'notes'
                  ? 'border-[#8b2626] dark:border-[#d4a853] text-[#8b2626] dark:text-[#e7c985]'
                  : 'border-transparent text-[#7a6040] dark:text-[#9c8465]'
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
              className={`inline-flex items-center gap-1 pb-1 font-display text-[11px] font-semibold uppercase tracking-[0.1em] border-b-2 transition-colors ${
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

        {/* Sub-barra de filtros por tinta en pestaña Notas */}
        {activeTab === 'notes' && (
          <div className="px-5 py-2.5 border-b border-[#d6c29f]/50 dark:border-[#d4a853]/15 flex flex-wrap items-center justify-between gap-2 bg-[#f4ebd8]/50 dark:bg-[#16110c]/70">
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setColorFilter('all')}
                aria-pressed={colorFilter === 'all'}
                className={`px-2 py-0.5 rounded text-[11px] font-display uppercase tracking-wider border transition-colors ${
                  colorFilter === 'all'
                    ? 'bg-[#8b2626] border-[#8b2626] text-[#fbf5e8] dark:bg-[#b88835] dark:border-[#b88835] dark:text-[#19110a] font-semibold'
                    : 'border-[#d4bf99] dark:border-[#d4a853]/25 text-[#6d5230] dark:text-[#b59c78]'
                }`}
              >
                {t.filterAllNotes}
              </button>
              {HIGHLIGHT_COLORS.map((color) => {
                const active = colorFilter === color;
                const style = HIGHLIGHT_INK_STYLES[color];
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setColorFilter(active ? 'all' : color)}
                    aria-pressed={active}
                    aria-label={colorLabels[color]}
                    title={colorLabels[color]}
                    className={`w-4 h-4 rounded-full transition-transform ${style.dot} ${
                      active
                        ? `ring-2 ring-offset-2 ring-offset-[#f4ebd8] dark:ring-offset-[#16110c] ${style.ring} scale-110`
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  />
                );
              })}
            </div>

            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleExport}
                disabled={allAnnotations.length === 0}
                className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] border border-[#d4bf99] dark:border-[#d4a853]/25 bg-[#fffdf7]/80 dark:bg-[#1c1510] text-[#6d5230] dark:text-[#c7a978] hover:border-[#8b2626]/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Download className="w-3 h-3" aria-hidden="true" />
                <span>{t.exportNotes}</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] border border-[#d4bf99] dark:border-[#d4a853]/25 bg-[#fffdf7]/80 dark:bg-[#1c1510] text-[#6d5230] dark:text-[#c7a978] hover:border-[#8b2626]/60 transition-colors"
              >
                <Upload className="w-3 h-3" aria-hidden="true" />
                <span>{t.importNotes}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>
        )}

        {/* List */}
        <div className="flex-1 overflow-y-auto codex-scroll p-4 space-y-2.5">
          {importFeedback && activeTab === 'notes' && (
            <p
              role="status"
              className={`text-xs px-3 py-2 rounded border ${
                importFeedback.type === 'success'
                  ? 'bg-[#8fae78]/15 border-[#5d7d47]/40 text-[#3c542c] dark:text-[#b5d69e]'
                  : 'bg-[#d67b72]/15 border-[#8b2626]/40 text-[#8b2626] dark:text-[#e6a69e]'
              }`}
            >
              {importFeedback.message}
            </p>
          )}

          {activeTab === 'notes' ? (
            filteredAnnotations.length === 0 ? (
              <p className="font-scripture italic text-base text-[#7a6040] dark:text-[#9c8465] py-10 text-center">
                {t.emptyNotes}
              </p>
            ) : (
              filteredAnnotations.map((item) => {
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
                    className={`group flex items-start justify-between gap-2 p-3.5 rounded-lg bg-[#f4ebd8]/80 dark:bg-[#15100c] border border-[#d6c29f]/70 dark:border-[#d4a853]/20 hover:border-[#8b2626]/60 dark:hover:border-[#d4a853]/65 transition-colors ${
                      inkStyle ? `border-s-4 ${inkStyle.border}` : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectAnnotation(item);
                        onClose();
                      }}
                      className="text-start flex-1 min-w-0 space-y-1.5"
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
                        <p className="font-scripture text-sm sm:text-base text-[#291e14] dark:text-[#efe3cf] leading-snug whitespace-pre-wrap line-clamp-3">
                          {item.note}
                        </p>
                      )}

                      {item.snippet && (
                        <p className="font-scripture text-xs italic text-[#7a6040] dark:text-[#9c8465] line-clamp-2">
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
              })
            )
          ) : savedItems.length === 0 ? (
            <p className="font-scripture italic text-base text-[#7a6040] dark:text-[#9c8465] py-10 text-center">
              {activeTab === 'favorites' ? t.emptyFavorites : t.emptyRecent}
            </p>
          ) : (
            savedItems.map((item) => {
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
