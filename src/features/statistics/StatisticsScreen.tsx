import React, { useState, useMemo } from "react";
import { View, Text } from "react-native";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import dayjs from "dayjs";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
import { SegmentedControl } from "@/components/SegmentedControl";
import { WaterBarChart, type BarChartItem } from "./WaterBarChart";
import { useHydrationStore } from "@/store/hydrationStore";
import {
  selectTotalsByDate,
  selectStreak,
  selectStats,
} from "@/store/selectors";
import { getTodayKey, formatDateLabel } from "@/utils/date";
import { strings } from "@/constants/strings";
import { BADGE_IDS } from "@/constants/config";
import type { BadgeId } from "@/types";
import {
  Flame,
  Trophy,
  Award,
  Calendar,
  Lock,
  CheckCircle2,
} from "lucide-react-native";
import { useThemeColors, colors } from "@/constants/theme";

export function StatisticsScreen() {
  const { textMuted } = useThemeColors();
  const primaryColor = colors.primary[500];
  const tabBarHeight = useBottomTabBarHeight();

  const logs = useHydrationStore((s) => s.logs);
  const targetHistory = useHydrationStore((s) => s.targetHistory);
  const unlockedBadges = useHydrationStore((s) => s.unlockedBadges);
  const profile = useHydrationStore((s) => s.profile);

  const [mode, setMode] = useState<"7d" | "30d">("7d");

  const todayKey = getTodayKey();

  // Pure selectors with useMemo
  const totalsByDate = useMemo(() => selectTotalsByDate(logs), [logs]);
  const streak = useMemo(
    () => selectStreak(totalsByDate, targetHistory, todayKey),
    [totalsByDate, targetHistory, todayKey],
  );
  const stats = useMemo(
    () => selectStats(totalsByDate, targetHistory, todayKey),
    [totalsByDate, targetHistory, todayKey],
  );

  // Build chart dataset for 7d or 30d
  const chartData = useMemo<BarChartItem[]>(() => {
    const days = mode === "7d" ? 7 : 30;
    const result: BarChartItem[] = [];
    const today = dayjs(todayKey, "YYYY-MM-DD");

    for (let i = days - 1; i >= 0; i--) {
      const date = today.subtract(i, "day");
      const key = date.format("YYYY-MM-DD");
      const total = totalsByDate[key] ?? 0;
      const target =
        targetHistory[key] ?? profile?.dailyTarget ?? 2000;
      const label = formatDateLabel(key, mode);

      result.push({ dateKey: key, total, target, label });
    }

    return result;
  }, [mode, todayKey, totalsByDate, targetHistory, profile]);

  const daysInMonth = dayjs(todayKey).daysInMonth();

  return (
    <Screen
      scrollable
      className="flex-1"
      contentContainerStyle={{ paddingBottom: tabBarHeight + 24 }}
    >
      <Text className="text-2xl font-sans-bold text-textPrimary dark:text-textPrimary-dark mb-4">
        {strings.statistics.title}
      </Text>

      {/* Toggle 7 / 30 Hari */}
      <View className="mb-4">
        <SegmentedControl
          segments={[
            { label: strings.statistics.toggle7, value: "7d" },
            { label: strings.statistics.toggle30, value: "30d" },
          ]}
          selected={mode}
          onSelect={(val) => setMode(val as "7d" | "30d")}
        />
      </View>

      {/* Bar Chart Card */}
      <Card className="mb-6 p-4">
        <Text className="text-base font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-4">
          {mode === "7d"
            ? strings.statistics.weeklyAvg
            : strings.statistics.monthlyAvg}
        </Text>
        <WaterBarChart data={chartData} mode={mode} height={210} />
      </Card>

      {/* Stats Summary Cards Grid */}
      <View className="mb-6 gap-3">
        {/* Row 1: Averages */}
        <View className="flex-row gap-3">
          <Card className="flex-1 p-4">
            <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark mb-1">
              Rata-rata Harian ({mode === "7d" ? "7 hr" : "30 hr"})
            </Text>
            <Text className="text-2xl font-sans-bold text-textPrimary dark:text-textPrimary-dark">
              {mode === "7d" ? stats.avg7 : stats.avg30} {strings.home.ml}
            </Text>
            <Text className="text-[10px] font-sans text-textMuted dark:text-textMuted-dark mt-1">
              {strings.statistics.avgNote}
            </Text>
          </Card>

          <Card className="flex-1 p-4 justify-between">
            <View className="flex-row items-center justify-between">
              <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark">
                {strings.statistics.thisMonth}
              </Text>
              <Calendar size={18} color={primaryColor} />
            </View>
            <View>
              <Text className="text-2xl font-sans-bold text-textPrimary dark:text-textPrimary-dark mt-2">
                {stats.daysAchievedThisMonth} / {daysInMonth}
              </Text>
              <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark">
                Hari target tercapai
              </Text>
            </View>
          </Card>
        </View>

        {/* Row 2: Streak & Best Day */}
        <View className="flex-row gap-3">
          <Card className="flex-1 p-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark">
                Streak
              </Text>
              <Flame size={18} color="#F97316" />
            </View>
            <Text className="text-xl font-sans-bold text-textPrimary dark:text-textPrimary-dark">
              {streak.current} {strings.statistics.day}
            </Text>
            <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark mt-0.5">
              Rekor: {streak.longest} {strings.statistics.day}
            </Text>
          </Card>

          <Card className="flex-1 p-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark">
                {strings.statistics.bestDay}
              </Text>
              <Trophy size={18} color="#EAB308" />
            </View>
            <Text className="text-xl font-sans-bold text-textPrimary dark:text-textPrimary-dark">
              {stats.bestDayMl} {strings.home.ml}
            </Text>
            <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark mt-0.5">
              {stats.bestDayKey
                ? dayjs(stats.bestDayKey).format("D MMM YYYY")
                : "-"}
            </Text>
          </Card>
        </View>
      </View>

      {/* Badges Collection Grid */}
      <View className="mb-6">
        <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-3">
          {strings.statistics.badgesTitle}
        </Text>

        <View className="flex-row flex-wrap justify-between gap-y-3">
          {BADGE_IDS.map((badgeId: BadgeId) => {
            const isUnlocked = !!unlockedBadges[badgeId];
            const title =
              strings.achievements[
                badgeId as keyof typeof strings.achievements
              ] as string;
            const desc =
              strings.achievements[
                `${badgeId}Desc` as keyof typeof strings.achievements
              ] as string;

            return (
              <View key={badgeId} style={{ width: "48%" }}>
                <Card
                  className={`p-3 h-32 justify-between ${
                    isUnlocked
                      ? "bg-primary-50/50 dark:bg-primary-950/40 border-primary-200 dark:border-primary-800"
                      : "opacity-60"
                  }`}
                >
                  <View className="flex-row items-center justify-between">
                    <View
                      className={`w-8 h-8 rounded-full items-center justify-center ${
                        isUnlocked
                          ? "bg-primary-100 dark:bg-primary-900"
                          : "bg-gray-200 dark:bg-gray-800"
                      }`}
                    >
                      {isUnlocked ? (
                        <Award size={18} color={primaryColor} />
                      ) : (
                        <Lock size={16} color={textMuted} />
                      )}
                    </View>
                    {isUnlocked && (
                      <CheckCircle2 size={16} color="#10B981" />
                    )}
                  </View>

                  <View>
                    <Text className="text-sm font-sans-bold text-textPrimary dark:text-textPrimary-dark">
                      {title}
                    </Text>
                    <Text
                      className="text-[11px] font-sans text-textMuted dark:text-textMuted-dark mt-0.5"
                      numberOfLines={2}
                    >
                      {desc}
                    </Text>
                  </View>
                </Card>
              </View>
            );
          })}
        </View>
      </View>
    </Screen>
  );
}
