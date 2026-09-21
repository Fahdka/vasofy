import React, { type ReactNode } from "react";
import { View, Text } from "react-native";
import { Button } from "./Button";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center p-8">
      {icon && <View className="mb-4">{icon}</View>}
      <Text className="text-lg font-sans-bold text-textPrimary dark:text-textPrimary-dark text-center mb-2">
        {title}
      </Text>
      {subtitle && (
        <Text className="text-sm font-sans text-textMuted dark:text-textMuted-dark text-center mb-6">
          {subtitle}
        </Text>
      )}
      {actionLabel && onAction && (
        <Button title={actionLabel} onPress={onAction} size="sm" />
      )}
    </View>
  );
}
