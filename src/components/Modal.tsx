import React, { type ReactNode } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal as RNModal,
  Pressable,
} from "react-native";

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

export function Modal({ visible, onClose, title, children }: ModalProps) {
  return (
    <RNModal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 bg-black/40 justify-end"
        onPress={onClose}
      >
        <Pressable
          className="bg-surface dark:bg-surface-dark rounded-t-3xl px-6 pt-4 pb-8"
          onPress={() => {}}
        >
          {/* Handle bar */}
          <View className="w-10 h-1 bg-border dark:bg-border-dark rounded-full self-center mb-4" />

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
    </RNModal>
  );
}
