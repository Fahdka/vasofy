import React from "react";
import { Text, TouchableOpacity } from "react-native";
import * as Haptics from "expo-haptics";
import { Droplet } from "lucide-react-native";
import { useThemeColors } from "@/constants/theme";

interface QuickAddCardProps {
  label: string;
  ml: number;
  onPress: () => void;
}

export function QuickAddCard({ label, ml, onPress }: QuickAddCardProps) {
  const { text } = useThemeColors();

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  return (
    <TouchableOpacity
      className="bg-surface dark:bg-surface-dark border border-border dark:border-border-dark rounded-xl p-4 items-center flex-1 mx-1 shadow-card"
      activeOpacity={0.7}
      onPress={handlePress}
    >
      <Droplet size={24} color={text} strokeWidth={1.5} />
      <Text className="text-sm font-sans-semibold text-textPrimary dark:text-textPrimary-dark mt-2">
        {label}
      </Text>
      <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark mt-0.5">
        {ml} ml
      </Text>
    </TouchableOpacity>
  );
}
