import React from 'react';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { getDailyVerse } from '../data/dailyVerses';
import { getBookName } from '../data/bookTranslations';
import { getDefaultBibleVersion } from '../data/bibleVersions';
import { translations } from '../data/translations';
import { fetchVerse } from '../services/bibleApi';
import { BibleLanguage, BibleVerse } from '../types/bible';
import { formatVerseRefRange } from '../utils/storage';

interface DailyVerseCardProps {
  language: BibleLanguage;
  onSelectVerse: (verse: BibleVerse) => void;
}

const localeMap: Record<BibleLanguage, string> = {
  es: 'es-ES',
  en: 'en-US',
  pt: 'pt-BR',
  ar: 'ar-SA',
  zh: 'zh-CN',
};

export function DailyVerseCard({ language, onSelectVerse }: DailyVerseCardProps) {
  const [dailyVerse, setDailyVerse] = React.useState<BibleVerse | null>(null);
  const [loading, setLoading] = React.useState(true);

  const dailyRef = React.useMemo(() => getDailyVerse(), []);
  const t = translations[language];

  const formattedDate = React.useMemo(() => {
    try {
      return new Intl.DateTimeFormat(localeMap[language], {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }).format(new Date());
    } catch {
      return '';
    }
  }, [language]);

  React.useEffect(() => {
    const controller = new AbortController();

    const loadDaily = async () => {
      try {
        setLoading(true);
        const defaultVersion = getDefaultBibleVersion(language);
        const result = await fetchVerse(
          dailyRef.bookId,
          dailyRef.chapter,
          dailyRef.verse,
          language,
          defaultVersion.id,
          dailyRef.endVerse,
          controller.signal
        );
        if (!controller.signal.aborted) {
          setDailyVerse(result);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!controller.signal.aborted) {
          setDailyVerse(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadDaily();

    return () => {
      controller.abort();
    };
  }, [dailyRef, language]);

  if (!loading && !dailyVerse) {
    return null;
  }

  const refLabel = `${getBookName(dailyRef.bookId, language)} ${dailyRef.chapter}:${formatVerseRefRange(dailyRef.verse, dailyRef.endVerse)}`;

  return (
    <section className="w-full max-w-3xl mx-auto rounded-2xl border border-indigo-200/80 dark:border-indigo-800/60 bg-gradient-to-br from-indigo-50/90 via-white to-violet-50/70 dark:from-indigo-950/40 dark:via-slate-800/90 dark:to-violet-950/30 shadow-md shadow-indigo-100/50 dark:shadow-black/25 p-5 sm:p-6 transition-colors">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="inline-flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-600 text-white shadow-sm">
            <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.dailyVerseTitle}</span>
          </span>
          {formattedDate && (
            <span className="text-xs capitalize text-slate-500 dark:text-slate-400">
              {formattedDate}
            </span>
          )}
        </div>

        <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
          {refLabel}
        </span>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-2.5 py-2" aria-label={t.loadingDailyVerse}>
          <div className="h-5 rounded bg-indigo-200/50 dark:bg-slate-700/60 w-5/6" />
          <div className="h-5 rounded bg-indigo-200/50 dark:bg-slate-700/60 w-2/3" />
        </div>
      ) : dailyVerse ? (
        <div className="space-y-4">
          <p className="font-serif text-lg sm:text-xl leading-relaxed text-slate-800 dark:text-slate-100">
            “{dailyVerse.text}”
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {dailyVerse.translationName}
            </span>

            <button
              type="button"
              onClick={() => onSelectVerse(dailyVerse)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-indigo-700 dark:text-indigo-200 bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-slate-700 border border-indigo-200 dark:border-indigo-700/70 shadow-sm transition-colors"
            >
              <span>{t.studyDailyVerse}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
