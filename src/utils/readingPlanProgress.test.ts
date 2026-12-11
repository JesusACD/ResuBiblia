import { describe, expect, it } from 'vitest';
import { READING_PLANS_BY_ID } from '../data/readingPlans';
import {
  activatePlanAtDay,
  getPlanBookmarkInfo,
  resetPlanProgress,
  togglePlanDayCompleted,
} from './readingPlanProgress';

describe('readingPlanProgress bookmark helpers', () => {
  const psalmsPlan = READING_PLANS_BY_ID['psalms-peace-7'];

  it('starts at Day 1 and automatically advances bookmark to next incomplete day upon completion', () => {
    const initial = { activePlanId: null, plans: {} };
    const { nextState: started, targetDay } = activatePlanAtDay(initial, psalmsPlan);

    expect(started.activePlanId).toBe('psalms-peace-7');
    expect(targetDay.day).toBe(1);
    expect(targetDay.bookId).toBe('PSA');
    expect(targetDay.chapter).toBe(23);

    // Mark Day 1 completed -> bookmark advances to Day 2 (Psalm 91)
    const afterDay1 = togglePlanDayCompleted(started, psalmsPlan, 1);
    const info1 = getPlanBookmarkInfo(afterDay1, psalmsPlan);
    expect(info1.completedCount).toBe(1);
    expect(info1.currentDay.day).toBe(2);
    expect(info1.currentDay.chapter).toBe(91);
    expect(info1.isFinished).toBe(false);

    // Unchecking Day 1 brings bookmark back to Day 1
    const unchecked = togglePlanDayCompleted(afterDay1, psalmsPlan, 1);
    const infoUnchecked = getPlanBookmarkInfo(unchecked, psalmsPlan);
    expect(infoUnchecked.completedCount).toBe(0);
    expect(infoUnchecked.currentDay.day).toBe(1);
  });

  it('marks plan finished when all days are completed and supports reset', () => {
    let state = { activePlanId: 'psalms-peace-7' as string | null, plans: {} };
    for (const day of psalmsPlan.days) {
      state = togglePlanDayCompleted(state, psalmsPlan, day.day);
    }

    const finishedInfo = getPlanBookmarkInfo(state, psalmsPlan);
    expect(finishedInfo.isFinished).toBe(true);
    expect(finishedInfo.completedCount).toBe(psalmsPlan.days.length);

    const cleared = resetPlanProgress(state, psalmsPlan.id);
    expect(cleared.activePlanId).toBeNull();
    expect(cleared.plans[psalmsPlan.id]).toBeUndefined();
  });
});
