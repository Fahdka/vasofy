/* eslint-disable react-hooks/immutability */
import React, { useCallback } from "react";
import {
  Text,
  ActivityIndicator,
  type ViewStyle,
  TouchableOpacity,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  haptic?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-primary dark:bg-primary-400",
  secondary: "bg-transparent border-2 border-primary dark:border-primary-400",
  ghost: "bg-transparent",
};

const textVariantClasses: Record<ButtonVariant, string> = {
  primary: "text-white font-sans-bold",
  secondary: "text-primary dark:text-primary-400 font-sans-bold",
  ghost: "text-primary dark:text-primary-400 font-sans-medium",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-4 py-2 rounded-md",
  md: "px-6 py-3 rounded-lg",
  lg: "px-8 py-4 rounded-xl",
};

const textSizeClasses: Record<ButtonSize, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
};

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  style,
  haptic = true,
}: ButtonProps) {
  const scale = useSharedValue(1);

  const handlePress = useCallback(() => {
    if (haptic) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress();
  }, [haptic, onPress]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedTouchable
      className={`items-center justify-center ${variantClasses[variant]} ${sizeClasses[size]} ${
        disabled || loading ? "opacity-50" : "opacity-100"
      }`}
      onPress={handlePress}
      onPressIn={() => {
        scale.value = withSpring(0.97, { damping: 20, stiffness: 300 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 20, stiffness: 300 });
      }}
      disabled={disabled || loading}
      activeOpacity={1}
      style={[animatedStyle, style]}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === "primary" ? "#FFFFFF" : "#06B6D4"}
          size="small"
        />
      ) : (
        <Text className={`${textVariantClasses[variant]} ${textSizeClasses[size]}`}>
          {title}
        </Text>
      )}
    </AnimatedTouchable>
  );
}
