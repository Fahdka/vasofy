/** App-wide configuration constants */

/** Standard glass volume in milliliters */
export const GLASS_ML = 200;

/** Weight validation range in kg */
export const WEIGHT_MIN = 20;
export const WEIGHT_MAX = 300;

/** Daily target clamp range in ml */
export const TARGET_MIN = 1000;
export const TARGET_MAX = 5000;

/** Custom container range in ml */
export const CUSTOM_CONTAINER_MIN = 1;
export const CUSTOM_CONTAINER_MAX = 3000;

/** Base formula: 30ml per kg body weight */
export const ML_PER_KG = 30;

/** Gender bonus in ml */
export const GENDER_BONUS = {
  male: 300,
  female: 0,
} as const;

/** Activity level multiplier bonuses (added to base) */
export const ACTIVITY_BONUS: Record<string, number> = {
  sedentary: 0,
  light: 200,
  moderate: 400,
  active: 600,
  veryActive: 800,
};

/** Reminder defaults */
export const REMINDER_DEFAULTS = {
  startHour: 8,
  endHour: 20,
  intervalHours: 2,
} as const;

/** Snackbar auto-dismiss duration in ms */
export const SNACKBAR_DURATION = 5000;

/** Badge IDs */
export const BADGE_IDS = [
  "firstDrop",
  "hydrated",
  "streakStarter",
  "weekWarrior",
  "monthMaster",
  "overachiever",
] as const;

/** Zustand store version for migration */
export const STORE_VERSION = 1;

/** Optional name field max length */
export const NAME_MAX_LENGTH = 30;
