import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ReminderSetting } from "@/types";
import { REMINDER_DEFAULTS, STORE_VERSION } from "@/constants/config";

interface ReminderState {
  settings: ReminderSetting;
  hasHydrated: boolean;
  updateSettings: (updates: Partial<ReminderSetting>) => void;
}

const DEFAULT_SETTINGS: ReminderSetting = {
  enabled: true,
  startHour: REMINDER_DEFAULTS.startHour,
  endHour: REMINDER_DEFAULTS.endHour,
  intervalHours: REMINDER_DEFAULTS.intervalHours,
};

export const useReminderStore = create<ReminderState>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,
      hasHydrated: false,

      updateSettings(updates) {
        set((state) => ({
          settings: { ...state.settings, ...updates },
        }));
      },
    }),
    {
      name: "vasofy-reminder-v1",
      storage: createJSONStorage(() => AsyncStorage),
      version: STORE_VERSION,
      // Exclude hasHydrated and actions from persisted payload
      partialize: ({
        hasHydrated: _hh,
        updateSettings: _us,
        ...data
      }) => data,
      onRehydrateStorage: () => (_state, error) => {
        if (!error) {
          useReminderStore.setState({ hasHydrated: true });
        } else {
          useReminderStore.setState({ hasHydrated: true });
        }
      },
    },
  ),
);
