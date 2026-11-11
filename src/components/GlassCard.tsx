/**
 * GlassCard — Clean flat solid surface card component (solid background + 1px border).
 *
 * Three visual hierarchy variants:
 * - elevated: Hero card (e.g. GlassFill hero card, Streak hero card).
 * - default: Standard content card.
 * - subtle: Secondary/nested card.
 */
import React, { type ReactNode } from "react";
import { View, TouchableOpacity, type ViewStyle, useColorScheme } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";

type GlassCardVariant = "elevated" | "default" | "subtle";

interface GlassCardProps {
  children: ReactNode;
  variant?: GlassCardVariant;
  /** Provide onPress to enable scale press animation */
  onPress?: () => void;
  className?: string;
  style?: ViewStyle;
}

// Solid card surface per variant per mode
const surfaceBgDark: Record<GlassCardVariant, string> = {
  elevated: "#1E293B",
  default: "#1E293B",
  subtle: "#162032",
};
const surfaceBgLight: Record<GlassCardVariant, string> = {
  elevated: "#FFFFFF",
  default: "#FFFFFF",
  subtle: "#F8FAFC",
};

// Subtle 1px border color per mode
const borderColorDark = "#334155";
const borderColorLight = "#E2E8F0";

const radiusByVariant: Record<GlassCardVariant, number> = {
  elevated: 24,
  default: 20,
  subtle: 16,
};

export function GlassCard({
  children,
  variant = "default",
  onPress,
  className: _className,
  style,
}: GlassCardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const scale = useSharedValue(1);

  const handlePressIn = () => {
    if (onPress) scale.value = withSpring(0.97, { damping: 20, stiffness: 300 });
  };

  const handlePressOut = () => {
    if (onPress) scale.value = withSpring(1, { damping: 20, stiffness: 300 });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const bg = isDark ? surfaceBgDark[variant] : surfaceBgLight[variant];
  const borderColor = isDark ? borderColorDark : borderColorLight;
  const radius = radiusByVariant[variant];

  const cardStyle: ViewStyle = {
    borderRadius: radius,
    borderWidth: 1,
    borderColor,
    backgroundColor: bg,
    padding: 16,
    ...style,
  };

  if (onPress) {
    return (
      <Animated.View style={[animatedStyle, style?.flex !== undefined ? { flex: style.flex } : undefined]}>
        <TouchableOpacity
          activeOpacity={1}
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={cardStyle}
        >
          {children}
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}
