import React, { type ReactNode, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal as RNModal,
  Pressable,
  useColorScheme,
} from "react-native";
import { BlurView } from "expo-blur";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

const AnimatedBlurView = Animated.createAnimatedComponent(BlurView);

export function Modal({ visible, onClose, title, children }: ModalProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const translateY = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      translateY.value = 0;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  /* eslint-disable react-hooks/immutability */
  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      if (event.translationY > 0) {
        translateY.value = event.translationY;
      } else {
        // Resistance when dragging upward
        translateY.value = event.translationY * 0.15;
      }
    })
    .onEnd((event) => {
      if (event.translationY > 100 || event.velocityY > 500) {
        translateY.value = withTiming(400, { duration: 180 }, (finished) => {
          if (finished) {
            runOnJS(onClose)();
          }
        });
      } else {
        translateY.value = withSpring(0, {
          damping: 20,
          stiffness: 220,
        });
      }
    });
  /* eslint-enable react-hooks/immutability */

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const backdropAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateY.value,
      [0, 200],
      [1, 0.2],
      Extrapolation.CLAMP
    ),
  }));

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <AnimatedBlurView
        intensity={isDark ? 30 : 20}
        tint={isDark ? "dark" : "light"}
        style={[{ flex: 1 }, backdropAnimatedStyle]}
      >
        <Pressable
          style={{
            flex: 1,
            backgroundColor: isDark ? "rgba(0,0,0,0.55)" : "rgba(0,0,0,0.30)",
            justifyContent: "flex-end",
          }}
          onPress={onClose}
        >
          <GestureDetector gesture={panGesture}>
            <Animated.View style={[sheetAnimatedStyle]}>
              <Pressable
                style={{
                  backgroundColor: isDark
                    ? "rgba(15,23,42,0.96)"
                    : "rgba(255,255,255,0.96)",
                  borderTopLeftRadius: 28,
                  borderTopRightRadius: 28,
                  borderTopWidth: 1,
                  borderLeftWidth: 1,
                  borderRightWidth: 1,
                  borderColor: isDark
                    ? "rgba(255,255,255,0.12)"
                    : "rgba(255,255,255,0.70)",
                  paddingHorizontal: 24,
                  paddingTop: 16,
                  paddingBottom: 32,
                }}
                onPress={(e) => {
                  // Prevent backdrop press when tapping inside sheet
                  e.stopPropagation();
                }}
              >
                {/* Drag Handle Bar Indicator */}
                <View
                  style={{
                    width: 40,
                    height: 4,
                    backgroundColor: isDark
                      ? "rgba(255,255,255,0.30)"
                      : "rgba(0,0,0,0.25)",
                    borderRadius: 2,
                    alignSelf: "center",
                    marginBottom: 16,
                  }}
                />

                {title && (
                  <Text className="text-lg font-sans-bold text-textPrimary dark:text-textPrimary-dark mb-4">
                    {title}
                  </Text>
                )}

                {children}

                <TouchableOpacity
                  className="mt-4 items-center py-3"
                  onPress={onClose}
                >
                  <Text className="text-textMuted dark:text-textMuted-dark font-sans-medium">
                    Tutup
                  </Text>
                </TouchableOpacity>
              </Pressable>
            </Animated.View>
          </GestureDetector>
        </Pressable>
      </AnimatedBlurView>
    </RNModal>
  );
}
