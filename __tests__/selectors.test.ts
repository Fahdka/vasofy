import {
  selectTotalsByDate,
  selectTodayProgress,
  selectStreak,
  selectStats,
  selectBadgeEvalState,
} from "@/store/selectors";
import type { WaterLog } from "@/types";

describe("selectors", () => {
  const mockLogs: WaterLog[] = [
    {
      id: "1",
      timestamp: new Date("2026-09-21T08:00:00").getTime(),
      amount: 500,
      container: "mediumBottle",
    },
    {
      id: "2",
      timestamp: new Date("2026-09-21T12:00:00").getTime(),
      amount: 1000,
      container: "tumbler",
    },
    {
      id: "3",
      timestamp: new Date("2026-09-20T09:00:00").getTime(),
      amount: 2000,
      container: "tumbler",
    },
  ];

  const targetHistory = {
    "2026-09-21": 2000,
    "2026-09-20": 2000,
  };

  const todayKey = "2026-09-21";

  it("selectTotalsByDate aggregates logs by dateKey correctly", () => {
    const totals = selectTotalsByDate(mockLogs);
    expect(totals["2026-09-21"]).toBe(1500);
    expect(totals["2026-09-20"]).toBe(2000);
  });

  it("selectTodayProgress derives today's logs, total, and target", () => {
    const progress = selectTodayProgress(mockLogs, targetHistory, todayKey);
    expect(progress.dateKey).toBe(todayKey);
    expect(progress.logs).toHaveLength(2);
    expect(progress.total).toBe(1500);
    expect(progress.target).toBe(2000);
  });

  it("selectStreak computes streak from totals and targets", () => {
    const totals = selectTotalsByDate(mockLogs);
    const streak = selectStreak(totals, targetHistory, todayKey);
    // 2026-09-21 is 1500/2000 (not met), yesterday 2026-09-20 is 2000/2000 (met) -> streak 1
    expect(streak.current).toBe(1);
    expect(streak.longest).toBe(1);
  });

  it("selectStats computes 7-day and 30-day averages", () => {
    const totals = selectTotalsByDate(mockLogs);
    const stats = selectStats(totals, targetHistory, todayKey);
    expect(stats.bestDayMl).toBe(2000);
    expect(stats.bestDayKey).toBe("2026-09-20");
  });

  it("selectBadgeEvalState converts store data to BadgeEvalState", () => {
    const totals = selectTotalsByDate(mockLogs);
    const evalState = selectBadgeEvalState(
      mockLogs,
      totals,
      targetHistory,
      todayKey,
    );

    expect(evalState.totalLogs).toBe(3);
    expect(evalState.daysTargetMet).toBe(1); // 2026-09-20 met target
    expect(evalState.bestDayPercent).toBe(100);
  });

  it("handles empty logs and missing targets gracefully", () => {
    const totals = selectTotalsByDate([]);
    expect(totals).toEqual({});

    const progress = selectTodayProgress([], {}, todayKey);
    expect(progress.total).toBe(0);
    expect(progress.target).toBe(0);

    const evalState = selectBadgeEvalState([], {}, {}, todayKey);
    expect(evalState.totalLogs).toBe(0);
    expect(evalState.daysTargetMet).toBe(0);
    expect(evalState.bestDayPercent).toBe(0);
  });
});
