import React, { type ReactNode } from "react";
import { Platform, View, ScrollView, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// NOTE: GradientMeshBackground is intentionally removed from Screen.
// It is now rendered ONCE at the TabNavigator level (behind PagerView),
// preventing 3x duplicate renders that caused gesture jank on Android.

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
          keyboardShouldPersistTaps="handled"
          // ── Gesture conflict fix ────────────────────────────────────
          // On Android, nestedScrollEnabled tells the native touch dispatcher
          // that this ScrollView participates in nested scrolling. This causes
          // Android to correctly dispatch HORIZONTAL gestures to the parent
          // PagerView while keeping VERTICAL gestures owned by this ScrollView.
          // Without this, a quick diagonal swipe (common on mobile) gets fully
          // consumed by ScrollView and PagerView never sees the horizontal delta.
          // On iOS, UIScrollView already uses velocity projection to hand off
          // gesture direction to parent — no extra prop needed.
          nestedScrollEnabled={Platform.OS === "android"}
        >
          {children}
        </ScrollView>
      </View>
    );
  }

  return (
    <View
      className={`flex-1 px-4 bg-background dark:bg-background-dark ${className}`}
      style={[containerStyle, style]}
    >
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );
}
