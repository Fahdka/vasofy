import dayjs from "dayjs";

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
