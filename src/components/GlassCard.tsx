/**
 * GlassCard — Premium glassmorphism card component.
 *
 * Two technical variants:
 * - useRealBlur={true}: Uses BlurView (real blur) — ONLY for hero/fixed elements (max 1-2 per screen).
 * - useRealBlur={false} (default): Simulated glass (semi-transparent + border + shadow) — for all repeated/list items.
 *
 * Three visual intensity variants:
 * - elevated: Strongest glass effect; for GlassFill hero card, Streak hero card.
 * - default: Standard glass card.
 * - subtle: Light glass; for secondary/nested cards.
 *
 * ANDROID SHADOW / OVERFLOW NOTE:
 * On Android, `overflow: "hidden"` suppresses `elevation` (the shadow will not render).
 * Fix: outer wrapper uses `overflow: "visible"` so elevation renders; the inner glass
 * layer (BlurView or simulated bg View) uses `overflow: "hidden"` to clip content.
 * This two-layer pattern is the standard RN Android fix.
 */
import React, { type ReactNode } from "react";
import { View, TouchableOpacity, type ViewStyle, useColorScheme } from "react-native";
import { BlurView } from "expo-blur";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";

type GlassCardVariant = "elevated" | "default" | "subtle";

interface GlassCardProps {
  children: ReactNode;
  variant?: GlassCardVariant;
  /** Only use for hero/non-repeated elements. Android performance concern. */
  useRealBlur?: boolean;
  /** Provide onPress to enable scale press animation */
  onPress?: () => void;
  className?: string;
  style?: ViewStyle;
}

// Blur intensity per variant
const blurIntensity: Record<GlassCardVariant, number> = {
  elevated: 60,
  default: 40,
  subtle: 20,
};

// Simulated glass background (no BlurView) per variant per mode
const simulatedBgDark: Record<GlassCardVariant, string> = {
  elevated: "rgba(30,41,59,0.82)",
  default: "rgba(30,41,59,0.70)",
  subtle: "rgba(30,41,59,0.50)",
};
const simulatedBgLight: Record<GlassCardVariant, string> = {
  elevated: "rgba(255,255,255,0.82)",
  default: "rgba(255,255,255,0.70)",
  subtle: "rgba(255,255,255,0.52)",
};

// Border color per mode (top-left directional light rim highlight)
const rimColorDark = "rgba(255,255,255,0.16)";
const rimColorLight = "rgba(255,255,255,0.70)";

// Ambient glow shadow color
const shadowColorDark = "rgba(99,102,241,0.28)";
const shadowColorLight = "rgba(6,182,212,0.22)";

const shadowByVariant: Record<
  GlassCardVariant,
  { shadowRadius: number; elevation: number; shadowOpacity: number }
> = {
  elevated: { shadowRadius: 24, elevation: 14, shadowOpacity: 1 },
  default: { shadowRadius: 14, elevation: 8, shadowOpacity: 0.85 },
  subtle: { shadowRadius: 8, elevation: 4, shadowOpacity: 0.6 },
};

/** Intentionally varied corner radii per hierarcy level — deliberate asymmetry breaks uniform AI look. */
const radiusByVariant: Record<GlassCardVariant, number> = {
  elevated: 28,
  default: 20,
  subtle: 16,
};

export function GlassCard({
  children,
  variant = "default",
  useRealBlur = false,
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

  const bg = isDark ? simulatedBgDark[variant] : simulatedBgLight[variant];
  const rimColor = isDark ? rimColorDark : rimColorLight;
  const shadowColor = isDark ? shadowColorDark : shadowColorLight;
  const { shadowRadius, elevation, shadowOpacity } = shadowByVariant[variant];
  const radius = radiusByVariant[variant];

  // Outer shell: overflow MUST be "visible" so Android elevation/shadow renders
  const outerStyle: ViewStyle = {
    borderRadius: radius,
    overflow: "visible",
    shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius,
    shadowOpacity,
    elevation,
    ...style,
  };

  // Inner clip layer: overflow:"hidden" clips bg/BlurView to rounded corners
  const innerClipStyle: ViewStyle = {
    borderRadius: radius,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: rimColor,
  };

  const glassContent = useRealBlur ? (
    <BlurView
      intensity={blurIntensity[variant]}
      tint={isDark ? "dark" : "light"}
      style={innerClipStyle}
    >
      <View style={{ padding: 16 }}>{children}</View>
    </BlurView>
  ) : (
    <View style={[innerClipStyle, { backgroundColor: bg }]}>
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
          {glassContent}
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return <View style={outerStyle}>{glassContent}</View>;
}
