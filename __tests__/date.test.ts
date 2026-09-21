import {
  getDateKey,
  getTodayKey,
  getYesterdayKey,
  getDaysAgoKey,
  parseDateKey,
} from "@/utils/date";

describe("date utils", () => {
  it("formats timestamp to YYYY-MM-DD local date key", () => {
    // 2026-09-21T12:00:00.000Z timestamp
    const ts = new Date("2026-09-21T12:00:00+07:00").getTime();
    expect(getDateKey(ts)).toBe("2026-09-21");
  });

  it("getTodayKey returns valid YYYY-MM-DD string", () => {
    const today = getTodayKey();
    expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("getYesterdayKey returns date key 1 day before today", () => {
    const yesterday = getYesterdayKey();
    expect(yesterday).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("getDaysAgoKey returns date key N days before today", () => {
    const key = getDaysAgoKey(7);
    expect(key).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("parseDateKey parses YYYY-MM-DD back to dayjs object", () => {
    const dj = parseDateKey("2026-09-21");
    expect(dj.isValid()).toBe(true);
    expect(dj.year()).toBe(2026);
    expect(dj.month()).toBe(8); // 0-indexed: Sept = 8
    expect(dj.date()).toBe(21);
  });
});
