import React, { useEffect } from "react";
import { View, Text } from "react-native";
import Svg, { Path, Defs, LinearGradient, Stop, ClipPath } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withSpring,
  withRepeat,
  withTiming,
  cancelAnimation,
  Easing,
} from "react-native-reanimated";
import { useThemeColors } from "@/constants/theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface GlassFillProps {
  /** 0 to 100 percentage */
  percentage: number;
  /** Width in pixels (default 220) */
  width?: number;
  /** Height in pixels (default 280) */
  height?: number;
  /** Current volume in ml (optional display) */
  currentMl?: number;
  /** Target volume in ml (optional display) */
  targetMl?: number;
  /**
   * When false, the wave animation is paused (cancelAnimation on native thread).
   * Use this to stop the Reanimated worklet when the tab is not visible.
   * Defaults to true so standalone usage works without wiring.
   */
  isActive?: boolean;
}

export function GlassFill({
  percentage,
  width = 220,
  height = 280,
  currentMl,
  targetMl,
  isActive = true,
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

  // Pause / resume wave animation based on tab visibility.
  // cancelAnimation() stops the withRepeat worklet on the native Reanimated thread,
  // eliminating CPU/GPU cost when the tab is off-screen.
  useEffect(() => {
    if (isActive) {
      wavePhase.value = withRepeat(
        withTiming(Math.PI * 2, {
          duration: 2200,
          easing: Easing.linear,
        }),
        -1,
        false
      );
    } else {
      cancelAnimation(wavePhase);
    }
  }, [isActive, wavePhase]);

  // Tapered Glass Geometry Constants
  const cx = width / 2;
  const topY = 24;
  const bottomY = height - 24;
  const baseThickness = 14; // Thick glass bottom

  const topW = width * 0.78; // wider at top
  const bottomW = width * 0.54; // narrower at bottom

  const topLeftX = cx - topW / 2;
  const topRightX = cx + topW / 2;
  const bottomLeftX = cx - bottomW / 2;
  const bottomRightX = cx + bottomW / 2;

  // Outer glass silhouette path (tapered cup with thick base & top rim)
  const glassOutlinePath = `
    M ${topLeftX} ${topY}
    L ${topRightX} ${topY}
    L ${bottomRightX} ${bottomY}
    Q ${cx} ${bottomY + 8} ${bottomLeftX} ${bottomY}
    Z
  `;

  // Inner glass clip path for water (inset slightly inside glass outline)
  const inset = 5;
  const innerTopY = topY + inset;
  const innerBottomY = bottomY - baseThickness;
  const innerTopW = topW - inset * 2;
  const innerBottomW = bottomW - inset * 2;

  const innerTopLeftX = cx - innerTopW / 2;
  const innerTopRightX = cx + innerTopW / 2;
  const innerBottomLeftX = cx - innerBottomW / 2;
  const innerBottomRightX = cx + innerBottomW / 2;

  const innerClipPathD = `
    M ${innerTopLeftX} ${innerTopY}
    L ${innerTopRightX} ${innerTopY}
    L ${innerBottomRightX} ${innerBottomY}
    Q ${cx} ${innerBottomY + 4} ${innerBottomLeftX} ${innerBottomY}
    Z
  `;

  // Animated path for water body with wave top surface
  const animatedWaterProps = useAnimatedProps(() => {
    const level = fillProgress.value; // 0 to 1
    if (level <= 0) {
      return { d: "M 0 0 Z" };
    }

    const availableHeight = innerBottomY - innerTopY;
    const waterHeight = level * availableHeight;
    const waterTopY = innerBottomY - waterHeight;

    // Linear interpolation for water top width at current Y height
    const t = (innerBottomY - waterTopY) / availableHeight;
    const currentWaterWidth = innerBottomW + t * (innerTopW - innerBottomW);

    const waterLeftX = cx - currentWaterWidth / 2;
    const waterRightX = cx + currentWaterWidth / 2;

    const waveAmp = level > 0.02 && level < 0.98 ? 5 : 1;
    const phase = wavePhase.value;

    const sinVal = Math.sin(phase);
    const cosVal = Math.cos(phase);

    // Wave surface points
    const p1X = waterLeftX;
    const p1Y = waterTopY + sinVal * waveAmp;

    const cp1X = waterLeftX + currentWaterWidth * 0.33;
    const cp1Y = waterTopY + cosVal * waveAmp * 1.2;

    const cp2X = waterLeftX + currentWaterWidth * 0.66;
    const cp2Y = waterTopY - sinVal * waveAmp * 1.2;

    const p2X = waterRightX;
    const p2Y = waterTopY - cosVal * waveAmp;

    const pathString = `
      M ${p1X} ${p1Y}
      C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, ${p2X} ${p2Y}
      L ${innerBottomRightX} ${innerBottomY + 6}
      L ${innerBottomLeftX} ${innerBottomY + 6}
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

          {/* Tapered Glass Inner Clip Path */}
          <ClipPath id="taperedGlassClip">
            <Path d={innerClipPathD} />
          </ClipPath>
        </Defs>

        {/* Outer Glass Back / Translucent fill */}
        <Path d={glassOutlinePath} fill={glassFill.glass} />

        {/* Solid Glass Base (Thick bottom reflection) */}
        <Path
          d={`M ${bottomLeftX - 2} ${bottomY - baseThickness} L ${bottomRightX + 2} ${bottomY - baseThickness} L ${bottomRightX} ${bottomY} Q ${cx} ${bottomY + 8} ${bottomLeftX} ${bottomY} Z`}
          fill={glassFill.glassBorder}
          opacity={0.25}
        />

        {/* Animated Water Layer clipped inside tapered glass */}
        <AnimatedPath
          animatedProps={animatedWaterProps}
          fill="url(#waterGradient)"
          clipPath="url(#taperedGlassClip)"
        />

        {/* Glass Outer Rim / Lip stroke */}
        <Path
          d={glassOutlinePath}
          stroke={glassFill.glassBorder}
          strokeWidth={3.5}
          strokeLinejoin="round"
          fill="none"
        />

        {/* Top Rim Oval Lip Highlight */}
        <Path
          d={`M ${topLeftX - 2} ${topY} Q ${cx} ${topY - 4} ${topRightX + 2} ${topY} Q ${cx} ${topY + 4} ${topLeftX - 2} ${topY}`}
          fill={glassFill.glassBorder}
          opacity={0.4}
        />
      </Svg>

      {/* Center Text Badge Overlay (High Contrast & Legibility) */}
      <View className="absolute items-center justify-center pointer-events-none">
        <View className="bg-surface/90 dark:bg-surface-dark/95 border border-border/50 dark:border-border-dark/50 px-5 py-2.5 rounded-2xl shadow-card items-center">
          <Text className="text-3xl font-sans-bold text-textPrimary dark:text-textPrimary-dark">
            {Math.round(clampedPercent)}%
          </Text>
          {currentMl !== undefined && targetMl !== undefined && (
            <Text className="text-xs font-sans-bold text-primary-700 dark:text-primary-300 mt-0.5">
              {currentMl} / {targetMl} ml
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}
