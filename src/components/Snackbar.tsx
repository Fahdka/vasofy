import React, { useEffect, useCallback } from "react";
import { Text, TouchableOpacity } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  runOnJS,
} from "react-native-reanimated";
import { SNACKBAR_DURATION } from "@/constants/config";

interface SnackbarProps {
  message: string;
  visible: boolean;
  onDismiss: () => void;
  undoLabel?: string;
  onUndo?: () => void;
  duration?: number;
}

export function Snackbar({
  message,
  visible,
  onDismiss,
  undoLabel,
  onUndo,
  duration = SNACKBAR_DURATION,
}: SnackbarProps) {
  const translateY = useSharedValue(100);

  const dismiss = useCallback(() => {
    onDismiss();
  }, [onDismiss]);

  useEffect(() => {
    if (visible) {
      translateY.value = withTiming(0, { duration: 300 });
      // Auto-dismiss
      translateY.value = withDelay(
        duration,
        withTiming(100, { duration: 300 }, (finished) => {
          if (finished) {
            runOnJS(dismiss)();
          }
        }),
      );
    } else {
      translateY.value = withTiming(100, { duration: 300 });
    }
  }, [visible, duration, translateY, dismiss]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!visible) return null;

  return (
    <Animated.View
      className="absolute bottom-8 left-4 right-4 bg-gray-800 dark:bg-gray-200 rounded-xl px-4 py-3 flex-row items-center justify-between shadow-lg"
      style={animatedStyle}
    >
      <Text className="text-white dark:text-gray-800 font-sans-medium text-sm flex-1 mr-2">
        {message}
      </Text>
      {undoLabel && onUndo && (
        <TouchableOpacity onPress={onUndo}>
          <Text className="text-primary-300 dark:text-primary-600 font-sans-bold text-sm">
            {undoLabel}
          </Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );
}
