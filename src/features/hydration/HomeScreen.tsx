import React, { useState, useMemo, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import * as Haptics from "expo-haptics";
import dayjs from "dayjs";
import { Screen } from "@/components/Screen";
import { GlassFill } from "@/components/GlassFill";
import { QuickAddCard } from "@/components/QuickAddCard";
import { Card } from "@/components/Card";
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
import { getTodayKey, formatTodayFull } from "@/utils/date";
import type { ContainerType, WaterLog } from "@/types";
import {
  Trash2,
  Droplet,
  Droplets,
  GlassWater,
  Sparkles,
  CupSoda,
} from "lucide-react-native";
import { useThemeColors, colors } from "@/constants/theme";

export function HomeScreen() {
  const { textMuted } = useThemeColors();
  const primaryColor = colors.primary[500];
  const tabBarHeight = useBottomTabBarHeight();

  const profile = useHydrationStore((s) => s.profile);
  const logs = useHydrationStore((s) => s.logs);
  const targetHistory = useHydrationStore((s) => s.targetHistory);
  const addLogStore = useHydrationStore((s) => s.addLog);
  const removeLogStore = useHydrationStore((s) => s.removeLog);
  const restoreLogStore = useHydrationStore((s) => s.restoreLog);

  const todayKey = getTodayKey();

  // Granular derived data with useMemo
  const totalsByDate = useMemo(() => selectTotalsByDate(logs), [logs]);

  const todayProgress = useMemo(
    () => selectTodayProgress(logs, targetHistory, todayKey),
    [logs, targetHistory, todayKey],
  );

  const streak = useMemo(
    () => selectStreak(totalsByDate, targetHistory, todayKey),
    [totalsByDate, targetHistory, todayKey],
  );

  const currentMl = todayProgress.total;
  const targetMl = todayProgress.target || profile?.dailyTarget || 2000;
  const percentage = Math.round((currentMl / targetMl) * 100);

  const currentGlasses = Math.round(currentMl / GLASS_ML);
  const totalGlasses = Math.round(targetMl / GLASS_ML);

  // Custom modal state
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customAmountStr, setCustomAmountStr] = useState("250");
  const [customError, setCustomError] = useState<string | null>(null);

  // Undo snackbar state
  const [lastRemovedLog, setLastRemovedLog] = useState<WaterLog | null>(null);
  const [snackbarVisible, setSnackbarVisible] = useState(false);

  // Celebration modal state for target reached transition
  const [showCelebrationModal, setShowCelebrationModal] = useState(false);

  // Helper callback to trigger water addition + transition check
  const handleAddLog = useCallback(
    (amount: number, container: ContainerType) => {
      if (amount <= 0) return;

      const prevTotal = currentMl;
      addLogStore({
        timestamp: Date.now(),
        amount,
        container,
      });

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      // Transition check: before < target and after >= target
      if (prevTotal < targetMl && prevTotal + amount >= targetMl) {
        setShowCelebrationModal(true);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    },
    [currentMl, targetMl, addLogStore, setShowCelebrationModal],
  );

  const handleQuickAddPress = (preset: (typeof containerPresets)[0]) => {
    if (preset.type === "custom") {
      setCustomModalOpen(true);
    } else {
      handleAddLog(preset.ml, preset.type);
    }
  };

  const handleConfirmCustom = () => {
    const parsed = parseInt(customAmountStr, 10);
    if (
      isNaN(parsed) ||
      parsed < CUSTOM_CONTAINER_MIN ||
      parsed > CUSTOM_CONTAINER_MAX
    ) {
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
    switch (container) {
      case "glass":
        return <GlassWater size={20} color={primaryColor} />;
      case "smallBottle":
        return <Droplet size={20} color={primaryColor} />;
      case "mediumBottle":
        return <Droplets size={20} color={primaryColor} />;
      case "tumbler":
        return <CupSoda size={20} color={primaryColor} />;
      default:
        return <Droplet size={20} color={primaryColor} />;
    }
  };

  return (
    <Screen
      scrollable
      className="flex-1"
      contentContainerStyle={{ paddingBottom: tabBarHeight + 24 }}
    >
      {/* Header Greeting & Streak Badge */}
      <View className="flex-row items-center justify-between mb-6">
        <View className="flex-1 mr-2">
          <Text className="text-2xl font-sans-bold text-textPrimary dark:text-textPrimary-dark">
            {profile?.name
              ? strings.home.greetingNamed(profile.name)
              : strings.home.greeting}
          </Text>
          <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark mt-0.5">
            {formatTodayFull()}
          </Text>
        </View>

        {/* Streak Badge */}
        <View className="bg-orange-100 dark:bg-orange-950 border border-orange-200 dark:border-orange-800 px-3 py-1.5 rounded-full flex-row items-center">
          <Text className="text-sm font-sans-bold text-orange-600 dark:text-orange-400">
            {strings.home.streakBadge(streak.current)}
          </Text>
        </View>
      </View>

      {/* Hero Glass Card */}
      <Card className="items-center py-6 mb-6">
        <GlassFill
          percentage={percentage}
          currentMl={currentMl}
          targetMl={targetMl}
        />
        <View className="mt-4 items-center">
          <Text className="text-sm font-sans-medium text-textMuted dark:text-textMuted-dark">
            {strings.home.glassEquivalent(currentGlasses, totalGlasses)}
          </Text>
          {percentage >= 100 && (
            <Text className="text-sm font-sans-bold text-success mt-1">
              {strings.home.targetReached}
            </Text>
          )}
        </View>
      </Card>

      {/* Quick Add Options - Grid 2 columns */}
      <View className="mb-6">
        <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-3">
          {strings.home.quickAdd}
        </Text>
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
                onPress={() => handleQuickAddPress(preset)}
              />
            </View>
          ))}
        </View>
      </View>

      {/* Today's Log List */}
      <View className="mb-6">
        <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-3">
          {strings.home.logTitle}
        </Text>

        {todayProgress.logs.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Droplet size={36} color={textMuted} />}
              title={strings.home.emptyLogTitle}
              subtitle={strings.home.emptyLogSubtitle}
            />
          </Card>
        ) : (
          <Card className="p-2 divide-y divide-border dark:divide-border-dark">
            {todayProgress.logs
              .slice()
              .reverse()
              .map((log) => (
                <View
                  key={log.id}
                  className="flex-row items-center justify-between py-3 px-2 border-b border-border/40 dark:border-border-dark/40"
                >
                  <View className="flex-row items-center">
                    <View className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-950 items-center justify-center mr-3">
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
                    className="p-2"
                  >
                    <Trash2 size={18} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              ))}
          </Card>
        )}
      </View>

      {/* Custom Container Modal */}
      <Modal
        visible={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        title={strings.home.customTitle}
      >
        <View className="py-2">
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
        <View className="items-center py-4">
          <View className="w-16 h-16 rounded-full bg-success/20 items-center justify-center mb-4">
            <Sparkles size={36} color="#10B981" />
          </View>
          <Text className="text-base font-sans text-textMuted dark:text-textMuted-dark text-center mb-6">
            {strings.home.celebrationText}
          </Text>
          <Button
            title={strings.common.ok}
            onPress={() => setShowCelebrationModal(false)}
            style={{ width: "100%" }}
          />
        </View>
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
    </Screen>
  );
}
