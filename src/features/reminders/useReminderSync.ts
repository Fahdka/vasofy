/**
 * useReminderSync — Hook sinkronisasi jadwal notifikasi pengingat.
 *
 * Memicu `syncReminders` pada empat kondisi:
 *   (a) Kedua store selesai hydrate
 *   (b) App kembali ke foreground (AppState)
 *   (c) reminderSettings berubah
 *   (d) isTodayTargetReached berubah
 *
 * Debounce 500ms agar tidak memanggil sync berkali-kali beruntun.
 */

import { useEffect, useRef, useMemo } from "react";
import { AppState, type AppStateStatus } from "react-native";
import { useHydrationStore } from "@/store/hydrationStore";
import { useReminderStore } from "@/store/reminderStore";
import { selectTotalsByDate, selectTodayProgress } from "@/store/selectors";
import { getTodayKey } from "@/utils/date";
import { syncReminders } from "./notificationService";

const DEBOUNCE_MS = 500;

export function useReminderSync(): void {
  const hydrationHydrated = useHydrationStore((s) => s.hasHydrated);
  const reminderHydrated = useReminderStore((s) => s.hasHydrated);

  const logs = useHydrationStore((s) => s.logs);
  const targetHistory = useHydrationStore((s) => s.targetHistory);
  const reminderSettings = useReminderStore((s) => s.settings);

  const todayKey = getTodayKey();

  // Hitung apakah target hari ini sudah tercapai
  const isTodayTargetReached = useMemo(() => {
    const totalsByDate = selectTotalsByDate(logs);
    const progress = selectTodayProgress(logs, targetHistory, todayKey);
    const total = totalsByDate[todayKey] ?? 0;
    return progress.target > 0 && total >= progress.target;
  }, [logs, targetHistory, todayKey]);

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMounted = useRef(true);

  // Fungsi trigger sync dengan debounce
  const triggerSync = () => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    debounceTimer.current = setTimeout(() => {
      if (!isMounted.current) return;
      syncReminders({
        settings: reminderSettings,
        isTodayTargetReached,
        now: new Date(),
      }).catch(() => {
        // Kegagalan sync tidak perlu dilaporkan ke UI — dicatat di SyncResult
      });
    }, DEBOUNCE_MS);
  };

  // (a) + (c) + (d): Trigger saat store hydrate selesai, settings berubah,
  // atau status target berubah
  useEffect(() => {
    if (!hydrationHydrated || !reminderHydrated) return;
    triggerSync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    hydrationHydrated,
    reminderHydrated,
    reminderSettings,
    isTodayTargetReached,
  ]);

  // (b) App kembali ke foreground
  useEffect(() => {
    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === "active") {
        triggerSync();
      }
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange,
    );

    return () => {
      subscription.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reminderSettings, isTodayTargetReached]);

  // Cleanup saat unmount
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);
}
