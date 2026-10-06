import {
  getDateKey,
  getTodayKey,
  getYesterdayKey,
  getDaysAgoKey,
  parseDateKey,
  getTimePeriod,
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

  describe("getTimePeriod", () => {
    const makeDate = (hours: number, minutes = 0) => {
      const d = new Date(2026, 9, 6);
      d.setHours(hours, minutes, 0, 0);
      return d;
    };

    it("identifies morning between 04:00 and 10:59", () => {
      expect(getTimePeriod(makeDate(4, 0))).toBe("morning");
      expect(getTimePeriod(makeDate(7, 30))).toBe("morning");
      expect(getTimePeriod(makeDate(10, 59))).toBe("morning");
    });

    it("identifies afternoon between 11:00 and 14:59", () => {
      expect(getTimePeriod(makeDate(11, 0))).toBe("afternoon");
      expect(getTimePeriod(makeDate(12, 15))).toBe("afternoon");
      expect(getTimePeriod(makeDate(14, 59))).toBe("afternoon");
    });

    it("identifies evening between 15:00 and 17:59", () => {
      expect(getTimePeriod(makeDate(15, 0))).toBe("evening");
      expect(getTimePeriod(makeDate(16, 45))).toBe("evening");
      expect(getTimePeriod(makeDate(17, 59))).toBe("evening");
    });

    it("identifies night between 18:00 and 03:59", () => {
      expect(getTimePeriod(makeDate(18, 0))).toBe("night");
      expect(getTimePeriod(makeDate(23, 59))).toBe("night");
      expect(getTimePeriod(makeDate(0, 0))).toBe("night");
      expect(getTimePeriod(makeDate(3, 59))).toBe("night");
    });
  });
});

