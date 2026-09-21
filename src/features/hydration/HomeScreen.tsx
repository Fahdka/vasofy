import React, { useState } from "react";
import { View, Text, ScrollView } from "react-native";
import { GlassFill } from "@/components/GlassFill";
import { QuickAddCard } from "@/components/QuickAddCard";
import { Card } from "@/components/Card";
import { Snackbar } from "@/components/Snackbar";
import { strings } from "@/constants/strings";
import { containerPresets } from "@/constants/presets";

export function HomeScreen() {
  const [currentMl, setCurrentMl] = useState(1200);
  const targetMl = 2000;
  const percentage = Math.round((currentMl / targetMl) * 100);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [lastAddedMl, setLastAddedMl] = useState(0);

  const handleQuickAdd = (ml: number) => {
    setCurrentMl((prev) => Math.min(targetMl * 2, prev + ml));
    setLastAddedMl(ml);
    setSnackbarVisible(true);
  };

  const handleUndo = () => {
    setCurrentMl((prev) => Math.max(0, prev - lastAddedMl));
    setSnackbarVisible(false);
  };

  return (
    <View className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView className="flex-1 p-4" contentContainerStyle={{ paddingBottom: 80 }}>
        {/* Header Greeting */}
        <View className="mb-6">
          <Text className="text-2xl font-sans-bold text-textPrimary dark:text-textPrimary-dark">
            {strings.home.greeting}
          </Text>
          <Text className="text-sm font-sans text-textMuted dark:text-textMuted-dark mt-0.5">
            {strings.app.tagline}
          </Text>
        </View>

        {/* Hero Glass Card */}
        <Card className="items-center py-6 mb-6">
          <GlassFill
            percentage={percentage}
            currentMl={currentMl}
            targetMl={targetMl}
          />
          <View className="mt-4 items-center">
            {percentage >= 100 ? (
              <Text className="text-sm font-sans-bold text-success">
                {strings.home.targetReached}
              </Text>
            ) : (
              <Text className="text-sm font-sans-medium text-textMuted dark:text-textMuted-dark">
                {strings.home.remaining}: {targetMl - currentMl} {strings.home.ml}
              </Text>
            )}
          </View>
        </Card>

        {/* Quick Add Options */}
        <View className="mb-6">
          <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-3">
            {strings.home.quickAdd}
          </Text>
          <View className="flex-row justify-between">
            {containerPresets.slice(0, 3).map((preset) => (
              <QuickAddCard
                key={preset.type}
                label={strings.containers[preset.type as keyof typeof strings.containers]}
                ml={preset.ml}
                onPress={() => handleQuickAdd(preset.ml)}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Undo Toast */}
      <Snackbar
        visible={snackbarVisible}
        message={`+${lastAddedMl} ml ${strings.home.addWater}`}
        undoLabel={strings.common.undo}
        onUndo={handleUndo}
        onDismiss={() => setSnackbarVisible(false)}
      />
    </View>
  );
}
