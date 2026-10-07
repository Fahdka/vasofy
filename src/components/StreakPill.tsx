import React, { useEffect } from "react";
import {
  Text,
  useColorScheme,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { Flame } from "lucide-react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  cancelAnimation,
  Easing,
} from "react-native-reanimated";

interface StreakPillProps {
  streak: number;
  isActive?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * StreakPill — Badge streak kompak di pojok kanan atas kartu GlassFill.
 *
 * Menggunakan ikon Flame dari Lucide (konsisten dengan Koleksi Lencana Statistik).
 * Denyut halus (pulsing glow) hanya aktif saat streak > 0 dan tab Beranda aktif (isActive).
 * Jika streak 0 hari, ditampilkan redup/non-aktif tanpa animasi worklet.
 */
export function StreakPill({
  streak,
  isActive = true,
  style,
}: StreakPillProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const hasStreak = streak > 0;

  // Pulsing glow animation (opacity oscillation)
  const glowOpacity = useSharedValue(1);

  useEffect(() => {
    if (hasStreak && isActive) {
      glowOpacity.value = withRepeat(
        withTiming(0.65, {
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        true
      );
    } else {
      cancelAnimation(glowOpacity);
      glowOpacity.value = 1;
    }
    return () => {
      cancelAnimation(glowOpacity);
    };
  }, [hasStreak, isActive, glowOpacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const bg = hasStreak
    ? isDark
      ? "rgba(251, 146, 60, 0.16)"
      : "rgba(251, 146, 60, 0.12)"
    : isDark
    ? "rgba(100, 116, 139, 0.12)"
    : "rgba(100, 116, 139, 0.08)";

  const border = hasStreak
    ? isDark
      ? "rgba(251, 146, 60, 0.40)"
      : "rgba(251, 146, 60, 0.35)"
    : isDark
    ? "rgba(100, 116, 139, 0.25)"
    : "rgba(100, 116, 139, 0.20)";

  const flameColor = hasStreak
    ? "#F97316"
    : isDark
    ? "#64748B"
    : "#94A3B8";

  const textColor = hasStreak
    ? isDark
      ? "#FDBA74"
      : "#C2410C"
    : isDark
    ? "#94A3B8"
    : "#64748B";

  return (
    <Animated.View
      accessibilityRole="text"
      accessibilityLabel={
        hasStreak
          ? `${streak} hari berturut-turut`
          : "Belum ada streak tercatat"
      }
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: bg,
          borderWidth: 1,
          borderColor: border,
          borderRadius: 99,
          paddingHorizontal: 8,
          paddingVertical: 3.5,
          gap: 4,
        },
        animatedStyle,
        style,
      ]}
    >
      <Flame
        size={13}
        color={flameColor}
        fill={hasStreak ? flameColor : "transparent"}
        strokeWidth={1.8}
      />
      <Text
        style={{
          fontFamily: "PlusJakartaSans_700Bold",
          fontSize: 11,
          lineHeight: 14,
          color: textColor,
        }}
      >
        {streak}
      </Text>
    </Animated.View>
  );
}
