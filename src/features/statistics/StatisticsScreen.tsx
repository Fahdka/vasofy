import React, { useState, useMemo } from "react";
import { View, Text, useColorScheme } from "react-native";
import { useTabBarHeight } from "@/hooks/useTabBarHeight";
import dayjs from "dayjs";
import { Screen } from "@/components/Screen";
import { GlassCard } from "@/components/GlassCard";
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
  const tabBarHeight = useTabBarHeight();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const logs = useHydrationStore((s) => s.logs);
  const targetHistory = useHydrationStore((s) => s.targetHistory);
  const unlockedBadges = useHydrationStore((s) => s.unlockedBadges);
  const profile = useHydrationStore((s) => s.profile);

  const [mode, setMode] = useState<"7d" | "30d">("7d");
  const todayKey = getTodayKey();

  const totalsByDate = useMemo(() => selectTotalsByDate(logs), [logs]);
  const streak = useMemo(
    () => selectStreak(totalsByDate, targetHistory, todayKey),
    [totalsByDate, targetHistory, todayKey]
  );
  const stats = useMemo(
    () => selectStats(totalsByDate, targetHistory, todayKey),
    [totalsByDate, targetHistory, todayKey]
  );

  const chartData = useMemo<BarChartItem[]>(() => {
    const days = mode === "7d" ? 7 : 30;
    const result: BarChartItem[] = [];
    const today = dayjs(todayKey, "YYYY-MM-DD");
    for (let i = days - 1; i >= 0; i--) {
      const date = today.subtract(i, "day");
      const key = date.format("YYYY-MM-DD");
      const total = totalsByDate[key] ?? 0;
      const target = targetHistory[key] ?? profile?.dailyTarget ?? 2000;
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

      {/* Toggle 7 / 30 Days */}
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

      {/* Chart Card — simulated glass (chart is complex enough, no extra blur) */}
      <GlassCard variant="default" useRealBlur={false} style={{ marginBottom: 16 }}>
        <Text className="text-base font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-4">
          {mode === "7d"
            ? strings.statistics.weeklyAvg
            : strings.statistics.monthlyAvg}
        </Text>
        <WaterBarChart data={chartData} mode={mode} height={210} />
      </GlassCard>

      {/* ── BENTO GRID ── */}

      {/* Row 1: Streak Hero — full width, taller, real blur (it's the hero/fixed element) */}
      <GlassCard
        variant="elevated"
        useRealBlur={true}
        style={{ marginBottom: 12 }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View style={{ flex: 1 }}>
            {/* Scrim label for contrast — always readable regardless of blur backdrop */}
            <View
              style={{
                backgroundColor: isDark
                  ? "rgba(249,115,22,0.20)"
                  : "rgba(249,115,22,0.14)",
                borderRadius: 8,
                paddingHorizontal: 8,
                paddingVertical: 3,
                alignSelf: "flex-start",
                marginBottom: 6,
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "700",
                  color: isDark ? "#fb923c" : "#9a3412",
                  textTransform: "uppercase",
                  letterSpacing: 0.8,
                }}
              >
                Streak aktif
              </Text>
            </View>

            {/* Scrim behind the large streak number for guaranteed contrast on BlurView */}
            <View
              style={{
                backgroundColor: isDark
                  ? "rgba(15,23,42,0.40)"
                  : "rgba(255,255,255,0.55)",
                borderRadius: 12,
                paddingHorizontal: 10,
                paddingVertical: 4,
                alignSelf: "flex-start",
                marginBottom: 4,
              }}
            >
              <Text
                style={{
                  fontSize: 52,
                  fontWeight: "800",
                  color: isDark ? "#fdba74" : "#c2410c",
                  lineHeight: 58,
                }}
              >
                {streak.current}
              </Text>
            </View>

            <Text
              style={{
                fontSize: 13,
                fontWeight: "400",
                color: isDark ? "rgba(203,213,225,0.85)" : "rgba(71,85,105,0.90)",
                marginTop: 2,
              }}
            >
              {strings.statistics.day} berturut-turut
            </Text>
            <Text
              style={{
                fontSize: 11,
                fontWeight: "400",
                color: isDark ? "rgba(148,163,184,0.80)" : "rgba(100,116,139,0.85)",
                marginTop: 4,
              }}
            >
              🏆 Rekor terbaik: {streak.longest} {strings.statistics.day}
            </Text>
          </View>

          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 24,
              backgroundColor: isDark
                ? "rgba(249,115,22,0.18)"
                : "rgba(249,115,22,0.12)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Flame size={38} color="#F97316" />
          </View>
        </View>
      </GlassCard>

      {/* Row 2: Average + Monthly — two medium bento items */}
      <View style={{ flexDirection: "row", gap: 12, marginBottom: 12 }}>
        {/* Daily Average — slightly wider */}
        <GlassCard variant="default" useRealBlur={false} style={{ flex: 6 }}>
          <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark mb-1">
            Rata-rata Harian ({mode === "7d" ? "7hr" : "30hr"})
          </Text>
          <Text className="text-2xl font-sans-bold text-textPrimary dark:text-textPrimary-dark">
            {mode === "7d" ? stats.avg7 : stats.avg30}
          </Text>
          <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark">
            {strings.home.ml}
          </Text>
          <Text className="text-[10px] font-sans text-textMuted dark:text-textMuted-dark mt-1">
            {strings.statistics.avgNote}
          </Text>
        </GlassCard>

        {/* Monthly Target */}
        <GlassCard variant="default" useRealBlur={false} style={{ flex: 5 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark">
              {strings.statistics.thisMonth}
            </Text>
            <Calendar size={16} color={primaryColor} />
          </View>
          <Text className="text-xl font-sans-bold text-textPrimary dark:text-textPrimary-dark mt-2">
            {stats.daysAchievedThisMonth}
            <Text className="text-base font-sans text-textMuted dark:text-textMuted-dark">
              /{daysInMonth}
            </Text>
          </Text>
          <Text className="text-[10px] font-sans text-textMuted dark:text-textMuted-dark mt-1">
            Hari target tercapai
          </Text>
        </GlassCard>
      </View>

      {/* Row 3: Best Day — compact, single row */}
      <GlassCard variant="subtle" useRealBlur={false} style={{ marginBottom: 20 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 12,
                backgroundColor: isDark
                  ? "rgba(234,179,8,0.18)"
                  : "rgba(234,179,8,0.12)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Trophy size={18} color="#EAB308" />
            </View>
            <View>
              <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark">
                {strings.statistics.bestDay}
              </Text>
              <Text className="text-base font-sans-bold text-textPrimary dark:text-textPrimary-dark">
                {stats.bestDayMl} {strings.home.ml}
              </Text>
            </View>
          </View>
          <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark">
            {stats.bestDayKey ? dayjs(stats.bestDayKey).format("D MMM YYYY") : "-"}
          </Text>
        </View>
      </GlassCard>

      {/* Badges Collection */}
      <View style={{ marginBottom: 24 }}>
        <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-3">
          {strings.statistics.badgesTitle}
        </Text>

        {/* Render badge pairs in explicit rows to prevent flex-wrap gap bugs */}
        {(() => {
          const rows: BadgeId[][] = [];
          for (let i = 0; i < BADGE_IDS.length; i += 2) {
            rows.push(BADGE_IDS.slice(i, i + 2) as BadgeId[]);
          }
          return rows.map((row, rowIdx) => (
            <View
              key={rowIdx}
              style={{ flexDirection: "row", gap: 12, marginBottom: 12 }}
            >
              {row.map((badgeId) => {
                const isUnlocked = !!unlockedBadges[badgeId];
                const title = strings.achievements[
                  badgeId as keyof typeof strings.achievements
                ] as string;
                const desc = strings.achievements[
                  `${badgeId}Desc` as keyof typeof strings.achievements
                ] as string;

                return (
                  <View key={badgeId} style={{ flex: 1 }}>
                    <GlassCard
                      variant={isUnlocked ? "default" : "subtle"}
                      useRealBlur={false}
                      style={{ flex: 1 }}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "space-between",
                          marginBottom: 12,
                        }}
                      >
                        <View
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 12,
                            backgroundColor: isUnlocked
                              ? isDark
                                ? "rgba(6,182,212,0.20)"
                                : "rgba(6,182,212,0.14)"
                              : isDark
                              ? "rgba(100,116,139,0.20)"
                              : "rgba(100,116,139,0.12)",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          {isUnlocked ? (
                            <Award size={18} color={primaryColor} />
                          ) : (
                            <Lock size={16} color={textMuted} />
                          )}
                        </View>
                        {isUnlocked && <CheckCircle2 size={16} color="#10B981" />}
                      </View>

                      <Text
                        className="text-sm font-sans-bold text-textPrimary dark:text-textPrimary-dark"
                        style={{ opacity: isUnlocked ? 1 : 0.55 }}
                        numberOfLines={2}
                      >
                        {title}
                      </Text>
                      <Text
                        className="text-[11px] font-sans text-textMuted dark:text-textMuted-dark mt-1"
                        numberOfLines={3}
                        style={{ opacity: isUnlocked ? 1 : 0.45 }}
                      >
                        {desc}
                      </Text>
                    </GlassCard>
                  </View>
                );
              })}
              {/* If odd number of badges, fill last slot with empty spacer */}
              {row.length < 2 && <View style={{ flex: 1 }} />}
            </View>
          ));
        })()}
      </View>
    </Screen>
  );
}
