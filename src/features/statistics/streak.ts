import type { StreakResult } from "@/types";
import dayjs from "dayjs";

/**
 * Calculate current and longest streak.
 *
 * "Streak" = consecutive days where total >= target.
 * If today hasn't reached the target yet, we start counting from yesterday
 * (today is still in progress, not a "miss").
 *
 * @param totalsByDate  Map of dateKey → total ml consumed
 * @param targetsByDate Map of dateKey → target ml for that day
 * @param todayKey      Today's date key (YYYY-MM-DD)
 */
export function calculateStreak(
  totalsByDate: Record<string, number>,
  targetsByDate: Record<string, number>,
  todayKey: string,
): StreakResult {
  const todayMet =
    (totalsByDate[todayKey] ?? 0) >= (targetsByDate[todayKey] ?? Infinity);

  // Build a sorted list of all date keys
  const allKeys = new Set([
    ...Object.keys(totalsByDate),
    ...Object.keys(targetsByDate),
  ]);
  const sortedKeys = Array.from(allKeys).sort();

  if (sortedKeys.length === 0) {
    return { current: 0, longest: 0 };
  }

  // Calculate longest streak across all days
  let longest = 0;
  let tempStreak = 0;

  for (const key of sortedKeys) {
    const total = totalsByDate[key] ?? 0;
    const target = targetsByDate[key] ?? Infinity;
    if (total >= target) {
      tempStreak++;
      longest = Math.max(longest, tempStreak);
    } else {
      tempStreak = 0;
    }
  }

  // Calculate current streak: count back from today (or yesterday if today not met)
  let current = 0;
  const startKey = todayMet ? todayKey : dayjs(todayKey).subtract(1, "day").format("YYYY-MM-DD");
  let cursor = dayjs(startKey);

  while (true) {
    const key = cursor.format("YYYY-MM-DD");
    const total = totalsByDate[key] ?? 0;
    const target = targetsByDate[key] ?? Infinity;
    if (total >= target) {
      current++;
      cursor = cursor.subtract(1, "day");
    } else {
      break;
    }
  }

  return { current, longest };
}
