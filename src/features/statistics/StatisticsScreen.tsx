import React from "react";
import { Text } from "react-native";
import { Screen } from "@/components/Screen";
import { EmptyState } from "@/components/EmptyState";
import { BarChart3 } from "lucide-react-native";
import { strings } from "@/constants/strings";
import { useThemeColors } from "@/constants/theme";

export function StatisticsScreen() {
  const { textMuted } = useThemeColors();

  return (
    <Screen>
      <Text className="text-2xl font-sans-bold text-textPrimary dark:text-textPrimary-dark mb-4">
        {strings.statistics.title}
      </Text>
      <EmptyState
        icon={<BarChart3 size={48} color={textMuted} />}
        title={strings.statistics.noData}
        subtitle={strings.statistics.noDataSubtitle}
      />
    </Screen>
  );
}
