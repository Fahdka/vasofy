import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { Card } from "@/components/Card";
import { strings } from "@/constants/strings";
import { ChevronRight, Palette } from "lucide-react-native";
import { useThemeColors } from "@/constants/theme";

interface SettingsScreenProps {
  onOpenDesignPreview?: () => void;
}

export function SettingsScreen({ onOpenDesignPreview }: SettingsScreenProps) {
  const { text } = useThemeColors();

  return (
    <ScrollView className="flex-1 bg-background dark:bg-background-dark p-4">
      <Text className="text-2xl font-sans-bold text-textPrimary dark:text-textPrimary-dark mb-4">
        {strings.settings.title}
      </Text>

      {/* Dev Mode Design Preview Entry (Adjustment #3) */}
      {__DEV__ && (
        <Card className="mb-4">
          <TouchableOpacity
            className="flex-row items-center justify-between py-1"
            onPress={onOpenDesignPreview}
          >
            <View className="flex-row items-center">
              <Palette size={20} color={text} className="mr-3" />
              <Text className="text-base font-sans-semibold text-textPrimary dark:text-textPrimary-dark ml-2">
                {strings.settings.designPreview}
              </Text>
            </View>
            <ChevronRight size={20} color={text} />
          </TouchableOpacity>
        </Card>
      )}

      {/* App Info Card */}
      <Card className="mb-4">
        <View className="py-2">
          <Text className="text-sm font-sans-semibold text-textMuted dark:text-textMuted-dark">
            {strings.settings.about}
          </Text>
          <Text className="text-base font-sans-bold text-textPrimary dark:text-textPrimary-dark mt-1">
            {strings.app.name} v1.0.0
          </Text>
        </View>
      </Card>
    </ScrollView>
  );
}
