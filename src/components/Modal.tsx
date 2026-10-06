import React, { type ReactNode, useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal as RNModal,
  Pressable,
  Keyboard,
  StyleSheet,
  useColorScheme,
  useWindowDimensions,
  type LayoutChangeEvent,
} from "react-native";
import { BlurView } from "expo-blur";
import {
  GestureDetector,
  Gesture,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
  Easing,
} from "react-native-reanimated";

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

/** Durasi animasi masuk (ms) */
const OPEN_DURATION = 260;
/** Durasi animasi keluar (ms) — backdrop fade & sheet slide berjalan paralel */
const CLOSE_DURATION = 220;
/** Jarak tarik (px) atau kecepatan (px/s) minimum untuk menutup via swipe-down */
const DISMISS_DISTANCE = 100;
const DISMISS_VELOCITY = 600;

const timingConfig = (duration: number) => ({
  duration,
  easing: Easing.out(Easing.cubic),
});

/**
 * Bottom sheet modal.
 *
 * Tiga cara menutup (tombol Tutup, tap di luar, swipe-down) — plus tombol back
 * Android dan `visible=false` dari parent — semuanya melewati animasi keluar yang
 * sama: backdrop fade-out + sheet slide-down secara paralel. RNModal baru
 * di-unmount SETELAH animasi selesai (via runOnJS).
 */
export function Modal({ visible, onClose, title, children }: ModalProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { height: screenHeight } = useWindowDimensions();

  // `mounted` mengontrol RNModal; dibiarkan true selama animasi keluar berjalan.
  const [mounted, setMounted] = useState(visible);
  // Parent membuka modal → mount RNModal segera (pola derived state, bukan setState di effect)
  if (visible && !mounted) {
    setMounted(true);
  }

  // translateY: 0 = terbuka penuh, sheetHeight = tersembunyi di bawah layar
  const sheetHeight = useSharedValue(screenHeight);
  const translateY = useSharedValue(screenHeight);
  const backdropOpacity = useSharedValue(0);
  const dragStartY = useSharedValue(0);
  // Status logis buka/tutup (bukan untuk render) — mencegah animasi keluar ganda
  const isOpen = useSharedValue(visible);
  const isClosing = useSharedValue(false);

  /* eslint-disable react-hooks/immutability */
  const finishClose = useCallback(
    (notifyParent: boolean) => {
      isClosing.value = false;
      isOpen.value = false;
      setMounted(false);
      if (notifyParent) {
        onClose();
      }
    },
    [isClosing, isOpen, onClose]
  );

  /** Jalankan animasi keluar paralel, lalu unmount setelah selesai. */
  const animateOut = useCallback(
    (notifyParent: boolean) => {
      if (isClosing.value || !isOpen.value) return;
      isClosing.value = true;
      Keyboard.dismiss();

      backdropOpacity.value = withTiming(0, timingConfig(CLOSE_DURATION));
      translateY.value = withTiming(
        sheetHeight.value,
        timingConfig(CLOSE_DURATION),
        (finished) => {
          if (finished) {
            runOnJS(finishClose)(notifyParent);
          }
        }
      );
    },
    [isClosing, isOpen, backdropOpacity, translateY, sheetHeight, finishClose]
  );

  /** Dipakai tombol Tutup, tap di luar, swipe-down, dan tombol back Android. */
  const requestClose = useCallback(() => animateOut(true), [animateOut]);

  // Sinkronisasi animasi dengan prop `visible` dari parent
  useEffect(() => {
    if (visible) {
      isClosing.value = false;
      isOpen.value = true;
      translateY.value = sheetHeight.value;
      backdropOpacity.value = 0;
      backdropOpacity.value = withTiming(1, timingConfig(OPEN_DURATION));
      translateY.value = withTiming(0, timingConfig(OPEN_DURATION));
    } else {
      // Parent menutup langsung (mis. tombol OK / pilih preset) → tetap animasi keluar
      animateOut(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);
  /* eslint-enable react-hooks/immutability */

  const handleSheetLayout = (e: LayoutChangeEvent) => {
    // Tinggi sheet + margin kecil supaya benar-benar keluar layar saat ditutup
    // eslint-disable-next-line react-hooks/immutability
    sheetHeight.value = e.nativeEvent.layout.height + 24;
  };

  /* eslint-disable react-hooks/immutability */
  const panGesture = Gesture.Pan()
    // Aktif hanya saat jari bergerak >10px ke BAWAH; tap pada tombol/kartu tetap lolos
    .activeOffsetY(10)
    // Gerakan horizontal dominan tidak dianggap swipe sheet
    .failOffsetX([-24, 24])
    .onStart(() => {
      dragStartY.value = translateY.value;
    })
    .onUpdate((event) => {
      const next = dragStartY.value + event.translationY;
      // Resistensi saat ditarik ke atas melewati posisi terbuka
      translateY.value = next > 0 ? next : next * 0.15;
    })
    .onEnd((event) => {
      if (
        event.translationY > DISMISS_DISTANCE ||
        event.velocityY > DISMISS_VELOCITY
      ) {
        runOnJS(requestClose)();
      } else {
        translateY.value = withSpring(0, { damping: 20, stiffness: 220 });
      }
    });
  /* eslint-enable react-hooks/immutability */

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  // Backdrop: opacity dasar (fade masuk/keluar) × faktor tarikan (meredup saat sheet diseret)
  const backdropAnimatedStyle = useAnimatedStyle(() => ({
    opacity:
      backdropOpacity.value *
      interpolate(
        translateY.value,
        [0, sheetHeight.value],
        [1, 0],
        Extrapolation.CLAMP
      ),
  }));

  if (!mounted) {
    return null;
  }

  return (
    <RNModal
      visible={mounted}
      transparent
      animationType="none"
      onRequestClose={requestClose}
    >
      {/* Android: RNModal dirender di Window/Dialog terpisah, sehingga GestureDetector
          di dalamnya butuh GestureHandlerRootView sendiri (root di App.tsx tidak cukup). */}
      <GestureHandlerRootView style={{ flex: 1 }}>
        {/* Backdrop — sibling di belakang sheet, tap untuk menutup */}
        <Animated.View style={[StyleSheet.absoluteFill, backdropAnimatedStyle]}>
          <BlurView
            intensity={isDark ? 30 : 20}
            tint={isDark ? "dark" : "light"}
            style={StyleSheet.absoluteFill}
          />
          <Pressable
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: isDark
                  ? "rgba(0,0,0,0.55)"
                  : "rgba(0,0,0,0.30)",
              },
            ]}
            onPress={requestClose}
            accessibilityRole="button"
            accessibilityLabel="Tutup"
          />
        </Animated.View>

        <View style={{ flex: 1, justifyContent: "flex-end" }} pointerEvents="box-none">
          {/* Pan dipasang ke SELURUH sheet (bukan hanya drag handle) */}
          <GestureDetector gesture={panGesture}>
            <Animated.View
              onLayout={handleSheetLayout}
              style={[
                {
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
                  paddingTop: 12,
                  paddingBottom: 32,
                },
                sheetAnimatedStyle,
              ]}
            >
              {/* Drag Handle Bar Indicator — area sentuh diperlebar */}
              <View style={{ paddingVertical: 6, marginBottom: 10 }}>
                <View
                  style={{
                    width: 40,
                    height: 4,
                    backgroundColor: isDark
                      ? "rgba(255,255,255,0.30)"
                      : "rgba(0,0,0,0.25)",
                    borderRadius: 2,
                    alignSelf: "center",
                  }}
                />
              </View>

              {title && (
                <Text className="text-lg font-sans-bold text-textPrimary dark:text-textPrimary-dark mb-4">
                  {title}
                </Text>
              )}

              {children}

              <TouchableOpacity
                className="mt-4 items-center py-3"
                onPress={requestClose}
              >
                <Text className="text-textMuted dark:text-textMuted-dark font-sans-medium">
                  Tutup
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </GestureDetector>
        </View>
      </GestureHandlerRootView>
    </RNModal>
  );
}
