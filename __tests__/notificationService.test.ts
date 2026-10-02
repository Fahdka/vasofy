/**
 * Unit test untuk notificationService.ts
 *
 * Semua panggilan ke expo-notifications di-mock.
 * Tidak ada API sungguhan yang dipanggil dalam test ini.
 */

import {
  syncReminders,
  requestNotificationPermission,
  getPermissionStatus,
  type SyncParams,
} from "@/features/reminders/notificationService";

// ─── Mock expo-notifications ─────────────────────────────────────

const mockCancelAll = jest.fn().mockResolvedValue(undefined);
const mockSchedule = jest.fn().mockResolvedValue("mock-id");
const mockGetPermissions = jest.fn();
const mockRequestPermissions = jest.fn();
const mockSetChannel = jest.fn().mockResolvedValue(null);
const mockSetHandler = jest.fn();

jest.mock("expo-notifications", () => ({
  __esModule: true,
  default: {},
  setNotificationHandler: (...args: unknown[]) => mockSetHandler(...args),
  setNotificationChannelAsync: (...args: unknown[]) =>
    mockSetChannel(...args),
  getPermissionsAsync: () => mockGetPermissions(),
  requestPermissionsAsync: (...args: unknown[]) =>
    mockRequestPermissions(...args),
  cancelAllScheduledNotificationsAsync: () => mockCancelAll(),
  scheduleNotificationAsync: (...args: unknown[]) => mockSchedule(...args),
  AndroidImportance: { HIGH: 4 },
  SchedulableTriggerInputTypes: { DATE: "date" },
}));

// ─── Helpers ──────────────────────────────────────────────────────

/** Buat SyncParams standar dengan permission granted */
function makeParams(
  overrides: Partial<SyncParams> = {},
): SyncParams {
  return {
    settings: {
      enabled: true,
      startHour: 8,
      endHour: 20,
      intervalHours: 2,
      // total slots: 8,10,12,14,16,18,20 = 7 slots
      // daysAhead = min(7, max(1, floor(60/7))) = min(7,8) = 7
    },
    isTodayTargetReached: false,
    now: new Date("2026-09-29T09:00:00"), // Jam 09:00 → slot 10,12,...20 tersedia hari ini
    ...overrides,
  };
}

// ─── Setup & Teardown ─────────────────────────────────────────────

beforeEach(() => {
  mockCancelAll.mockReset().mockResolvedValue(undefined);
  mockSchedule.mockReset().mockResolvedValue("mock-id");
  mockGetPermissions.mockReset().mockResolvedValue({ status: "granted" });
  mockRequestPermissions.mockReset().mockResolvedValue({ status: "granted" });
  mockSetChannel.mockReset().mockResolvedValue(null);
  mockSetHandler.mockReset();
});


// ─── Tes: getPermissionStatus ─────────────────────────────────────

describe("getPermissionStatus", () => {
  it("mengembalikan 'granted' jika API mengembalikan granted", async () => {
    mockGetPermissions.mockResolvedValue({ status: "granted" });
    const result = await getPermissionStatus();
    expect(result).toBe("granted");
  });

  it("mengembalikan 'denied' jika API melempar error", async () => {
    mockGetPermissions.mockRejectedValue(new Error("API error"));
    const result = await getPermissionStatus();
    expect(result).toBe("denied");
  });
});

// ─── Tes: requestNotificationPermission ──────────────────────────

describe("requestNotificationPermission", () => {
  it("mengembalikan true jika izin sudah granted (tanpa dialog)", async () => {
    mockGetPermissions.mockResolvedValue({ status: "granted" });
    const result = await requestNotificationPermission();
    expect(result).toBe(true);
    expect(mockRequestPermissions).not.toHaveBeenCalled();
  });

  it("mengembalikan false jika status denied (tidak munculkan dialog)", async () => {
    mockGetPermissions.mockResolvedValue({ status: "denied" });
    const result = await requestNotificationPermission();
    expect(result).toBe(false);
    expect(mockRequestPermissions).not.toHaveBeenCalled();
  });

  it("memunculkan dialog jika status undetermined", async () => {
    mockGetPermissions.mockResolvedValue({ status: "undetermined" });
    mockRequestPermissions.mockResolvedValue({ status: "granted" });
    const result = await requestNotificationPermission();
    expect(result).toBe(true);
    expect(mockRequestPermissions).toHaveBeenCalledTimes(1);
  });
});

// ─── Tes: syncReminders ───────────────────────────────────────────

describe("syncReminders", () => {
  it("memanggil cancelAll di setiap pemanggilan (idempoten)", async () => {
    await syncReminders(makeParams());
    expect(mockCancelAll).toHaveBeenCalledTimes(1);

    await syncReminders(makeParams());
    expect(mockCancelAll).toHaveBeenCalledTimes(2);
  });

  it("tidak menjadwalkan apapun jika enabled: false", async () => {
    const result = await syncReminders(
      makeParams({ settings: { enabled: false, startHour: 8, endHour: 20, intervalHours: 2 } }),
    );
    expect(mockSchedule).not.toHaveBeenCalled();
    expect(result.status).toBe("disabled");
    expect(result.scheduledCount).toBe(0);
    // cancelAll tetap dipanggil
    expect(mockCancelAll).toHaveBeenCalledTimes(1);
  });

  it("tidak menjadwalkan apapun jika izin tidak diberikan", async () => {
    mockGetPermissions.mockResolvedValue({ status: "denied" });
    const result = await syncReminders(makeParams());
    expect(mockSchedule).not.toHaveBeenCalled();
    expect(result.status).toBe("no_permission");
    // cancelAll tetap dipanggil
    expect(mockCancelAll).toHaveBeenCalledTimes(1);
  });

  it("tidak menjadwalkan slot hari ini jika isTodayTargetReached: true", async () => {
    // now = 09:00, slot hari ini = 10,12,14,16,18,20 (6 slot belum lewat)
    // isTodayTargetReached = true → skip d=0
    // Hari berikutnya (d=1..N) tetap dijadwalkan
    const result = await syncReminders(
      makeParams({ isTodayTargetReached: true }),
    );
    expect(result.status).toBe("scheduled");
    expect(result.scheduledCount).toBeGreaterThan(0);

    // Verifikasi: tidak ada notification dengan tanggal hari ini (2026-09-29)
    const scheduledDates = mockSchedule.mock.calls.map(
      (call) => (call[0].trigger.date as Date).toISOString().slice(0, 10),
    );
    expect(scheduledDates).not.toContain("2026-09-29");
  });

  it("tetap menjadwalkan hari berikutnya jika isTodayTargetReached: true", async () => {
    const result = await syncReminders(
      makeParams({ isTodayTargetReached: true }),
    );
    const scheduledDates = new Set(
      mockSchedule.mock.calls.map(
        (call) => (call[0].trigger.date as Date).toISOString().slice(0, 10),
      ),
    );
    // Harus ada setidaknya tanggal 2026-09-30 (hari berikutnya)
    expect(scheduledDates.has("2026-09-30")).toBe(true);
    expect(result.scheduledCount).toBeGreaterThan(0);
  });

  it("menjadwalkan slot hari ini jika isTodayTargetReached: false", async () => {
    // now = 09:00 → slot 10,12,14,16,18,20 tersedia hari ini (6 slot)
    await syncReminders(makeParams({ isTodayTargetReached: false }));
    const scheduledDates = mockSchedule.mock.calls.map(
      (call) => (call[0].trigger.date as Date).toISOString().slice(0, 10),
    );
    expect(scheduledDates).toContain("2026-09-29");
  });

  it("jumlah hari dijadwalkan sesuai formula untuk interval 1 jam", async () => {
    // startHour=8, endHour=20, interval=1 → 13 slots/hari
    // daysAhead = min(7, max(1, floor(60/13))) = min(7,4) = 4
    // now = tengah malam → semua slot di hari ini tersedia
    const result = await syncReminders(
      makeParams({
        settings: { enabled: true, startHour: 8, endHour: 20, intervalHours: 1 },
        now: new Date("2026-09-29T00:30:00"), // tengah malam
      }),
    );
    expect(result.status).toBe("scheduled");
    const scheduledDates = new Set(
      mockSchedule.mock.calls.map(
        (call) => (call[0].trigger.date as Date).toISOString().slice(0, 10),
      ),
    );
    // 4 hari (formula dengan 13 slot/hari)
    expect(scheduledDates.size).toBe(4);
  });

  it("jumlah hari dijadwalkan sesuai formula untuk interval 4 jam", async () => {
    // startHour=8, endHour=20, interval=4 → slots: 8,12,16,20 = 4 slots/hari
    // daysAhead = min(7, max(1, floor(60/4))) = min(7,15) = 7
    await syncReminders(
      makeParams({
        settings: { enabled: true, startHour: 8, endHour: 20, intervalHours: 4 },
        now: new Date("2026-09-29T00:30:00"),
      }),
    );
    const scheduledDates = new Set(
      mockSchedule.mock.calls.map(
        (call) => (call[0].trigger.date as Date).toISOString().slice(0, 10),
      ),
    );
    expect(scheduledDates.size).toBe(7);
  });

  it("tidak throw jika scheduleNotificationAsync melempar error", async () => {
    mockSchedule.mockRejectedValue(new Error("Scheduling failed"));
    await expect(syncReminders(makeParams())).resolves.not.toThrow();
    const result = await syncReminders(makeParams());
    // Status tetap scheduled (error per-slot diabaikan, count = 0)
    expect(result.status).toBe("scheduled");
  });

  it("tidak throw jika cancelAll melempar error", async () => {
    mockCancelAll.mockRejectedValue(new Error("Cancel failed"));
    await expect(syncReminders(makeParams())).resolves.not.toThrow();
  });

  it("tidak throw jika getPermissions melempar error", async () => {
    mockGetPermissions.mockRejectedValue(new Error("Permission fetch failed"));
    await expect(syncReminders(makeParams())).resolves.not.toThrow();
  });

  it("setiap notifikasi memiliki trigger.type DATE dan trigger.date berupa Date", async () => {
    // now = tengah malam → semua slot hari ini tersedia
    const result = await syncReminders(
      makeParams({ now: new Date("2026-09-29T00:30:00") }),
    );
    // Harus ada notifikasi yang terjadwal
    expect(result.scheduledCount).toBeGreaterThan(0);
    // Verifikasi bahwa semua panggilan memiliki trigger.type === 'date'
    for (const call of mockSchedule.mock.calls) {
      expect(call[0].trigger.type).toBe("date");
      expect(call[0].trigger.date).toBeInstanceOf(Date);
    }
  });

  it("teks notifikasi bervariasi (tidak semua sama)", async () => {
    // Dengan banyak slot, setidaknya ada 2 variasi teks berbeda
    await syncReminders(
      makeParams({ now: new Date("2026-09-29T00:30:00") }),
    );
    const bodies = mockSchedule.mock.calls.map(
      (call) => call[0].content.body as string,
    );
    const unique = new Set(bodies);
    expect(unique.size).toBeGreaterThan(1);
  });
});
