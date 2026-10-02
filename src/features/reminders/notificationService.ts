/**
 * Notification Service — Vasofy
 *
 * Menangani setup handler, channel Android, permission request,
 * dan sinkronisasi jadwal notifikasi pengingat minum air.
 *
 * ─── ARSITEKTUR EXPO GO GUARD (v2 — Dynamic Import) ─────────────
 *
 * Sejak Expo SDK 53, `import * as Notifications from 'expo-notifications'`
 * secara otomatis menjalankan `DevicePushTokenAutoRegistration.fx.js` sebagai
 * side-effect saat module loading. Module tersebut memanggil `addPushTokenListener`
 * yang kemudian memanggil `warnOfExpoGoPushUsage` → throw Error di Android.
 *
 * STRATEGI v2: Modul `expo-notifications` diimpor HANYA sebagai type
 * (`import type`) untuk keperluan TypeScript. Akses runtime dilakukan
 * melalui dynamic import (`await import("expo-notifications")`) yang
 * HANYA dipanggil jika `isRunningInExpoGo()` bernilai false.
 *
 * Dengan cara ini, `DevicePushTokenAutoRegistration.fx.js` **tidak pernah
 * dieksekusi** di Expo Go karena module-nya tidak pernah di-import saat
 * runtime.
 *
 * Lihat docs/TESTING.md untuk detail lengkap diagnosis dan status.
 * ──────────────────────────────────────────────────────────────────
 */

import type * as NotificationsTypes from "expo-notifications";
import { Platform } from "react-native";
import { isRunningInExpoGo } from "@/utils/environment";
import { buildReminderSlots } from "./slots";
import { strings } from "@/constants/strings";
import type { ReminderSetting } from "@/types";

// ─── Dynamic Import Helper ───────────────────────────────────────

/** Cache agar tidak memanggil import() berulang kali */
let _notificationsModule: typeof NotificationsTypes | null = null;

/**
 * Memuat modul `expo-notifications` secara lazy (dynamic import).
 * Mengembalikan null jika di Expo Go — modul TIDAK PERNAH di-load.
 */
async function getNotifications(): Promise<typeof NotificationsTypes | null> {
  if (isRunningInExpoGo()) return null;
  if (_notificationsModule) return _notificationsModule;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  _notificationsModule = require("expo-notifications") as typeof NotificationsTypes;
  return _notificationsModule;
}

// ─── Konstanta ────────────────────────────────────────────────────

const CHANNEL_ID = "vasofy-reminders";
const CHANNEL_NAME = "Pengingat Minum";

/** Batas iOS untuk notifikasi tertunda (Android tidak ada batas resmi, tetapi kita hormati) */
const MAX_SCHEDULED_NOTIFICATIONS = 60;

// ─── Tipe ────────────────────────────────────────────────────────

export interface SyncParams {
  settings: ReminderSetting;
  isTodayTargetReached: boolean;
  now: Date;
}

export type SyncStatus =
  | "disabled"
  | "no_permission"
  | "scheduled"
  | "error"
  | "expo_go";

export interface SyncResult {
  status: SyncStatus;
  scheduledCount: number;
  error?: string;
}

// ─── Setup Handler ────────────────────────────────────────────────

/**
 * Dipanggil sekali saat app start.
 * Menentukan bagaimana notifikasi ditampilkan saat app di foreground.
 * Di Expo Go, ini adalah no-op aman (async, mengembalikan void).
 */
export async function setupNotificationHandler(): Promise<void> {
  const Notifications = await getNotifications();
  if (!Notifications) return; // No-op di Expo Go
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  } catch {
    // Tidak fatal
  }
}

// ─── Channel Android ─────────────────────────────────────────────

/**
 * Buat notification channel Android.
 * Dipanggil sebelum meminta izin — wajib untuk Android 8+ agar
 * notifikasi memiliki kategori yang benar.
 */
export async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== "android") return;
  const Notifications = await getNotifications();
  if (!Notifications) return; // No-op di Expo Go
  try {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: CHANNEL_NAME,
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#06B6D4",
      enableLights: true,
      enableVibrate: true,
      showBadge: false,
    });
  } catch {
    // Tidak fatal — lanjut meski channel gagal dibuat
  }
}

// ─── Permission ──────────────────────────────────────────────────

/**
 * Cek status izin saat ini tanpa memunculkan dialog.
 * Di Expo Go, selalu kembalikan "undetermined" (notifikasi tidak tersedia).
 */
export async function getPermissionStatus(): Promise<
  "granted" | "denied" | "undetermined"
> {
  const Notifications = await getNotifications();
  if (!Notifications) return "undetermined"; // No-op di Expo Go
  try {
    const { status } = await Notifications.getPermissionsAsync();
    return status as "granted" | "denied" | "undetermined";
  } catch {
    return "denied";
  }
}

/**
 * Minta izin notifikasi. Mengembalikan `true` jika diizinkan.
 * Di Expo Go, selalu kembalikan false karena notifikasi tidak tersedia.
 */
export async function requestNotificationPermission(): Promise<boolean> {
  const Notifications = await getNotifications();
  if (!Notifications) return false; // No-op di Expo Go

  try {
    await ensureAndroidChannel();
    const current = await getPermissionStatus();

    if (current === "granted") return true;
    if (current === "denied") return false;

    const { status } = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: false,
        allowSound: true,
      },
    });
    return status === "granted";
  } catch {
    return false;
  }
}

// ─── Listener Helper ─────────────────────────────────────────────

/**
 * Tambahkan listener untuk notifikasi yang di-tap oleh user.
 * Di Expo Go, kembalikan object subscription kosong (no-op).
 *
 * Catatan: Fungsi ini SYNCHRONOUS di Expo Go (langsung return no-op).
 * Di non-Expo Go, modul seharusnya sudah di-cache oleh setupNotificationHandler().
 */
export function addNotificationResponseListener(
  callback: () => void,
): { remove: () => void } {
  if (isRunningInExpoGo()) return { remove: () => {} }; // No-op di Expo Go

  // Modul sudah di-cache oleh setupNotificationHandler() yang dipanggil saat boot
  if (_notificationsModule) {
    try {
      return _notificationsModule.addNotificationResponseReceivedListener(callback);
    } catch {
      return { remove: () => {} };
    }
  }

  // Fallback: load async, attach listener setelah load selesai
  const subscription: { current: { remove: () => void } } = {
    current: { remove: () => {} },
  };
  getNotifications()
    .then((Notifications) => {
      if (Notifications) {
        try {
          subscription.current =
            Notifications.addNotificationResponseReceivedListener(callback);
        } catch {
          // Tidak fatal
        }
      }
    })
    .catch(() => {});

  return {
    remove: () => subscription.current.remove(),
  };
}

// ─── Sync Reminders ──────────────────────────────────────────────

/**
 * Sinkronisasi jadwal notifikasi berdasarkan pengaturan saat ini.
 *
 * Selalu idempoten: batalkan semua → jadwalkan ulang dari nol.
 * Tidak pernah throw — kegagalan API dikembalikan sebagai SyncResult.
 *
 * Di Expo Go, langsung kembalikan status "expo_go" tanpa memanggil API.
 */
export async function syncReminders(params: SyncParams): Promise<SyncResult> {
  // No-op di Expo Go — tidak ada API notifikasi yang dipanggil
  const Notifications = await getNotifications();
  if (!Notifications) {
    return { status: "expo_go", scheduledCount: 0 };
  }

  const { settings, isTodayTargetReached, now } = params;

  // Langkah 1: Selalu batalkan semua notifikasi yang ada (idempoten)
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // Lanjut meski pembatalan gagal
  }

  // Langkah 2: Jika dinonaktifkan, berhenti di sini
  if (!settings.enabled) {
    return { status: "disabled", scheduledCount: 0 };
  }

  // Langkah 3: Periksa izin — jangan jadwalkan tanpa izin
  const permStatus = await getPermissionStatus();
  if (permStatus !== "granted") {
    return { status: "no_permission", scheduledCount: 0 };
  }

  // Langkah 4: Bangun slot harian
  const slots = buildReminderSlots(
    settings.startHour,
    settings.endHour,
    settings.intervalHours,
  );

  if (slots.length === 0) {
    return { status: "scheduled", scheduledCount: 0 };
  }

  // Langkah 5: Hitung jumlah hari yang akan dijadwalkan
  const slotsPerDay = slots.length;
  const daysAhead = Math.min(
    7,
    Math.max(1, Math.floor(MAX_SCHEDULED_NOTIFICATIONS / slotsPerDay)),
  );

  try {
    let scheduledCount = 0;
    const messageCount = strings.notifications.messages.length;

    for (let d = 0; d < daysAhead; d++) {
      if (d === 0 && isTodayTargetReached) continue;

      const dayStart = new Date(now);
      dayStart.setDate(dayStart.getDate() + d);
      dayStart.setHours(0, 0, 0, 0);

      for (let si = 0; si < slots.length; si++) {
        const slot = slots[si];
        const triggerDate = new Date(dayStart);
        triggerDate.setHours(slot.hour, slot.minute, 0, 0);

        if (triggerDate.getTime() <= now.getTime()) continue;

        const messageIndex = (d * slots.length + si) % messageCount;
        const body = strings.notifications.messages[messageIndex];

        try {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: strings.notifications.title,
              body,
              data: { dateKey: _formatDateKey(triggerDate) },
              ...(Platform.OS === "android" && {
                color: "#06B6D4",
              }),
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DATE,
              date: triggerDate,
              ...(Platform.OS === "android" && {
                channelId: CHANNEL_ID,
              }),
            },
          });
          scheduledCount++;
        } catch {
          // Lewati slot yang gagal dijadwalkan — jangan hentikan loop
        }
      }
    }

    return { status: "scheduled", scheduledCount };
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    return { status: "error", scheduledCount: 0, error };
  }
}

// ─── Helpers ─────────────────────────────────────────────────────

function _formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
