import dayjs from "dayjs";
import "dayjs/locale/id";

// Set locale to Indonesian globally
dayjs.locale("id");

/**
 * Get a YYYY-MM-DD key for the given timestamp (local time).
 */
export function getDateKey(timestamp: number): string {
  return dayjs(timestamp).format("YYYY-MM-DD");
}

/**
 * Get today's date key in local time.
 */
export function getTodayKey(): string {
  return dayjs().format("YYYY-MM-DD");
}

/**
 * Get yesterday's date key in local time.
 */
export function getYesterdayKey(): string {
  return dayjs().subtract(1, "day").format("YYYY-MM-DD");
}

/**
 * Get the date key N days before today.
 */
export function getDaysAgoKey(n: number): string {
  return dayjs().subtract(n, "day").format("YYYY-MM-DD");
}

/**
 * Get the first day of the current month.
 */
export function getMonthStartKey(): string {
  return dayjs().startOf("month").format("YYYY-MM-DD");
}

/**
 * Get the number of days in the current month.
 */
export function getDaysInCurrentMonth(): number {
  return dayjs().daysInMonth();
}

/**
 * Parse a date key back to a dayjs instance (start of day, local).
 */
export function parseDateKey(key: string) {
  return dayjs(key, "YYYY-MM-DD");
}

/**
 * Format today as a full Indonesian date string.
 * Example: "Senin, 21 September 2026"
 */
export function formatTodayFull(): string {
  return dayjs().format("dddd, D MMMM YYYY");
}

/**
 * Format a dateKey as a short day label.
 * For 7-day view: "Sen" (first 3 chars of day name)
 * For 30-day view: "1/9" (day/month)
 */
export function formatDateLabel(dateKey: string, mode: "7d" | "30d"): string {
  const d = dayjs(dateKey, "YYYY-MM-DD");
  if (mode === "7d") {
    return d.format("ddd"); // locale-aware short day
  }
  return `${d.date()}/${d.month() + 1}`;
}

/**
 * Format an hour as HH:00 string.
 */
export function formatHour(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}
