import React, { type ReactNode } from "react";
import { View, ScrollView, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface ScreenProps {
  children: ReactNode;
  style?: ViewStyle;
  className?: string;
  scrollable?: boolean;
  contentContainerStyle?: ViewStyle;
}

export function Screen({
  children,
  style,
  className = "",
  scrollable = false,
  contentContainerStyle,
}: ScreenProps) {
  const insets = useSafeAreaInsets();

  const containerStyle: ViewStyle = {
    paddingTop: Math.max(insets.top, 16),
  };

  if (scrollable) {
    return (
      <View className={`flex-1 bg-background dark:bg-background-dark ${className}`} style={style}>
        <ScrollView
          className="flex-1"
          contentContainerStyle={[
            containerStyle,
            { paddingHorizontal: 16, paddingBottom: 32 },
            contentContainerStyle,
          ]}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </View>
    );
  }

  return (
    <View
      className={`flex-1 bg-background dark:bg-background-dark px-4 ${className}`}
      style={[containerStyle, style]}
    >
      {children}
    </View>
  );
}
