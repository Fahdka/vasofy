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

  it("calculates 7-day and 30-day average dividing by total days (empty days counted as 0)", () => {
    // Case explicitly requested: only 2 of 7 days filled with 3600 and 2800 ml (total 6400 ml)
    const totals = {
      "2026-09-21": 3600,
      "2026-09-20": 2800,
    };
    const targets = {
      "2026-09-21": 2000,
      "2026-09-20": 2000,
    };

    const stats = getStatsSnapshot(totals, targets, todayKey);
    // 6400 / 7 = 914.28... -> 914 ml
    expect(stats.avg7).toBe(914);
    // 6400 / 30 = 213.33... -> 213 ml
    expect(stats.avg30).toBe(213);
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
