import React, { useState, useMemo, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
} from "react-native";
import { useTabBarHeight } from "@/hooks/useTabBarHeight";
import * as Haptics from "expo-haptics";
import dayjs from "dayjs";
import { Screen } from "@/components/Screen";
import { GlassFill } from "@/components/GlassFill";
import { GlassCard } from "@/components/GlassCard";
import { QuickAddCard } from "@/components/QuickAddCard";
import { FabButton } from "@/components/FabButton";
import { Snackbar } from "@/components/Snackbar";
import { Modal } from "@/components/Modal";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { strings } from "@/constants/strings";
import { containerPresets } from "@/constants/presets";
import {
  GLASS_ML,
  CUSTOM_CONTAINER_MIN,
  CUSTOM_CONTAINER_MAX,
} from "@/constants/config";
import { useHydrationStore } from "@/store/hydrationStore";
import {
  selectTotalsByDate,
  selectTodayProgress,
  selectStreak,
} from "@/store/selectors";
import { getTodayKey, formatTodayFull, getTimePeriod } from "@/utils/date";
import type { ContainerType, WaterLog } from "@/types";
import {
  Trash2,
} from "lucide-react-native";
import { useThemeColors, colors } from "@/constants/theme";
import { GlassIcon } from "@/components/icons/GlassIcon";
import { BottleSmallIcon } from "@/components/icons/BottleSmallIcon";
import { BottleMediumIcon } from "@/components/icons/BottleMediumIcon";
import { TumblerIcon } from "@/components/icons/TumblerIcon";
import { CustomIcon } from "@/components/icons/CustomIcon";
import { TimeOfDayIcon } from "@/components/icons/TimeOfDayIcon";
import { GradientText } from "@/components/GradientText";
import { VasoMascot } from "@/components/mascot/VasoMascot";
import type { VasoState } from "@/components/mascot/VasoMascot";

export function HomeScreen({ isActive = true }: { isActive?: boolean }) {
  const { textMuted } = useThemeColors();
  const primaryColor = colors.primary[500];
  const tabBarHeight = useTabBarHeight();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const profile = useHydrationStore((s) => s.profile);
  const logs = useHydrationStore((s) => s.logs);
  const targetHistory = useHydrationStore((s) => s.targetHistory);
  const addLogStore = useHydrationStore((s) => s.addLog);
  const removeLogStore = useHydrationStore((s) => s.removeLog);
  const restoreLogStore = useHydrationStore((s) => s.restoreLog);

  const todayKey = getTodayKey();

  const totalsByDate = useMemo(() => selectTotalsByDate(logs), [logs]);
  const todayProgress = useMemo(
    () => selectTodayProgress(logs, targetHistory, todayKey),
    [logs, targetHistory, todayKey]
  );
  const streak = useMemo(
    () => selectStreak(totalsByDate, targetHistory, todayKey),
    [totalsByDate, targetHistory, todayKey]
  );

  const currentMl = todayProgress.total;
  const targetMl = todayProgress.target || profile?.dailyTarget || 2000;
  const percentage = Math.round((currentMl / targetMl) * 100);
  const currentGlasses = Math.round(currentMl / GLASS_ML);
  const totalGlasses = Math.round(targetMl / GLASS_ML);

  // Derive Vaso mascot state from today's progress percentage
  const vasoState: VasoState =
    percentage >= 70 ? "happy" : percentage >= 30 ? "neutral" : "sleepy";

  const [quickAddModalOpen, setQuickAddModalOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customAmountStr, setCustomAmountStr] = useState("250");
  const [customError, setCustomError] = useState<string | null>(null);
  const [lastRemovedLog, setLastRemovedLog] = useState<WaterLog | null>(null);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [showCelebrationModal, setShowCelebrationModal] = useState(false);

  const handleAddLog = useCallback(
    (amount: number, container: ContainerType) => {
      if (amount <= 0) return;
      const prevTotal = currentMl;
      addLogStore({ timestamp: Date.now(), amount, container });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (prevTotal < targetMl && prevTotal + amount >= targetMl) {
        setShowCelebrationModal(true);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    },
    [currentMl, targetMl, addLogStore, setShowCelebrationModal]
  );

  const handleQuickAddPress = (preset: (typeof containerPresets)[0]) => {
    setQuickAddModalOpen(false);
    if (preset.type === "custom") {
      setCustomModalOpen(true);
    } else {
      handleAddLog(preset.ml, preset.type);
    }
  };

  const handleConfirmCustom = () => {
    const parsed = parseInt(customAmountStr, 10);
    if (isNaN(parsed) || parsed < CUSTOM_CONTAINER_MIN || parsed > CUSTOM_CONTAINER_MAX) {
      setCustomError(strings.home.customError);
      return;
    }
    setCustomError(null);
    setCustomModalOpen(false);
    handleAddLog(parsed, "custom");
  };

  const handleDeleteLog = (log: WaterLog) => {
    removeLogStore(log.id);
    setLastRemovedLog(log);
    setSnackbarVisible(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleUndoDelete = () => {
    if (lastRemovedLog) {
      restoreLogStore(lastRemovedLog);
      setLastRemovedLog(null);
      setSnackbarVisible(false);
    }
  };

  const getContainerIcon = (container: ContainerType) => {
    const iconProps = { size: 20, color: primaryColor, strokeWidth: 1.6 };
    switch (container) {
      case "glass": return <GlassIcon {...iconProps} />;
      case "smallBottle": return <BottleSmallIcon {...iconProps} />;
      case "mediumBottle": return <BottleMediumIcon {...iconProps} />;
      case "tumbler": return <TumblerIcon {...iconProps} />;
      default: return <CustomIcon {...iconProps} />;
    }
  };

  const borderColor = isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)";

  const timePeriod = getTimePeriod();
  const greetingInfo = strings.home.greetings[timePeriod];
  const timeIconColor =
    timePeriod === "night"
      ? isDark
        ? colors.accent[400]
        : colors.accent[500]
      : isDark
        ? colors.primary[400]
        : colors.primary[500];

  return (
    <View style={{ flex: 1, position: "relative" }}>
      <Screen
        scrollable
        className="flex-1"
        contentContainerStyle={{ paddingBottom: tabBarHeight + 36 }}
      >
        {/* Header Greeting & Streak Badge */}
        <View className="flex-row items-center justify-between mb-6">
          <View className="flex-1 mr-2">
            {/* Top row: Line-art TimeOfDayIcon + Greeting + Gradient Name */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                flexWrap: "wrap",
                columnGap: 8,
                rowGap: 2,
              }}
            >
              <TimeOfDayIcon
                period={timePeriod}
                size={22}
                color={timeIconColor}
                strokeWidth={1.6}
              />
              <Text className="text-2xl font-sans-bold text-textPrimary dark:text-textPrimary-dark">
                {profile?.name ? `${greetingInfo.base},` : `${greetingInfo.base}!`}
              </Text>
              {profile?.name ? (
                <GradientText
                  text={`${profile.name}!`}
                  fontSize={24}
                  fontFamily="PlusJakartaSans_700Bold"
                />
              ) : null}
            </View>
            <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark mt-1">
              {formatTodayFull()}
            </Text>
          </View>

          {/* Streak Badge — simulated glass */}
          <View
            style={{
              backgroundColor: isDark
                ? "rgba(251,146,60,0.15)"
                : "rgba(251,146,60,0.12)",
              borderWidth: 1,
              borderColor: isDark
                ? "rgba(251,146,60,0.35)"
                : "rgba(251,146,60,0.40)",
              borderRadius: 99,
              paddingHorizontal: 12,
              paddingVertical: 6,
            }}
          >
            <Text className="text-sm font-sans-bold text-orange-700 dark:text-orange-300">
              {strings.home.streakBadge(streak.current)}
            </Text>
          </View>
        </View>

        {/* Hero Glass Card — Vaso mascot floats above GlassFill */}
        <GlassCard
          variant="elevated"
          useRealBlur={true}
          style={{ alignItems: "center", marginBottom: 24, paddingVertical: 24 }}
        >
          {/* Vaso mascot — state driven by today's progress; animation paused when tab inactive */}
          <VasoMascot
            state={vasoState}
            size={72}
            isActive={isActive}
            style={{ marginBottom: 4 }}
          />
          <GlassFill
            percentage={percentage}
            currentMl={currentMl}
            targetMl={targetMl}
            isActive={isActive}
          />
          <View style={{ marginTop: 16, alignItems: "center" }}>
            <Text className="text-sm font-sans-medium text-textMuted dark:text-textMuted-dark">
              {strings.home.glassEquivalent(currentGlasses, totalGlasses)}
            </Text>
            {percentage >= 100 && (
              <Text className="text-sm font-sans-bold text-success mt-1">
                {strings.home.targetReached}
              </Text>
            )}
          </View>
        </GlassCard>

        {/* Today's Log List */}
        <View className="mb-6">
          <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-3">
            {strings.home.logTitle}
          </Text>

          {todayProgress.logs.length === 0 ? (
            <GlassCard variant="subtle" useRealBlur={false}>
              {/* Omit actionLabel/onAction here so FabButton is the sole '+' trigger on HomeScreen */}
              <EmptyState
                icon={
                  <VasoMascot
                    state="sleepy"
                    size={72}
                    isActive={isActive}
                    style={{ marginBottom: 4 }}
                  />
                }
                title={strings.home.emptyLogTitle}
                subtitle={strings.home.emptyLogSubtitle}
              />
            </GlassCard>
          ) : (
            <GlassCard variant="subtle" useRealBlur={false}>
              {todayProgress.logs
                .slice()
                .reverse()
                .map((log, index, arr) => (
                  <View
                    key={log.id}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      paddingVertical: 12,
                      paddingHorizontal: 4,
                      borderBottomWidth: index < arr.length - 1 ? 1 : 0,
                      borderBottomColor: borderColor,
                    }}
                  >
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      <View
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 12,
                          backgroundColor: isDark
                            ? "rgba(6,182,212,0.15)"
                            : "rgba(6,182,212,0.10)",
                          alignItems: "center",
                          justifyContent: "center",
                          marginRight: 12,
                        }}
                      >
                        {getContainerIcon(log.container)}
                      </View>
                      <View>
                        <Text className="text-base font-sans-bold text-textPrimary dark:text-textPrimary-dark">
                          {log.amount} {strings.home.ml}
                        </Text>
                        <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark">
                          {
                            strings.containers[
                              log.container as keyof typeof strings.containers
                            ]
                          }{" "}
                          • {dayjs(log.timestamp).format("HH:mm")}
                        </Text>
                      </View>
                    </View>

                    <TouchableOpacity
                      onPress={() => handleDeleteLog(log)}
                      style={{ padding: 8 }}
                    >
                      <Trash2 size={18} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                ))}
            </GlassCard>
          )}
        </View>
      </Screen>

      {/* Floating Action Button (FAB) positioned above bottom tab bar */}
      <FabButton
        onPress={() => setQuickAddModalOpen(true)}
        style={{
          bottom: tabBarHeight + 16,
          right: 16,
        }}
      />

      {/* Quick Add Bottom Sheet Modal — Reusing QuickAddCard components */}
      <Modal
        visible={quickAddModalOpen}
        onClose={() => setQuickAddModalOpen(false)}
        title={strings.home.quickAdd}
      >
        <View style={{ paddingVertical: 8 }}>
          <View className="flex-row flex-wrap justify-between gap-y-3">
            {containerPresets.map((preset) => (
              <View key={preset.type} style={{ width: "48%" }}>
                <QuickAddCard
                  label={
                    strings.containers[
                      preset.type as keyof typeof strings.containers
                    ]
                  }
                  ml={preset.ml}
                  containerType={preset.type}
                  onPress={() => handleQuickAddPress(preset)}
                />
              </View>
            ))}
          </View>
        </View>
      </Modal>

      {/* Custom Container Input Modal */}
      <Modal
        visible={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        title={strings.home.customTitle}
      >
        <View style={{ paddingVertical: 8 }}>
          <TextInput
            value={customAmountStr}
            onChangeText={(t) => {
              setCustomAmountStr(t);
              setCustomError(null);
            }}
            keyboardType="numeric"
            placeholder={strings.home.customPlaceholder}
            placeholderTextColor={textMuted}
            autoFocus
            className="bg-background dark:bg-background-dark border border-border dark:border-border-dark rounded-xl px-4 py-3 text-lg font-sans text-textPrimary dark:text-textPrimary-dark mb-2"
          />
          {customError && (
            <Text className="text-xs text-danger font-sans mb-3">
              {customError}
            </Text>
          )}
          <Button
            title={strings.home.customConfirm}
            onPress={handleConfirmCustom}
            size="lg"
            style={{ width: "100%", marginTop: 8 }}
          />
        </View>
      </Modal>

      {/* Target Reached Celebration Modal */}
      <Modal
        visible={showCelebrationModal}
        onClose={() => setShowCelebrationModal(false)}
        title={strings.home.celebrationTitle}
      >
        {/* Asymmetric hero layout: Vaso + text side-by-side for a fresher feel */}
        <View style={{ flexDirection: "row", alignItems: "flex-start", paddingVertical: 12, marginBottom: 12 }}>
          <VasoMascot
            state="celebrating"
            size={80}
            isActive={showCelebrationModal}
            style={{ marginRight: 16, flexShrink: 0 }}
          />
          <View style={{ flex: 1, paddingTop: 4 }}>
            <Text
              className="text-base font-sans-bold text-textPrimary dark:text-textPrimary-dark mb-2"
              style={{ lineHeight: 22 }}
            >
              {strings.home.celebrationHeadline}
            </Text>
            <Text className="text-sm font-sans text-textMuted dark:text-textMuted-dark" style={{ lineHeight: 20 }}>
              {strings.home.celebrationText}
            </Text>
          </View>
        </View>
        <Button
          title={strings.common.ok}
          onPress={() => setShowCelebrationModal(false)}
          style={{ width: "100%" }}
        />
      </Modal>

      {/* Undo Delete Snackbar */}
      <Snackbar
        visible={snackbarVisible}
        message={
          lastRemovedLog ? strings.home.logDeleted(lastRemovedLog.amount) : ""
        }
        undoLabel={strings.common.undo}
        onUndo={handleUndoDelete}
        onDismiss={() => setSnackbarVisible(false)}
      />
    </View>
  );
}
