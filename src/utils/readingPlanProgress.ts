import { READING_PLANS_BY_ID, ReadingPlan, ReadingPlanDay } from '../data/readingPlans';

export const READING_PLANS_STORAGE_KEY = 'resubiblia-reading-plans-v1';

export interface PlanProgressEntry {
  completedDays: number[];
  currentDay: number;
  startedAt: number;
  lastReadAt: number;
}

export interface ReadingPlansState {
  activePlanId: string | null;
  plans: Record<string, PlanProgressEntry>;
}

const EMPTY_STATE: ReadingPlansState = {
  activePlanId: null,
  plans: {},
};

function sanitizeEntry(raw: unknown, plan: ReadingPlan): PlanProgressEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const maxDay = plan.days.length;

  const completedSet = new Set<number>();
  if (Array.isArray(obj.completedDays)) {
    for (const d of obj.completedDays) {
      const n = Number(d);
      if (Number.isInteger(n) && n >= 1 && n <= maxDay) {
        completedSet.add(n);
      }
    }
  }

  const rawCurrent = Number(obj.currentDay);
  const currentDay =
    Number.isInteger(rawCurrent) && rawCurrent >= 1 && rawCurrent <= maxDay
      ? rawCurrent
      : findNextIncompleteDay(plan, completedSet);

  const startedAt =
    typeof obj.startedAt === 'number' && Number.isFinite(obj.startedAt)
      ? obj.startedAt
      : Date.now();
  const lastReadAt =
    typeof obj.lastReadAt === 'number' && Number.isFinite(obj.lastReadAt)
      ? obj.lastReadAt
      : startedAt;

  return {
    completedDays: Array.from(completedSet).sort((a, b) => a - b),
    currentDay,
    startedAt,
    lastReadAt,
  };
}

function findNextIncompleteDay(plan: ReadingPlan, completedSet: Set<number>): number {
  for (const item of plan.days) {
    if (!completedSet.has(item.day)) {
      return item.day;
    }
  }
  return plan.days[plan.days.length - 1]?.day ?? 1;
}

export function loadReadingPlanState(): ReadingPlansState {
  try {
    const raw = localStorage.getItem(READING_PLANS_STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return EMPTY_STATE;

    const plans: Record<string, PlanProgressEntry> = {};
    if (parsed.plans && typeof parsed.plans === 'object') {
      for (const [planId, entryRaw] of Object.entries(
        parsed.plans as Record<string, unknown>
      )) {
        const plan = READING_PLANS_BY_ID[planId];
        if (!plan) continue;
        const clean = sanitizeEntry(entryRaw, plan);
        if (clean) {
          plans[planId] = clean;
        }
      }
    }

    const activePlanId =
      typeof parsed.activePlanId === 'string' && READING_PLANS_BY_ID[parsed.activePlanId]
        ? parsed.activePlanId
        : null;

    return { activePlanId, plans };
  } catch {
    return EMPTY_STATE;
  }
}

export function saveReadingPlanState(state: ReadingPlansState): void {
  try {
    localStorage.setItem(READING_PLANS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function getPlanBookmarkInfo(
  state: ReadingPlansState,
  plan: ReadingPlan
): {
  completedDays: number[];
  completedCount: number;
  totalDays: number;
  isFinished: boolean;
  currentDay: ReadingPlanDay;
} {
  const entry = state.plans[plan.id];
  const completedDays = entry?.completedDays ?? [];
  const completedSet = new Set(completedDays);
  const totalDays = plan.days.length;
  const isFinished = completedDays.length >= totalDays;

  const targetDayNum =
    entry && !completedSet.has(entry.currentDay)
      ? entry.currentDay
      : findNextIncompleteDay(plan, completedSet);
  const currentDay =
    plan.days.find((d) => d.day === targetDayNum) ?? plan.days[0];

  return {
    completedDays,
    completedCount: completedDays.length,
    totalDays,
    isFinished,
    currentDay,
  };
}

export function activatePlanAtDay(
  state: ReadingPlansState,
  plan: ReadingPlan,
  dayNumber?: number
): { nextState: ReadingPlansState; targetDay: ReadingPlanDay } {
  const now = Date.now();
  const existing = state.plans[plan.id];
  const completedDays = existing?.completedDays ?? [];
  const completedSet = new Set(completedDays);

  const resolvedDayNum =
    dayNumber !== undefined &&
    dayNumber >= 1 &&
    dayNumber <= plan.days.length
      ? dayNumber
      : existing && !completedSet.has(existing.currentDay)
        ? existing.currentDay
        : findNextIncompleteDay(plan, completedSet);

  const targetDay =
    plan.days.find((d) => d.day === resolvedDayNum) ?? plan.days[0];

  const nextState: ReadingPlansState = {
    activePlanId: plan.id,
    plans: {
      ...state.plans,
      [plan.id]: {
        completedDays,
        currentDay: targetDay.day,
        startedAt: existing?.startedAt ?? now,
        lastReadAt: now,
      },
    },
  };

  return { nextState, targetDay };
}

export function togglePlanDayCompleted(
  state: ReadingPlansState,
  plan: ReadingPlan,
  dayNumber: number
): ReadingPlansState {
  if (dayNumber < 1 || dayNumber > plan.days.length) return state;

  const now = Date.now();
  const existing = state.plans[plan.id];
  const completedSet = new Set(existing?.completedDays ?? []);

  if (completedSet.has(dayNumber)) {
    completedSet.delete(dayNumber);
  } else {
    completedSet.add(dayNumber);
  }

  const nextCompleted = Array.from(completedSet).sort((a, b) => a - b);
  const nextCurrentDay = completedSet.has(dayNumber)
    ? findNextIncompleteDay(plan, completedSet)
    : dayNumber;

  return {
    activePlanId: state.activePlanId ?? plan.id,
    plans: {
      ...state.plans,
      [plan.id]: {
        completedDays: nextCompleted,
        currentDay: nextCurrentDay,
        startedAt: existing?.startedAt ?? now,
        lastReadAt: now,
      },
    },
  };
}

export function resetPlanProgress(
  state: ReadingPlansState,
  planId: string
): ReadingPlansState {
  if (!(planId in state.plans) && state.activePlanId !== planId) {
    return state;
  }
  const nextPlans = { ...state.plans };
  delete nextPlans[planId];
  return {
    activePlanId: state.activePlanId === planId ? null : state.activePlanId,
    plans: nextPlans,
  };
}
