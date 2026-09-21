import React from "react";
import { View, Text } from "react-native";
import { EmptyState } from "@/components/EmptyState";
import { BarChart3 } from "lucide-react-native";
import { strings } from "@/constants/strings";
import { useThemeColors } from "@/constants/theme";

export function StatisticsScreen() {
  const { textMuted } = useThemeColors();

  return (
    <View className="flex-1 bg-background dark:bg-background-dark p-4">
      <Text className="text-2xl font-sans-bold text-textPrimary dark:text-textPrimary-dark mb-4">
        {strings.statistics.title}
      </Text>
      <EmptyState
        icon={<BarChart3 size={48} color={textMuted} />}
        title={strings.statistics.noData}
        subtitle={strings.statistics.noDataSubtitle}
      />
    </View>
  );
}
