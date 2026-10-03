import React, { type ReactNode } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal as RNModal,
  Pressable,
  useColorScheme,
} from "react-native";
import { BlurView } from "expo-blur";

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

export function Modal({ visible, onClose, title, children }: ModalProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      {/* Blurred backdrop — 1 BlurView for the entire modal overlay (not per-item) */}
      <BlurView
        intensity={isDark ? 30 : 20}
        tint={isDark ? "dark" : "light"}
        style={{ flex: 1 }}
      >
        <Pressable
          style={{
            flex: 1,
            backgroundColor: isDark ? "rgba(0,0,0,0.55)" : "rgba(0,0,0,0.30)",
            justifyContent: "flex-end",
          }}
          onPress={onClose}
        >
          <Pressable
            style={{
              backgroundColor: isDark
                ? "rgba(15,23,42,0.92)"
                : "rgba(255,255,255,0.92)",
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
            onPress={() => {}}
          >
            {/* Handle bar */}
            <View
              style={{
                width: 40,
                height: 4,
                backgroundColor: isDark
                  ? "rgba(255,255,255,0.20)"
                  : "rgba(0,0,0,0.18)",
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
        </Pressable>
      </BlurView>
    </RNModal>
  );
}
