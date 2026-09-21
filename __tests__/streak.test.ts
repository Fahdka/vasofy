import { calculateStreak } from "@/features/statistics/streak";

describe("calculateStreak", () => {
  const today = "2026-09-21";

  it("returns 0 for empty data", () => {
    const res = calculateStreak({}, {}, today);
    expect(res).toEqual({ current: 0, longest: 0 });
  });

  it("calculates current streak when today is completed", () => {
    const totals = {
      "2026-09-19": 2000,
      "2026-09-20": 2000,
      "2026-09-21": 2000,
    };
    const targets = {
      "2026-09-19": 2000,
      "2026-09-20": 2000,
      "2026-09-21": 2000,
    };

    const res = calculateStreak(totals, targets, today);
    expect(res).toEqual({ current: 3, longest: 3 });
  });

  it("calculates current streak from yesterday if today is not completed yet", () => {
    const totals = {
      "2026-09-19": 2000,
      "2026-09-20": 2000,
      "2026-09-21": 500, // incomplete today
    };
    const targets = {
      "2026-09-19": 2000,
      "2026-09-20": 2000,
      "2026-09-21": 2000,
    };

    const res = calculateStreak(totals, targets, today);
    expect(res).toEqual({ current: 2, longest: 2 });
  });

  it("resets current streak when a gap occurs before today", () => {
    const totals = {
      "2026-09-18": 2000,
      "2026-09-19": 500, // missed day
      "2026-09-20": 2000,
      "2026-09-21": 2000,
    };
    const targets = {
      "2026-09-18": 2000,
      "2026-09-19": 2000,
      "2026-09-20": 2000,
      "2026-09-21": 2000,
    };

    const res = calculateStreak(totals, targets, today);
    expect(res).toEqual({ current: 2, longest: 2 });
  });

  it("preserves longest streak when current streak drops", () => {
    const totals = {
      "2026-09-10": 2000,
      "2026-09-11": 2000,
      "2026-09-12": 2000,
      "2026-09-13": 2000,
      "2026-09-14": 2000, // 5 day streak
      "2026-09-15": 0, // miss
      "2026-09-20": 2000,
      "2026-09-21": 2000, // 2 day current streak
    };
    const targets: Record<string, number> = {};
    Object.keys(totals).forEach((k) => (targets[k] = 2000));

    const res = calculateStreak(totals, targets, today);
    expect(res).toEqual({ current: 2, longest: 5 });
  });
});
