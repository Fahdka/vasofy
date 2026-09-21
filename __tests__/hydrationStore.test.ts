import {
  useHydrationStore,
  migrateHydrationStore,
} from "@/store/hydrationStore";
import { getTodayKey } from "@/utils/date";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

describe("hydrationStore", () => {
  beforeEach(() => {
    useHydrationStore.getState().resetAll();
  });

  it("completes onboarding and sets initial target snapshot for today", () => {
    const todayKey = getTodayKey();
    useHydrationStore.getState().completeOnboarding({
      weight: 70,
      gender: "male",
      activity: "moderate",
    });

    const state = useHydrationStore.getState();
    expect(state.onboardingCompleted).toBe(true);
    expect(state.profile?.weight).toBe(70);
    expect(state.profile?.dailyTarget).toBe(2800); // 70*30 + 300 + 400 = 2800
    expect(state.targetHistory[todayKey]).toBe(2800);
  });

  it("adds, removes, and restores water logs correctly", () => {
    const store = useHydrationStore.getState();
    store.completeOnboarding({
      weight: 60,
      gender: "female",
      activity: "sedentary",
    });

    const now = Date.now();
    useHydrationStore.getState().addLog({
      timestamp: now,
      amount: 250,
      container: "glass",
    });

    let logs = useHydrationStore.getState().logs;
    expect(logs).toHaveLength(1);
    expect(logs[0].amount).toBe(250);

    const addedLog = logs[0];
    useHydrationStore.getState().removeLog(addedLog.id);
    expect(useHydrationStore.getState().logs).toHaveLength(0);

    // Restore log preserving original id and timestamp
    useHydrationStore.getState().restoreLog(addedLog);
    logs = useHydrationStore.getState().logs;
    expect(logs).toHaveLength(1);
    expect(logs[0].id).toBe(addedLog.id);
    expect(logs[0].timestamp).toBe(addedLog.timestamp);
  });

  it("updateProfile recalculates target and ONLY updates today snapshot, preserving past target history", () => {
    const pastKey = "2026-09-01";
    useHydrationStore.setState({
      targetHistory: { [pastKey]: 2000 },
      profile: {
        weight: 60,
        gender: "female",
        activity: "sedentary",
        dailyTarget: 1800,
      },
    });

    const todayKey = getTodayKey();

    // Recalculate target with new weight
    useHydrationStore.getState().updateProfile({
      weight: 80,
      gender: "female",
      activity: "active",
    });

    const state = useHydrationStore.getState();
    // Past snapshot untouched
    expect(state.targetHistory[pastKey]).toBe(2000);
    // Today snapshot updated with new target (80*30 + 0 + 600 = 3000)
    expect(state.targetHistory[todayKey]).toBe(3000);
    expect(state.profile?.dailyTarget).toBe(3000);
  });

  it("unlockBadges is idempotent and does not duplicate unlocked badges", () => {
    const store = useHydrationStore.getState();
    const added1 = store.unlockBadges(["firstDrop", "hydrated"]);
    expect(added1).toEqual(["firstDrop", "hydrated"]);

    // Attempting to unlock same badges again should return empty array
    const added2 = useHydrationStore.getState().unlockBadges(["firstDrop"]);
    expect(added2).toEqual([]);

    expect(
      Object.keys(useHydrationStore.getState().unlockedBadges),
    ).toHaveLength(2);
  });

  describe("migrateHydrationStore", () => {
    it("handles undefined or null state without crashing", () => {
      const result = migrateHydrationStore(null, 0);
      expect(result.onboardingCompleted).toBe(false);
      expect(result.logs).toEqual([]);
      expect(result.targetHistory).toEqual({});
      expect(result.unlockedBadges).toEqual({});
    });

    it("handles invalid or incomplete object without crashing", () => {
      const result = migrateHydrationStore({ logs: "not an array" }, 1);
      expect(result.logs).toEqual([]);
      expect(result.targetHistory).toEqual({});
    });

    it("preserves valid v0 data when migrating", () => {
      const v0State = {
        onboardingCompleted: true,
        logs: [{ id: "1", timestamp: 100, amount: 200, container: "glass" }],
        targetHistory: { "2026-09-20": 2000 },
        unlockedBadges: { firstDrop: "2026-09-20" },
      };
      const result = migrateHydrationStore(v0State, 0);
      expect(result.onboardingCompleted).toBe(true);
      expect(result.logs).toHaveLength(1);
      expect(result.targetHistory["2026-09-20"]).toBe(2000);
      expect(result.unlockedBadges.firstDrop).toBe("2026-09-20");
    });
  });
});
