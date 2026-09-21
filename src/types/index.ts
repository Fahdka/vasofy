// ─── User Profile ───────────────────────────────────────────────

export type Gender = "male" | "female";

export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "veryActive";

export interface UserProfile {
  /** Optional display name, max 30 characters */
  name?: string;
  weight: number; // kg
  gender: Gender;
  activity: ActivityLevel;
  dailyTarget: number; // ml (computed or overridden)
}

// ─── Water Logging ──────────────────────────────────────────────

export type ContainerType =
  | "glass"
  | "smallBottle"
  | "mediumBottle"
  | "tumbler"
  | "custom";

export interface WaterLog {
  id: string;
  timestamp: number; // epoch ms
  amount: number; // ml
  container: ContainerType;
}

// ─── Daily Progress ─────────────────────────────────────────────

export interface DailyProgress {
  dateKey: string; // YYYY-MM-DD
  logs: WaterLog[];
  total: number; // sum of logs amounts
  target: number; // ml target for this day
}

// ─── Reminders ──────────────────────────────────────────────────

export interface ReminderSetting {
  enabled: boolean;
  startHour: number; // 0-23
  endHour: number; // 0-23
  intervalHours: number;
}

export interface ReminderSlot {
  hour: number;
  minute: number;
}

// ─── Achievements / Badges ──────────────────────────────────────

export type BadgeId =
  | "firstDrop"
  | "hydrated"
  | "streakStarter"
  | "weekWarrior"
  | "monthMaster"
  | "overachiever";

export interface Badge {
  id: BadgeId;
  unlocked: boolean;
  unlockedAt?: number; // epoch ms
}

// ─── Statistics ─────────────────────────────────────────────────

export interface StreakResult {
  current: number;
  longest: number;
}

export interface StatsSnapshot {
  avg7: number;
  avg30: number;
  daysAchievedThisMonth: number;
  bestDayMl: number;
  bestDayKey: string | null;
}

// ─── Badge Evaluation ───────────────────────────────────────────

export interface BadgeEvalState {
  /** Total logs ever recorded */
  totalLogs: number;
  /** Number of days where target was met */
  daysTargetMet: number;
  /** Current streak length */
  currentStreak: number;
  /** Longest streak length */
  longestStreak: number;
  /** Highest single-day percentage (total / target × 100) */
  bestDayPercent: number;
}
