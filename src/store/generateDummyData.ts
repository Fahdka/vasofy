import dayjs from "dayjs";
import type { UserProfile, WaterLog, ContainerType } from "@/types";
import { containerPresets } from "@/constants/presets";

/** Simple seedable PRNG (Linear Congruential Generator) */
function createPRNG(seed: number) {
  let state = seed;
  return function nextFloat() {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

export interface DummyDataResult {
  logs: WaterLog[];
  targetHistory: Record<string, number>;
}

/**
 * Generate 30 days of realistic past hydration logs and target history (up to YESTERDAY).
 * Today is excluded so today's real progress remains intact.
 * Uses a fixed seed PRNG so output is deterministic.
 *
 * @param todayKey Current date key (YYYY-MM-DD)
 * @param profile User profile to base targets and intake volume around
 */
export function generateDummyData(
  todayKey: string,
  profile: UserProfile,
): DummyDataResult {
  const prng = createPRNG(123456789);
  const today = dayjs(todayKey, "YYYY-MM-DD");
  const target = profile.dailyTarget;

  const logs: WaterLog[] = [];
  const targetHistory: Record<string, number> = {};

  // Standard container options with positive ml
  const validPresets = containerPresets.filter((p) => p.ml > 0);

  // Generate for the past 30 days (1 to 30 days ago)
  for (let daysAgo = 30; daysAgo >= 1; daysAgo--) {
    const date = today.subtract(daysAgo, "day");
    const dateKey = date.format("YYYY-MM-DD");

    // Target history snapshot for this day
    targetHistory[dateKey] = target;

    // ~80% of days meet or exceed target, ~20% underachieve
    const isTargetMetDay = prng() > 0.2;
    const maxPercent = isTargetMetDay
      ? 1 + prng() * 0.35 // 100% to 135%
      : 0.3 + prng() * 0.5; // 30% to 80%
    const dayTargetGoal = target * maxPercent;

    let accumulatedMl = 0;
    // Log entries throughout the day (between 07:00 and 21:00 local time)
    let currentHour = 7 + Math.floor(prng() * 2); // Start around 07:00-08:00

    while (accumulatedMl < dayTargetGoal && currentHour <= 21) {
      const maxAllowed = isTargetMetDay
        ? target * 1.35 - accumulatedMl
        : dayTargetGoal - accumulatedMl;
      const suitablePresets = validPresets.filter((p) => p.ml <= maxAllowed);
      if (
        isTargetMetDay &&
        suitablePresets.length === 0 &&
        accumulatedMl >= target
      ) {
        break;
      }
      const pool = suitablePresets.length > 0 ? suitablePresets : validPresets;
      const preset = pool[Math.floor(prng() * pool.length)];
      const minute = Math.floor(prng() * 60);

      const timestamp = date
        .hour(currentHour)
        .minute(minute)
        .second(0)
        .millisecond(0)
        .valueOf();

      const logId = `dummy-${dateKey}-${currentHour}${minute}-${Math.floor(
        prng() * 10000,
      )}`;

      logs.push({
        id: logId,
        timestamp,
        amount: preset.ml,
        container: preset.type as ContainerType,
      });

      accumulatedMl += preset.ml;
      currentHour += 2 + Math.floor(prng() * 2); // Step 2-3 hours
    }
  }

  // Sort logs chronologically
  logs.sort((a, b) => a.timestamp - b.timestamp);

  return { logs, targetHistory };
}
