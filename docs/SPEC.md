# Vasofy — Functional & Technical Specification

## Overview
Vasofy is an offline-first water tracking and hydration companion mobile application built with React Native (Expo).

---

## 1. Water Intake Formula & Target Calculation

`calculateWaterTarget(weight: number, activity: ActivityLevel, gender: Gender): number`

### Parameters & Constants
- `ML_PER_KG`: `30` ml/kg
- `GENDER_BONUS`:
  - `male`: `+300` ml
  - `female`: `0` ml
- `ACTIVITY_BONUS`:
  - `sedentary`: `0` ml
  - `light`: `+200` ml
  - `moderate`: `+400` ml
  - `active`: `+600` ml
  - `veryActive`: `+800` ml
- **Valid Weight Range**: `20` kg – `300` kg
- **Target Clamp Range**: `1000` ml – `5000` ml

### Formula
$$\text{Raw Target} = (\text{weight} \times 30) + \text{Gender Bonus} + \text{Activity Bonus}$$
$$\text{Daily Target} = \min(5000, \max(1000, \text{Math.round}(\text{Raw Target})))$$

---

## 2. Container Presets & Custom Volume

- **Gelas**: `200` ml (`GLASS_ML`)
- **Botol Kecil**: `330` ml
- **Botol Sedang**: `600` ml
- **Tumbler**: `1000` ml
- **Wadah Kustom**: Range `1` ml – `3000` ml (`CUSTOM_CONTAINER_MIN` – `CUSTOM_CONTAINER_MAX`)

---

## 3. Streak Calculation Rules

`calculateStreak(totalsByDate: Record<string, number>, targetsByDate: Record<string, number>, todayKey: string): StreakResult`

- A day is counted as **met** if $\text{total} \ge \text{target}$.
- **Current Streak**:
  - If today's target is already met, count consecutive met days backward starting from today.
  - If today's target is **not yet met**, count consecutive met days backward starting from **yesterday** (today is in progress and does not break streak).
- **Longest Streak**: Maximum consecutive met days achieved in recorded history.

---

## 4. Achievement Badges

`evaluateBadges(state: BadgeEvalState): BadgeId[]`

| Badge ID | Label | Condition |
|---|---|---|
| `firstDrop` | Tetes Pertama | Total logged entries $> 0$ |
| `hydrated` | Terhidrasi | Days target met $\ge 1$ |
| `streakStarter` | Awal Streak | Longest streak $\ge 3$ days |
| `weekWarrior` | Pejuang Mingguan | Longest streak $\ge 7$ days |
| `monthMaster` | Master Bulanan | Longest streak $\ge 30$ days |
| `overachiever` | Melebihi Ekspektasi | Best single day intake $\ge 150\%$ of target |

---

## 5. Reminder Slot Scheduling

`buildReminderSlots(startHour: number, endHour: number, intervalHours: number): ReminderSlot[]`

- Generates hourly slots from `startHour` to `endHour` stepping by `intervalHours`.
- Default settings: `startHour: 7` (07:00), `endHour: 21` (21:00), `intervalHours: 2`.

---

## 6. Local Time Handling & Date Keys

- Date format key: `YYYY-MM-DD` evaluated in local timezone (`Asia/Jakarta` standard setup).
- Helpers in `src/utils/date.ts`: `getDateKey`, `getTodayKey`, `getYesterdayKey`, `getDaysAgoKey`, `getMonthStartKey`.
