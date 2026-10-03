/* eslint-disable react-hooks/immutability */
import React, { useCallback } from "react";
import { Text, TouchableOpacity, View, useColorScheme } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { GlassIcon } from "@/components/icons/GlassIcon";
import { BottleSmallIcon } from "@/components/icons/BottleSmallIcon";
import { BottleMediumIcon } from "@/components/icons/BottleMediumIcon";
import { TumblerIcon } from "@/components/icons/TumblerIcon";
import { CustomIcon } from "@/components/icons/CustomIcon";
import { useThemeColors } from "@/constants/theme";
import type { ContainerType } from "@/types";

interface QuickAddCardProps {
  label: string;
  ml: number;
  onPress: () => void;
  /** ContainerType used to pick the correct SVG icon */
  containerType?: ContainerType;
}

function ContainerIcon({
  type,
  color,
}: {
  type: ContainerType | undefined;
  color: string;
}) {
  const props = { size: 26, color, strokeWidth: 1.6 };
  switch (type) {
    case "glass":
      return <GlassIcon {...props} />;
    case "smallBottle":
      return <BottleSmallIcon {...props} />;
    case "mediumBottle":
      return <BottleMediumIcon {...props} />;
    case "tumbler":
      return <TumblerIcon {...props} />;
    case "custom":
    default:
      return <CustomIcon {...props} />;
  }
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export function QuickAddCard({ label, ml, onPress, containerType }: QuickAddCardProps) {
  const { text } = useThemeColors();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const scale = useSharedValue(1);

  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  }, [onPress]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const bg = isDark ? "rgba(30,41,59,0.70)" : "rgba(255,255,255,0.72)";
  const borderColor = isDark ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.70)";
  const iconBg = isDark ? "rgba(6,182,212,0.15)" : "rgba(6,182,212,0.10)";

  return (
    <AnimatedTouchable
      activeOpacity={1}
      onPress={handlePress}
      onPressIn={() => {
        scale.value = withSpring(0.96, { damping: 20, stiffness: 300 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 20, stiffness: 300 });
      }}
      style={[
        animatedStyle,
        {
          backgroundColor: bg,
          borderRadius: 18,
          borderWidth: 1,
          borderColor,
          padding: 16,
          alignItems: "center",
          width: "100%",
          shadowColor: isDark ? "rgba(99,102,241,0.3)" : "rgba(6,182,212,0.2)",
          shadowOffset: { width: 0, height: 4 },
          shadowRadius: 10,
          shadowOpacity: 0.8,
          elevation: 6,
        },
      ]}
    >
      {/* Icon bubble */}
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 14,
          backgroundColor: iconBg,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 8,
        }}
      >
        <ContainerIcon type={containerType} color={text} />
      </View>
      <Text className="text-sm font-sans-semibold text-textPrimary dark:text-textPrimary-dark">
        {label}
      </Text>
      <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark mt-0.5">
        {ml > 0 ? `${ml} ml` : "Atur ml"}
      </Text>
    </AnimatedTouchable>
  );
}
