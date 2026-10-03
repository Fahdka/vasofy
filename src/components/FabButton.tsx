/* eslint-disable react-hooks/immutability */
import React from "react";
import { TouchableOpacity, ViewStyle } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { Plus } from "lucide-react-native";
import { colors } from "@/constants/theme";

interface FabButtonProps {
  onPress: () => void;
  style?: ViewStyle;
}

export function FabButton({ onPress, style }: FabButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          zIndex: 99,
          shadowColor: "#06B6D4",
          shadowOffset: { width: 0, height: 6 },
          shadowRadius: 16,
          shadowOpacity: 0.4,
          elevation: 12,
        },
        style,
        animatedStyle,
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onPress}
        onPressIn={() => {
          scale.value = withSpring(0.92, { damping: 15, stiffness: 300 });
        }}
        onPressOut={() => {
          scale.value = withSpring(1, { damping: 15, stiffness: 300 });
        }}
        style={{
          width: 58,
          height: 58,
          borderRadius: 29,
          backgroundColor: colors.primary[500],
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.3)",
        }}
      >
        <Plus size={28} color="#FFFFFF" strokeWidth={2.5} />
      </TouchableOpacity>
    </Animated.View>
  );
}
