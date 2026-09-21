/**
 * Pure selector functions for deriving computed state from the store.
 * These are NOT hooks — use inside useMemo to avoid creating new objects
 * on every render (which would trigger infinite re-renders with Zustand).
 */

import type {
  WaterLog,
  DailyProgress,
  StreakResult,
  StatsSnapshot,
  BadgeEvalState,
} from "@/types";
import { getDateKey } from "@/utils/date";
import { calculateStreak } from "@/features/statistics/streak";
import { getStatsSnapshot } from "@/features/statistics/statsSelectors";

// ─── selectTotalsByDate ──────────────────────────────────────────

/**
 * Aggregate logs into a map of dateKey → total ml consumed.
 */
export function selectTotalsByDate(
  logs: WaterLog[],
): Record<string, number> {
  const result: Record<string, number> = {};
  for (const log of logs) {
    const key = getDateKey(log.timestamp);
    result[key] = (result[key] ?? 0) + log.amount;
  }
  return result;
}

// ─── selectTodayProgress ─────────────────────────────────────────

/**
 * Extract today's logs, total, and target.
 */
export function selectTodayProgress(
  logs: WaterLog[],
  targetHistory: Record<string, number>,
  todayKey: string,
): DailyProgress {
  const todayLogs = logs.filter(
    (l) => getDateKey(l.timestamp) === todayKey,
  );
  const total = todayLogs.reduce((sum, l) => sum + l.amount, 0);
  const target = targetHistory[todayKey] ?? 0;
  return { dateKey: todayKey, logs: todayLogs, total, target };
}

// ─── selectStreak ────────────────────────────────────────────────

/**
 * Compute current and longest streak from totals and targets.
 */
export function selectStreak(
  totalsByDate: Record<string, number>,
  targetHistory: Record<string, number>,
  todayKey: string,
): StreakResult {
  return calculateStreak(totalsByDate, targetHistory, todayKey);
}

// ─── selectStats ─────────────────────────────────────────────────

/**
 * Compute summary statistics (avg7, avg30, daysAchievedThisMonth, bestDay).
 */
export function selectStats(
  totalsByDate: Record<string, number>,
  targetHistory: Record<string, number>,
  todayKey: string,
): StatsSnapshot {
  return getStatsSnapshot(totalsByDate, targetHistory, todayKey);
}

// ─── selectBadgeEvalState ────────────────────────────────────────

/**
 * Build a BadgeEvalState from raw app data for use with evaluateBadges().
 */
export function selectBadgeEvalState(
  logs: WaterLog[],
  totalsByDate: Record<string, number>,
  targetHistory: Record<string, number>,
  todayKey: string,
): BadgeEvalState {
  const streak = calculateStreak(totalsByDate, targetHistory, todayKey);

  // Count days where target was met
  const daysTargetMet = Object.entries(targetHistory).filter(
    ([key, target]) => (totalsByDate[key] ?? 0) >= target,
  ).length;

  // Best single-day percentage
  let bestDayPercent = 0;
  for (const [key, total] of Object.entries(totalsByDate)) {
    const target = targetHistory[key];
    if (target && target > 0) {
      const pct = (total / target) * 100;
      bestDayPercent = Math.max(bestDayPercent, pct);
    }
  }

  return {
    totalLogs: logs.length,
    daysTargetMet,
    currentStreak: streak.current,
    longestStreak: streak.longest,
    bestDayPercent,
  };
}
