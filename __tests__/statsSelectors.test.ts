import { getStatsSnapshot } from "@/features/statistics/statsSelectors";

describe("getStatsSnapshot", () => {
  const todayKey = "2026-09-21";

  it("returns zero stats for empty data", () => {
    const stats = getStatsSnapshot({}, {}, todayKey);
    expect(stats).toEqual({
      avg7: 0,
      avg30: 0,
      daysAchievedThisMonth: 0,
      bestDayMl: 0,
      bestDayKey: null,
    });
  });

  it("calculates 7-day average correctly based on available logged days in range", () => {
    const totals = {
      "2026-09-21": 2000,
      "2026-09-20": 1000,
    };
    const targets = {
      "2026-09-21": 2000,
      "2026-09-20": 2000,
    };

    const stats = getStatsSnapshot(totals, targets, todayKey);
    // 2 days recorded in past 7 days -> sum 3000 / 2 = 1500
    expect(stats.avg7).toBe(1500);
  });

  it("identifies best day volume and key correctly", () => {
    const totals = {
      "2026-09-18": 1800,
      "2026-09-19": 3200,
      "2026-09-20": 2400,
    };
    const targets = {
      "2026-09-18": 2000,
      "2026-09-19": 2000,
      "2026-09-20": 2000,
    };

    const stats = getStatsSnapshot(totals, targets, todayKey);
    expect(stats.bestDayMl).toBe(3200);
    expect(stats.bestDayKey).toBe("2026-09-19");
  });

  it("counts days achieved in current month correctly", () => {
    const totals = {
      "2026-09-01": 2000,
      "2026-09-05": 2500,
      "2026-09-10": 1000, // missed (target 2000)
    };
    const targets = {
      "2026-09-01": 2000,
      "2026-09-05": 2000,
      "2026-09-10": 2000,
    };

    const stats = getStatsSnapshot(totals, targets, todayKey);
    expect(stats.daysAchievedThisMonth).toBe(2);
  });
});
