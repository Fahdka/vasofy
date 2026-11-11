/**
 * GlassCard — Clean solid surface card component.
 *
 * Three visual hierarchy variants:
 * - elevated: Hero card (e.g. GlassFill hero card, Streak hero card).
 * - default: Standard content card.
 * - subtle: Secondary/nested card.
 *
 * ANDROID SHADOW / OVERFLOW NOTE:
 * On Android, `overflow: "hidden"` suppresses `elevation` (the shadow will not render).
 * Fix: outer wrapper uses `overflow: "visible"` so elevation renders; the inner
 * layer uses `overflow: "hidden"` to clip content to rounded corners.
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

// Subtle border color per mode
const borderColorDark = "#334155";
const borderColorLight = "#E2E8F0";

// Neutral soft elevation shadow
const shadowColorNeutral = "#0F172A";

const shadowByVariant: Record<
  GlassCardVariant,
  { shadowRadius: number; elevation: number; shadowOpacity: number }
> = {
  elevated: { shadowRadius: 12, elevation: 3, shadowOpacity: 0.06 },
  default: { shadowRadius: 8, elevation: 2, shadowOpacity: 0.04 },
  subtle: { shadowRadius: 4, elevation: 1, shadowOpacity: 0.02 },
};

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
  const { shadowRadius, elevation, shadowOpacity } = shadowByVariant[variant];
  const radius = radiusByVariant[variant];

  // Outer shell: overflow MUST be "visible" so Android elevation/shadow renders
  const outerStyle: ViewStyle = {
    borderRadius: radius,
    overflow: "visible",
    shadowColor: shadowColorNeutral,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius,
    shadowOpacity: isDark ? shadowOpacity * 3 : shadowOpacity,
    elevation,
    ...style,
  };

  // Inner clip layer: overflow:"hidden" clips bg to rounded corners
  const innerClipStyle: ViewStyle = {
    borderRadius: radius,
    overflow: "hidden",
    borderWidth: 1,
    borderColor,
    backgroundColor: bg,
  };

  const cardContent = (
    <View style={innerClipStyle}>
      <View style={{ padding: 16 }}>{children}</View>
    </View>
  );

  if (onPress) {
    return (
      <Animated.View style={[outerStyle, animatedStyle]}>
        <TouchableOpacity
          activeOpacity={1}
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={{ borderRadius: radius, overflow: "hidden" }}
        >
          {cardContent}
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return <View style={outerStyle}>{cardContent}</View>;
}
