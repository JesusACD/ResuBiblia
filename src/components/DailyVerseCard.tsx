import React from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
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
    <section className="w-full codex-binding rounded-xl p-2 sm:p-2.5">
      <div className="rounded-lg bg-[#fbf5e8] dark:bg-[#1e1711] border border-[#c7a978]/70 dark:border-[#d4a853]/30 p-5 sm:p-7 relative overflow-hidden">
        {/* Marco interior doble de filete dorado */}
        <div className="pointer-events-none absolute inset-2.5 rounded border border-[#c7a978]/35 dark:border-[#d4a853]/15" />

        <div className="relative space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#d6c29f]/70 dark:border-[#d4a853]/20">
            <div className="flex items-center gap-2.5">
              <span className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-[#8b2626] dark:text-[#d4a853]">
                ✦ {t.dailyVerseTitle}
              </span>
              {formattedDate && (
                <span className="text-xs italic font-scripture capitalize text-[#7a6040] dark:text-[#b59c78]">
                  — {formattedDate}
                </span>
              )}
            </div>

            <span className="font-display text-xs font-semibold tracking-wider uppercase text-[#6e4c1e] dark:text-[#e7c985]">
              {refLabel}
            </span>
          </div>

          {loading ? (
            <div className="animate-pulse space-y-2.5 py-3" aria-label={t.loadingDailyVerse}>
              <div className="h-5 rounded bg-[#e5d5b7] dark:bg-[#2c2219] w-5/6" />
              <div className="h-5 rounded bg-[#e5d5b7] dark:bg-[#2c2219] w-2/3" />
            </div>
          ) : dailyVerse ? (
            <div className="space-y-5">
              <p className="font-scripture text-xl sm:text-2xl leading-relaxed text-[#291e14] dark:text-[#f2e6d0] italic">
                “{dailyVerse.text}”
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="font-scripture text-sm text-[#7a6040] dark:text-[#b59c78]">
                  {dailyVerse.translationName}
                </span>

                <button
                  type="button"
                  onClick={() => onSelectVerse(dailyVerse)}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-md font-display text-xs font-semibold uppercase tracking-[0.12em] text-[#fbf5e8] bg-gradient-to-b from-[#8b2626] to-[#6b1b1b] hover:from-[#9c2d2d] hover:to-[#7a2020] dark:from-[#c49642] dark:to-[#9b7128] dark:text-[#19110a] dark:hover:from-[#d4a853] dark:hover:to-[#ad8030] border border-[#d4a853]/40 shadow-sm transition-all"
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.studyDailyVerse}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
