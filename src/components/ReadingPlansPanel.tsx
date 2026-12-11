import React from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Feather,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { BibleLanguage } from '../types/bible';
import { getBookName } from '../data/bookTranslations';
import { translations } from '../data/translations';
import {
  READING_PLANS,
  READING_PLANS_BY_ID,
  ReadingPlan,
  ReadingPlanIcon,
} from '../data/readingPlans';
import {
  getPlanBookmarkInfo,
  ReadingPlansState,
} from '../utils/readingPlanProgress';

interface ReadingPlansPanelProps {
  language: BibleLanguage;
  planState: ReadingPlansState;
  isLoading: boolean;
  onOpenPlanDay: (plan: ReadingPlan, dayNumber?: number) => void;
  onToggleDay: (plan: ReadingPlan, dayNumber: number) => void;
  onResetPlan: (planId: string) => void;
}

function PlanIcon({ icon, className }: { icon: ReadingPlanIcon; className?: string }) {
  switch (icon) {
    case 'feather':
      return <Feather className={className} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'compass':
      return <Compass className={className} aria-hidden="true" />;
    case 'sun':
      return <Sun className={className} aria-hidden="true" />;
  }
}

export function ReadingPlansPanel({
  language,
  planState,
  isLoading,
  onOpenPlanDay,
  onToggleDay,
  onResetPlan,
}: ReadingPlansPanelProps) {
  const [expandedPlanId, setExpandedPlanId] = React.useState<string | null>(null);
  const t = translations[language];

  const activePlan = planState.activePlanId
    ? READING_PLANS_BY_ID[planState.activePlanId] ?? null
    : null;
  const activeInfo = activePlan ? getPlanBookmarkInfo(planState, activePlan) : null;

  const formatDayHeading = (dayNum: number) =>
    language === 'zh' ? `${t.planDayLabel} ${dayNum} ${t.planDaysUnit}` : `${t.planDayLabel} ${dayNum}`;

  return (
    <section className="w-full bg-[#fbf5e8] dark:bg-[#1e1711] rounded-xl shadow-lg shadow-[#2a1d15]/15 dark:shadow-black/50 border border-[#c7a978]/70 dark:border-[#d4a853]/30 p-5 sm:p-7 space-y-5 transition-colors duration-200">
      {/* Encabezado */}
      <div className="space-y-1">
        <h2 className="font-display text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-[#8b2626] dark:text-[#d4a853]">
          ✦ {t.readingPlansTitle}
        </h2>
        <p className="font-scripture italic text-sm sm:text-base text-[#664e32] dark:text-[#b59c78]">
          {t.readingPlansSubtitle}
        </p>
      </div>

      {/* Marcapáginas activo destacado ("Tu lectura de hoy") */}
      {activePlan && activeInfo && (
        <div className="relative rounded-lg border border-[#b88835]/65 dark:border-[#d4a853]/45 bg-gradient-to-br from-[#f6e8cc] via-[#fbf4e4] to-[#efe0bf] dark:from-[#261c14] dark:via-[#1d150f] dark:to-[#16100b] p-4 sm:p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-display text-[10px] font-semibold uppercase tracking-[0.12em] bg-[#8b2626] text-[#fbf5e8] dark:bg-[#b88835] dark:text-[#19110a]">
                  <Bookmark className="w-3 h-3 fill-current" aria-hidden="true" />
                  <span>{t.planTodayLabel}</span>
                </span>
                <span className="font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6d5230] dark:text-[#d4a853]">
                  {activePlan.title[language]}
                </span>
              </div>

              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-display text-base sm:text-lg font-semibold text-[#291e14] dark:text-[#f4e8d2]">
                  {formatDayHeading(activeInfo.currentDay.day)} ·{' '}
                  {getBookName(activeInfo.currentDay.bookId, language)}{' '}
                  {activeInfo.currentDay.chapter}
                </span>
                <span className="font-display text-[11px] tabular-nums text-[#8a704d] dark:text-[#9c8465]">
                  ({activeInfo.completedCount}/{activeInfo.totalDays})
                </span>
              </div>

              <p className="font-scripture italic text-sm sm:text-base text-[#4a3723] dark:text-[#cbb898]">
                {activeInfo.currentDay.focus[language]}
              </p>

              {/* Barra dorada de progreso */}
              <div className="pt-1 max-w-sm">
                <div className="h-1.5 w-full rounded-full bg-[#d4bf99]/60 dark:bg-[#2d2219] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#8b2626] to-[#b88835] dark:from-[#b88835] dark:to-[#e7c985] transition-all duration-300"
                    style={{
                      width: `${Math.round(
                        (activeInfo.completedCount / activeInfo.totalDays) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={isLoading}
              onClick={() => onOpenPlanDay(activePlan, activeInfo.currentDay.day)}
              className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-[#fbf5e8] bg-gradient-to-b from-[#8b2626] to-[#6b1b1b] hover:from-[#9c2d2d] hover:to-[#7a2020] dark:from-[#c49642] dark:to-[#9b7128] dark:text-[#19110a] dark:hover:from-[#d4a853] dark:hover:to-[#ad8030] border border-[#d4a853]/40 shadow-sm transition-all disabled:opacity-50"
            >
              <span>{t.planOpenToday}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Catálogo de planes guiados */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {READING_PLANS.map((plan) => {
          const info = getPlanBookmarkInfo(planState, plan);
          const isCurrentActive = planState.activePlanId === plan.id;
          const isExpanded = expandedPlanId === plan.id;
          const hasStarted = info.completedCount > 0 || isCurrentActive;
          const percent = Math.round((info.completedCount / info.totalDays) * 100);

          return (
            <div
              key={plan.id}
              className={`rounded-lg border p-4 flex flex-col justify-between gap-3 transition-colors ${
                isCurrentActive
                  ? 'bg-[#f4e8ce]/85 dark:bg-[#19130d] border-[#b88835]/70 dark:border-[#d4a853]/50'
                  : 'bg-[#f4ebd8]/70 dark:bg-[#16110d] border-[#d6c29f]/75 dark:border-[#d4a853]/20'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-7 w-7 rounded-md bg-[#8b2626]/10 dark:bg-[#d4a853]/15 text-[#8b2626] dark:text-[#d4a853] flex items-center justify-center shrink-0">
                      <PlanIcon icon={plan.icon} className="w-3.5 h-3.5" />
                    </span>
                    <h3 className="font-display text-xs font-semibold uppercase tracking-[0.08em] text-[#291e14] dark:text-[#f2e6d0] leading-snug">
                      {plan.title[language]}
                    </h3>
                  </div>

                  <span
                    className={`shrink-0 px-2 py-0.5 rounded font-display text-[10px] font-semibold uppercase tracking-wider tabular-nums ${
                      info.isFinished
                        ? 'bg-[#5d7d47]/20 text-[#3c542c] dark:bg-[#6e8c58]/25 dark:text-[#b5d69e]'
                        : 'bg-[#e8d9bd]/80 dark:bg-[#251d16] text-[#6d5230] dark:text-[#c7a978]'
                    }`}
                  >
                    {info.isFinished
                      ? `${t.planCompleted} ✓`
                      : hasStarted
                        ? `${info.completedCount}/${info.totalDays}`
                        : `${info.totalDays} ${t.planDaysUnit}`}
                  </span>
                </div>

                <p className="font-scripture text-sm text-[#4a3723] dark:text-[#c7b69c] leading-snug">
                  {plan.description[language]}
                </p>

                {hasStarted && (
                  <div className="h-1 w-full rounded-full bg-[#d4bf99]/55 dark:bg-[#2a2017] overflow-hidden">
                    <div
                      className="h-full bg-[#8b2626] dark:bg-[#d4a853] transition-all duration-300"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Acciones del plan */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#d4bf99]/50 dark:border-[#d4a853]/15">
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => onOpenPlanDay(plan)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded font-display text-[10px] font-semibold uppercase tracking-[0.1em] text-[#fbf5e8] bg-[#8b2626] hover:bg-[#6e1c1c] dark:bg-[#b88835] dark:hover:bg-[#d4a853] dark:text-[#19110a] disabled:opacity-45 transition-colors"
                  >
                    <span>{hasStarted ? t.planContinue : t.planStart}</span>
                    <ArrowRight className="w-3 h-3 rtl:rotate-180" aria-hidden="true" />
                  </button>

                  {hasStarted && (
                    <button
                      type="button"
                      onClick={() => onResetPlan(plan.id)}
                      title={t.planReset}
                      aria-label={`${t.planReset} ${plan.title[language]}`}
                      className="p-1 rounded border border-[#d4bf99] dark:border-[#d4a853]/25 text-[#7a6040] dark:text-[#9c8465] hover:text-[#8b2626] dark:hover:text-[#e7c985] transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setExpandedPlanId(isExpanded ? null : plan.id)}
                  aria-expanded={isExpanded}
                  className="inline-flex items-center gap-1 text-xs font-scripture text-[#6d5230] dark:text-[#c7a978] hover:text-[#8b2626] dark:hover:text-[#e7c985] transition-colors"
                >
                  <span>{isExpanded ? t.planHideDays : t.planShowDays}</span>
                  {isExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              {/* Lista desplegable de días con check */}
              {isExpanded && (
                <div className="pt-2 border-t border-[#d4bf99]/50 dark:border-[#d4a853]/15 max-h-52 overflow-y-auto codex-scroll space-y-1 pe-1">
                  {plan.days.map((entry) => {
                    const isDone = info.completedDays.includes(entry.day);
                    const isBookmarkHere =
                      isCurrentActive && info.currentDay.day === entry.day;
                    const chapterRef = `${getBookName(entry.bookId, language)} ${entry.chapter}`;

                    return (
                      <div
                        key={entry.day}
                        className={`flex items-center gap-2 px-2 py-1.5 rounded text-xs transition-colors ${
                          isBookmarkHere
                            ? 'bg-[#8b2626]/10 dark:bg-[#d4a853]/15 ring-1 ring-[#8b2626]/30 dark:ring-[#d4a853]/35'
                            : 'hover:bg-[#efe2c6]/60 dark:hover:bg-[#221a13]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onToggleDay(plan, entry.day)}
                          aria-pressed={isDone}
                          aria-label={`${formatDayHeading(entry.day)} ${chapterRef}`}
                          className={`h-4 w-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                            isDone
                              ? 'bg-[#5d7d47] border-[#5d7d47] text-white dark:bg-[#7ea664] dark:border-[#7ea664] dark:text-[#15100c]'
                              : 'border-[#b89b6e] dark:border-[#d4a853]/40 bg-transparent'
                          }`}
                        >
                          {isDone && <Check className="w-3 h-3" aria-hidden="true" />}
                        </button>

                        <button
                          type="button"
                          disabled={isLoading}
                          onClick={() => onOpenPlanDay(plan, entry.day)}
                          className="flex-1 min-w-0 text-start"
                        >
                          <span
                            className={`block font-display text-[10px] font-semibold uppercase tracking-wider ${
                              isDone
                                ? 'line-through text-[#8a704d] dark:text-[#846f54]'
                                : 'text-[#291e14] dark:text-[#efe3cf]'
                            }`}
                          >
                            {formatDayHeading(entry.day)} · {chapterRef}
                          </span>
                          <span className="block font-scripture italic text-xs text-[#6d5230] dark:text-[#a89272] truncate">
                            {entry.focus[language]}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
