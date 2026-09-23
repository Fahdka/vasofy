import { evaluateBadges } from "@/features/achievements/badgeRules";

describe("evaluateBadges", () => {
  it("returns no badges for fresh initial state", () => {
    const badges = evaluateBadges({
      totalLogs: 0,
      daysTargetMet: 0,
      currentStreak: 0,
      longestStreak: 0,
      bestDayPercent: 0,
    });
    expect(badges).toEqual([]);
  });

  it("unlocks firstDrop badge after 1 log", () => {
    const badges = evaluateBadges({
      totalLogs: 1,
      daysTargetMet: 0,
      currentStreak: 0,
      longestStreak: 0,
      bestDayPercent: 20,
    });
    expect(badges).toContain("firstDrop");
    expect(badges).toHaveLength(1);
  });

  it("unlocks hydrated badge after meeting target 1 day", () => {
    const badges = evaluateBadges({
      totalLogs: 5,
      daysTargetMet: 1,
      currentStreak: 1,
      longestStreak: 1,
      bestDayPercent: 100,
    });
    expect(badges).toContain("firstDrop");
    expect(badges).toContain("hydrated");
  });

  it("unlocks streak badges (streakStarter, weekWarrior, monthMaster) correctly", () => {
    const badges3 = evaluateBadges({
      totalLogs: 10,
      daysTargetMet: 3,
      currentStreak: 3,
      longestStreak: 3,
      bestDayPercent: 100,
    });
    expect(badges3).toContain("streakStarter");

    const badges7 = evaluateBadges({
      totalLogs: 25,
      daysTargetMet: 7,
      currentStreak: 7,
      longestStreak: 7,
      bestDayPercent: 100,
    });
    expect(badges7).toContain("weekWarrior");

    const badges30 = evaluateBadges({
      totalLogs: 100,
      daysTargetMet: 30,
      currentStreak: 30,
      longestStreak: 30,
      bestDayPercent: 100,
    });
    expect(badges30).toContain("monthMaster");
  });

  it("keeps overachiever badge locked at 135% achievement", () => {
    const badges = evaluateBadges({
      totalLogs: 10,
      daysTargetMet: 1,
      currentStreak: 1,
      longestStreak: 1,
      bestDayPercent: 135,
    });
    expect(badges).not.toContain("overachiever");
  });

  it("unlocks overachiever badge when bestDayPercent >= 150", () => {
    const badges150 = evaluateBadges({
      totalLogs: 10,
      daysTargetMet: 1,
      currentStreak: 1,
      longestStreak: 1,
      bestDayPercent: 150,
    });
    expect(badges150).toContain("overachiever");

    const badges160 = evaluateBadges({
      totalLogs: 10,
      daysTargetMet: 1,
      currentStreak: 1,
      longestStreak: 1,
      bestDayPercent: 160,
    });
    expect(badges160).toContain("overachiever");
  });
});
