import { buildReminderSlots, buildScheduleWindow } from "@/features/reminders/slots";

describe("reminder slots", () => {
  describe("buildReminderSlots", () => {
    it("generates slots between startHour and endHour at regular interval", () => {
      const slots = buildReminderSlots(8, 20, 4);
      expect(slots).toEqual([
        { hour: 8, minute: 0 },
        { hour: 12, minute: 0 },
        { hour: 16, minute: 0 },
        { hour: 20, minute: 0 },
      ]);
    });

    it("returns empty array for invalid inputs", () => {
      expect(buildReminderSlots(22, 8, 2)).toEqual([]); // start > end
      expect(buildReminderSlots(8, 20, 0)).toEqual([]); // interval <= 0
      expect(buildReminderSlots(-1, 20, 2)).toEqual([]); // start < 0
      expect(buildReminderSlots(8, 25, 2)).toEqual([]); // end > 23
    });
  });

  describe("buildScheduleWindow", () => {
    it("filters out past slots on current day and includes future slots for requested days", () => {
      // Suppose now is 2026-09-21 10:30:00
      const now = new Date("2026-09-21T10:30:00");
      const slots = [
        { hour: 8, minute: 0 },
        { hour: 12, minute: 0 },
        { hour: 16, minute: 0 },
      ];

      const schedule = buildScheduleWindow(now, slots, 2);

      // Day 1: 12:00, 16:00 (8:00 is past)
      // Day 2: 8:00, 12:00, 16:00
      expect(schedule).toHaveLength(5);
      expect(schedule[0].getHours()).toBe(12);
      expect(schedule[1].getHours()).toBe(16);
      expect(schedule[2].getHours()).toBe(8);
    });
  });
});
