import React from "react";
import { View, Text } from "react-native";

type ChipVariant = "default" | "success" | "warning" | "danger" | "accent";

interface ChipProps {
  label: string;
  variant?: ChipVariant;
}

const bgClasses: Record<ChipVariant, string> = {
  default: "bg-primary-100 dark:bg-primary-900",
  success: "bg-success-light dark:bg-green-900",
  warning: "bg-warning-light dark:bg-yellow-900",
  danger: "bg-danger-light dark:bg-red-900",
  accent: "bg-accent-100 dark:bg-accent-900",
};

const textClasses: Record<ChipVariant, string> = {
  default: "text-primary-700 dark:text-primary-200",
  success: "text-green-700 dark:text-green-200",
  warning: "text-yellow-700 dark:text-yellow-200",
  danger: "text-red-700 dark:text-red-200",
  accent: "text-accent-700 dark:text-accent-200",
};

export function Chip({ label, variant = "default" }: ChipProps) {
  return (
    <View className={`px-3 py-1 rounded-full ${bgClasses[variant]}`}>
      <Text
        className={`text-xs font-sans-semibold ${textClasses[variant]}`}
      >
        {label}
      </Text>
    </View>
  );
}
