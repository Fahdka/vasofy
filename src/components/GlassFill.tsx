import React, { useEffect } from "react";
import { View, Text } from "react-native";
import Svg, { Rect, Path, Defs, LinearGradient, Stop, ClipPath } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withSpring,
  withRepeat,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { useThemeColors } from "@/constants/theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface GlassFillProps {
  /** 0 to 100 percentage */
  percentage: number;
  /** Width in pixels (default 200) */
  width?: number;
  /** Height in pixels (default 280) */
  height?: number;
  /** Current volume in ml (optional display) */
  currentMl?: number;
  /** Target volume in ml (optional display) */
  targetMl?: number;
}

export function GlassFill({
  percentage,
  width = 200,
  height = 280,
  currentMl,
  targetMl,
}: GlassFillProps) {
  const { glassFill } = useThemeColors();
  const clampedPercent = Math.min(100, Math.max(0, percentage));

  // Water level animation (0 to 1)
  const fillProgress = useSharedValue(0);
  // Wave phase animation (0 to 2*PI)
  const wavePhase = useSharedValue(0);

  useEffect(() => {
    fillProgress.value = withSpring(clampedPercent / 100, {
      damping: 15,
      stiffness: 90,
    });
  }, [clampedPercent, fillProgress]);

  useEffect(() => {
    wavePhase.value = withRepeat(
      withTiming(Math.PI * 2, {
        duration: 2000,
        easing: Easing.linear,
      }),
      -1,
      false
    );
  }, [wavePhase]);

  // Glass geometry definitions
  const glassPadding = 12;
  const glassWidth = width - glassPadding * 2;
  const glassHeight = height - glassPadding * 2;
  const cornerRadius = 24;

  // Animated path for water body with wave top surface
  const animatedWaterProps = useAnimatedProps(() => {
    const level = fillProgress.value; // 0 to 1
    const waterHeight = level * glassHeight;
    const waterTopY = height - glassPadding - waterHeight;
    const waveAmplitude = level > 0 && level < 1 ? 6 : 0;

    const phase = wavePhase.value;
    const sin1 = Math.sin(phase);
    const cos1 = Math.cos(phase);

    // Wave surface path
    const p1X = glassPadding;
    const p1Y = waterTopY + sin1 * waveAmplitude;

    const cp1X = glassPadding + glassWidth * 0.33;
    const cp1Y = waterTopY + cos1 * waveAmplitude;

    const cp2X = glassPadding + glassWidth * 0.66;
    const cp2Y = waterTopY - sin1 * waveAmplitude;

    const p2X = glassPadding + glassWidth;
    const p2Y = waterTopY - cos1 * waveAmplitude;

    const pathString = `
      M ${p1X} ${p1Y}
      C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, ${p2X} ${p2Y}
      L ${p2X} ${height - glassPadding}
      L ${p1X} ${height - glassPadding}
      Z
    `;

    return { d: pathString };
  });

  return (
    <View style={{ width, height }} className="items-center justify-center relative">
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          {/* Water Fill Gradient */}
          <LinearGradient id="waterGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor={glassFill.top} stopOpacity={0.9} />
            <Stop offset="100%" stopColor={glassFill.bottom} stopOpacity={0.95} />
          </LinearGradient>

          {/* Glass Clip Path */}
          <ClipPath id="glassClip">
            <Rect
              x={glassPadding}
              y={glassPadding}
              width={glassWidth}
              height={glassHeight}
              rx={cornerRadius}
              ry={cornerRadius}
            />
          </ClipPath>
        </Defs>

        {/* Outer Glass Back / Shadow background */}
        <Rect
          x={glassPadding}
          y={glassPadding}
          width={glassWidth}
          height={glassHeight}
          rx={cornerRadius}
          ry={cornerRadius}
          fill={glassFill.glass}
        />

        {/* Water layer clipped inside glass shape */}
        <React.Fragment>
          {/* Animated Water Path */}
          <AnimatedPath
            animatedProps={animatedWaterProps}
            fill="url(#waterGradient)"
            clipPath="url(#glassClip)"
          />
        </React.Fragment>

        {/* Outer Glass Outline / Rim */}
        <Rect
          x={glassPadding}
          y={glassPadding}
          width={glassWidth}
          height={glassHeight}
          rx={cornerRadius}
          ry={cornerRadius}
          stroke={glassFill.glassBorder}
          strokeWidth={3}
          fill="none"
        />
      </Svg>

      {/* Center Text Overlay */}
      <View className="absolute items-center justify-center pointer-events-none">
        <Text className="text-4xl font-sans-bold text-textPrimary dark:text-textPrimary-dark">
          {Math.round(clampedPercent)}%
        </Text>
        {currentMl !== undefined && targetMl !== undefined && (
          <Text className="text-xs font-sans-medium text-textMuted dark:text-textMuted-dark mt-1">
            {currentMl} / {targetMl} ml
          </Text>
        )}
      </View>
    </View>
  );
}
