import React, { useEffect } from "react";
import { View, Text } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from "react-native-reanimated";

interface ProgressBarProps {
  /** 0–100 percentage */
  percent: number;
  /** Height in pixels */
  height?: number;
  /** Show percentage label */
  showLabel?: boolean;
  className?: string;
}

export function ProgressBar({
  percent,
  height = 12,
  showLabel = false,
  className = "",
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, percent));
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withTiming(clamped, {
      duration: 600,
      easing: Easing.out(Easing.cubic),
    });
  }, [clamped, width]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`,
  }));

  return (
    <View className={className}>
      <View
        className="bg-primary-100 dark:bg-primary-900 rounded-full overflow-hidden w-full"
        style={{ height }}
      >
        <Animated.View
          className="bg-primary dark:bg-primary-400 rounded-full h-full"
          style={animatedStyle}
        />
      </View>
      {showLabel && (
        <Text className="text-xs text-textMuted dark:text-textMuted-dark font-sans-medium mt-1 text-right">
          {Math.round(clamped)}%
        </Text>
      )}
    </View>
  );
}
