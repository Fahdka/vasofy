import type { Gender, ActivityLevel } from "@/types";
import {
  ML_PER_KG,
  GENDER_BONUS,
  ACTIVITY_BONUS,
  WEIGHT_MIN,
  WEIGHT_MAX,
  TARGET_MIN,
  TARGET_MAX,
} from "@/constants/config";

/**
 * Calculate recommended daily water intake.
 *
 * Formula: (weight × 30ml) + gender_bonus + activity_bonus
 * Clamped to [1000, 5000] ml.
 *
 * @throws {Error} if weight is outside [20, 300]
 */
export function calculateWaterTarget(
  weight: number,
  activity: ActivityLevel,
  gender: Gender,
): number {
  if (weight < WEIGHT_MIN || weight > WEIGHT_MAX) {
    throw new Error(
      `Weight must be between ${WEIGHT_MIN} and ${WEIGHT_MAX} kg`,
    );
  }

  const base = weight * ML_PER_KG;
  const genderBonus = GENDER_BONUS[gender];
  const activityBonus = ACTIVITY_BONUS[activity] ?? 0;

  const raw = base + genderBonus + activityBonus;

  return Math.round(Math.min(TARGET_MAX, Math.max(TARGET_MIN, raw)));
}
