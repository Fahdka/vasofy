import React from "react";
import { Text, ScrollView, Alert } from "react-native";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { useHydrationStore } from "@/store/hydrationStore";
import { useReminderStore } from "@/store/reminderStore";
import { generateDummyData } from "@/store/generateDummyData";
import { getTodayKey } from "@/utils/date";
import { strings } from "@/constants/strings";

export function DebugDataScreen() {
  const profile = useHydrationStore((s) => s.profile);
  const onboardingCompleted = useHydrationStore((s) => s.onboardingCompleted);
  const logs = useHydrationStore((s) => s.logs);
  const targetHistory = useHydrationStore((s) => s.targetHistory);
  const unlockedBadges = useHydrationStore((s) => s.unlockedBadges);
  const hasHydrated = useHydrationStore((s) => s.hasHydrated);
  const resetAll = useHydrationStore((s) => s.resetAll);

  const reminderSettings = useReminderStore((s) => s.settings);
  const reminderHasHydrated = useReminderStore((s) => s.hasHydrated);

  const handleReset = () => {
    Alert.alert(
      strings.debug.resetConfirmTitle,
      strings.debug.resetConfirmMessage,
      [
        { text: strings.common.cancel, style: "cancel" },
        {
          text: strings.common.delete,
          style: "destructive",
          onPress: () => {
            resetAll();
            Alert.alert(strings.common.ok, strings.debug.resetSuccess);
          },
        },
      ],
    );
  };

  const handleFillDummy = () => {
    const currentState = useHydrationStore.getState();
    let activeProfile = currentState.profile ?? profile;

    if (!activeProfile && currentState.onboardingCompleted) {
      const todayKey = getTodayKey();
      const defaultTarget = currentState.targetHistory[todayKey] ?? 2000;
      activeProfile = {
        weight: 65,
        gender: "male",
        activity: "moderate",
        dailyTarget: defaultTarget,
      };
    }

    if (!activeProfile) {
      Alert.alert("Error", "Isi profil terlebih dahulu via Onboarding");
      return;
    }

    Alert.alert(
      strings.debug.fillDummyConfirmTitle,
      strings.debug.fillDummyConfirmMessage,
      [
        { text: strings.common.cancel, style: "cancel" },
        {
          text: strings.common.confirm,
          onPress: () => {
            const todayKey = getTodayKey();
            const dummy = generateDummyData(todayKey, activeProfile);

            useHydrationStore.setState((state) => ({
              targetHistory: {
                ...dummy.targetHistory,
                ...state.targetHistory,
              },
              logs: [...state.logs, ...dummy.logs].sort(
                (a, b) => a.timestamp - b.timestamp,
              ),
            }));

            Alert.alert("Sukses", "Data dummy 30 hari berhasil ditambahkan.");
          },
        },
      ],
    );
  };

  if (!__DEV__) {
    return null;
  }

  return (
    <Screen scrollable>
      <Text className="text-2xl font-sans-bold text-textPrimary dark:text-textPrimary-dark mb-4">
        {strings.debug.title} Data
      </Text>

      {/* Action buttons */}
      <Card className="mb-4 gap-3">
        <Button
          title={strings.debug.fillDummyButton}
          variant="primary"
          onPress={handleFillDummy}
        />
        <Button
          title={strings.debug.resetButton}
          variant="secondary"
          onPress={handleReset}
        />
      </Card>

      {/* Hydration Store JSON */}
      <Card className="mb-4">
        <Text className="text-base font-sans-bold text-textPrimary dark:text-textPrimary-dark mb-2">
          {strings.debug.hydrationStore}
        </Text>
        <ScrollView style={{ maxHeight: 250 }} nestedScrollEnabled>
          <Text className="font-sans text-xs text-textMuted dark:text-textMuted-dark">
            {JSON.stringify(
              {
                profile,
                onboardingCompleted,
                logsCount: logs.length,
                targetHistoryKeys: Object.keys(targetHistory),
                unlockedBadges,
                hasHydrated,
              },
              null,
              2,
            )}
          </Text>
        </ScrollView>
      </Card>

      {/* Reminder Store JSON */}
      <Card className="mb-4">
        <Text className="text-base font-sans-bold text-textPrimary dark:text-textPrimary-dark mb-2">
          {strings.debug.reminderStore}
        </Text>
        <ScrollView style={{ maxHeight: 150 }} nestedScrollEnabled>
          <Text className="font-sans text-xs text-textMuted dark:text-textMuted-dark">
            {JSON.stringify(
              {
                settings: reminderSettings,
                hasHydrated: reminderHasHydrated,
              },
              null,
              2,
            )}
          </Text>
        </ScrollView>
      </Card>
    </Screen>
  );
}
