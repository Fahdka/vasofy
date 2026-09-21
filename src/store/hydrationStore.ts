import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { UserProfile, WaterLog, BadgeId } from "@/types";
import { calculateWaterTarget } from "@/features/calculator/calculateWaterTarget";
import { getTodayKey } from "@/utils/date";
import { STORE_VERSION } from "@/constants/config";

// ─── Persisted shape (excludes hasHydrated) ─────────────────────

interface HydrationPersistedState {
  profile: UserProfile | null;
  onboardingCompleted: boolean;
  logs: WaterLog[];
  /** dateKey → daily target ml */
  targetHistory: Record<string, number>;
  /** BadgeId → dateKey when unlocked */
  unlockedBadges: Partial<Record<BadgeId, string>>;
}

// ─── Full store shape ────────────────────────────────────────────

interface HydrationState extends HydrationPersistedState {
  hasHydrated: boolean;
}

interface HydrationActions {
  completeOnboarding: (profileData: Omit<UserProfile, "dailyTarget">) => void;
  updateProfile: (updates: Omit<UserProfile, "dailyTarget">) => void;
  addLog: (data: Omit<WaterLog, "id">) => void;
  removeLog: (id: string) => void;
  /** Restore a previously removed log preserving original id and timestamp */
  restoreLog: (log: WaterLog) => void;
  /** Call on app open and before first log of the day */
  ensureTodaySnapshot: () => void;
  /** Idempotent: only persists badges not yet in store, returns newly added ids */
  unlockBadges: (badgeIds: BadgeId[]) => BadgeId[];
  resetAll: () => void;
}

const INITIAL_STATE: HydrationPersistedState = {
  profile: null,
  onboardingCompleted: false,
  logs: [],
  targetHistory: {},
  unlockedBadges: {},
};

// ─── Migration ────────────────────────────────────────────────────

function migrate(
  raw: unknown,
  version: number,
): HydrationPersistedState {
  const s =
    raw && typeof raw === "object"
      ? (raw as Partial<HydrationPersistedState>)
      : {};

  const base: HydrationPersistedState = {
    profile: s.profile ?? null,
    onboardingCompleted: s.onboardingCompleted ?? false,
    logs: Array.isArray(s.logs) ? s.logs : [],
    targetHistory:
      s.targetHistory && typeof s.targetHistory === "object"
        ? s.targetHistory
        : {},
    unlockedBadges:
      s.unlockedBadges && typeof s.unlockedBadges === "object"
        ? s.unlockedBadges
        : {},
  };

  if (version === 0) {
    return base;
  }

  if (version === 1) {
    return base;
  }

  return base;
}

// ─── Store ───────────────────────────────────────────────────────

export const useHydrationStore = create<HydrationState & HydrationActions>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,
      hasHydrated: false,

      completeOnboarding(profileData) {
        const target = calculateWaterTarget(
          profileData.weight,
          profileData.activity,
          profileData.gender,
        );
        const profile: UserProfile = { ...profileData, dailyTarget: target };
        const todayKey = getTodayKey();
        set({
          profile,
          onboardingCompleted: true,
          targetHistory: { [todayKey]: target },
        });
      },

      updateProfile(updates) {
        const { profile, targetHistory } = get();
        if (!profile) return;
        const newTarget = calculateWaterTarget(
          updates.weight,
          updates.activity,
          updates.gender,
        );
        const newProfile: UserProfile = {
          ...updates,
          dailyTarget: newTarget,
        };
        const todayKey = getTodayKey();
        set({
          profile: newProfile,
          targetHistory: { ...targetHistory, [todayKey]: newTarget },
        });
      },

      addLog(data) {
        get().ensureTodaySnapshot();
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
        const log: WaterLog = { id, ...data };
        set((state) => ({ logs: [...state.logs, log] }));
      },

      removeLog(id) {
        set((state) => ({
          logs: state.logs.filter((l) => l.id !== id),
        }));
      },

      restoreLog(log) {
        if (get().logs.some((l) => l.id === log.id)) return;
        set((state) => ({
          logs: [...state.logs, log].sort(
            (a, b) => a.timestamp - b.timestamp,
          ),
        }));
      },

      ensureTodaySnapshot() {
        const { targetHistory, profile } = get();
        const todayKey = getTodayKey();
        if (!targetHistory[todayKey] && profile) {
          set((state) => ({
            targetHistory: {
              ...state.targetHistory,
              [todayKey]: profile.dailyTarget,
            },
          }));
        }
      },

      unlockBadges(badgeIds) {
        const { unlockedBadges } = get();
        const todayKey = getTodayKey();
        const newlyUnlocked: Partial<Record<BadgeId, string>> = {};
        const added: BadgeId[] = [];
        for (const id of badgeIds) {
          if (!unlockedBadges[id]) {
            newlyUnlocked[id] = todayKey;
            added.push(id);
          }
        }
        if (added.length > 0) {
          set((state) => ({
            unlockedBadges: { ...state.unlockedBadges, ...newlyUnlocked },
          }));
        }
        return added;
      },

      resetAll() {
        set({ ...INITIAL_STATE });
      },
    }),
    {
      name: "vasofy-hydration-v1",
      storage: createJSONStorage(() => AsyncStorage),
      version: STORE_VERSION,
      migrate,
      partialize: ({
        hasHydrated: _hh,
        completeOnboarding: _co,
        updateProfile: _up,
        addLog: _al,
        removeLog: _rl,
        restoreLog: _rsl,
        ensureTodaySnapshot: _ets,
        unlockBadges: _ub,
        resetAll: _ra,
        ...data
      }) => data,
      onRehydrateStorage: () => (_state, error) => {
        if (!error) {
          useHydrationStore.setState({ hasHydrated: true });
        } else {
          useHydrationStore.setState({ hasHydrated: true });
        }
      },
    },
  ),
);

export { migrate as migrateHydrationStore };
export type { HydrationPersistedState };
