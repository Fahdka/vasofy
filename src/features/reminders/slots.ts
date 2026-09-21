import type { ReminderSlot } from "@/types";

/**
 * Build an array of reminder time slots within a daily window.
 *
 * @param startHour     First reminder hour (0-23)
 * @param endHour       Last possible reminder hour (0-23)
 * @param intervalHours Gap between reminders
 * @returns Sorted array of { hour, minute } slots
 */
export function buildReminderSlots(
  startHour: number,
  endHour: number,
  intervalHours: number,
): ReminderSlot[] {
  if (intervalHours <= 0) return [];
  if (startHour < 0 || startHour > 23) return [];
  if (endHour < 0 || endHour > 23) return [];
  if (startHour > endHour) return [];

  const slots: ReminderSlot[] = [];
  let hour = startHour;

  while (hour <= endHour) {
    slots.push({ hour, minute: 0 });
    hour += intervalHours;
  }

  return slots;
}

/**
 * Build a schedule of upcoming reminder dates from now.
 *
 * @param now       Current date/time
 * @param slots     Daily slots from `buildReminderSlots`
 * @param days      Number of days ahead to schedule
 * @returns Array of Date objects for upcoming reminders
 */
export function buildScheduleWindow(
  now: Date,
  slots: ReminderSlot[],
  days: number,
): Date[] {
  const schedule: Date[] = [];

  for (let d = 0; d < days; d++) {
    for (const slot of slots) {
      const dt = new Date(now);
      dt.setDate(dt.getDate() + d);
      dt.setHours(slot.hour, slot.minute, 0, 0);

      // Only include future times
      if (dt.getTime() > now.getTime()) {
        schedule.push(dt);
      }
    }
  }

  return schedule;
}
