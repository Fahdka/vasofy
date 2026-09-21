import type { BadgeId } from "@/types";

interface BadgeEvalState {
  /** Total logs ever recorded */
  totalLogs: number;
  /** Number of days where target was met */
  daysTargetMet: number;
  /** Current streak length */
  currentStreak: number;
  /** Longest streak length */
  longestStreak: number;
  /** Highest single-day percentage (total / target × 100) */
  bestDayPercent: number;
}

/**
 * Evaluate which badges have been earned based on app state.
 */
export function evaluateBadges(state: BadgeEvalState): BadgeId[] {
  const earned: BadgeId[] = [];

  // 🫧 First Drop – logged at least one entry ever
  if (state.totalLogs > 0) {
    earned.push("firstDrop");
  }

  // 💧 Hydrated – achieved daily target at least once
  if (state.daysTargetMet >= 1) {
    earned.push("hydrated");
  }

  // 🔥 Streak Starter – 3-day streak
  if (state.longestStreak >= 3) {
    earned.push("streakStarter");
  }

  // ⚡ Week Warrior – 7-day streak
  if (state.longestStreak >= 7) {
    earned.push("weekWarrior");
  }

  // 🏆 Month Master – 30-day streak
  if (state.longestStreak >= 30) {
    earned.push("monthMaster");
  }

  // 🌊 Overachiever – reached 150% of target in a single day
  if (state.bestDayPercent >= 150) {
    earned.push("overachiever");
  }

  return earned;
}
