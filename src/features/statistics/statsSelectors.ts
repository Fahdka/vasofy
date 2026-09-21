import type { StatsSnapshot } from "@/types";
import dayjs from "dayjs";

/**
 * Calculate stats snapshot from daily totals and targets.
 *
 * @param totalsByDate  Map of dateKey → total ml consumed
 * @param targetsByDate Map of dateKey → target ml for that day
 * @param todayKey      Today's date key (YYYY-MM-DD)
 */
export function getStatsSnapshot(
  totalsByDate: Record<string, number>,
  targetsByDate: Record<string, number>,
  todayKey: string,
): StatsSnapshot {
  const today = dayjs(todayKey);

  // ─── 7-day average ────────────────────────────────────
  let sum7 = 0;
  let count7 = 0;
  for (let i = 0; i < 7; i++) {
    const key = today.subtract(i, "day").format("YYYY-MM-DD");
    if (totalsByDate[key] !== undefined) {
      sum7 += totalsByDate[key];
      count7++;
    }
  }
  const avg7 = count7 > 0 ? Math.round(sum7 / count7) : 0;

  // ─── 30-day average ───────────────────────────────────
  let sum30 = 0;
  let count30 = 0;
  for (let i = 0; i < 30; i++) {
    const key = today.subtract(i, "day").format("YYYY-MM-DD");
    if (totalsByDate[key] !== undefined) {
      sum30 += totalsByDate[key];
      count30++;
    }
  }
  const avg30 = count30 > 0 ? Math.round(sum30 / count30) : 0;

  // ─── Days achieved this month ─────────────────────────
  const monthStart = today.startOf("month");
  const daysInMonth = today.daysInMonth();
  let daysAchievedThisMonth = 0;
  for (let d = 0; d < daysInMonth; d++) {
    const key = monthStart.add(d, "day").format("YYYY-MM-DD");
    const total = totalsByDate[key] ?? 0;
    const target = targetsByDate[key] ?? Infinity;
    if (total >= target) {
      daysAchievedThisMonth++;
    }
  }

  // ─── Best day ─────────────────────────────────────────
  let bestDayMl = 0;
  let bestDayKey: string | null = null;
  for (const [key, total] of Object.entries(totalsByDate)) {
    if (total > bestDayMl) {
      bestDayMl = total;
      bestDayKey = key;
    }
  }

  return { avg7, avg30, daysAchievedThisMonth, bestDayMl, bestDayKey };
}
