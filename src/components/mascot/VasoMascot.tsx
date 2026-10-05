/**
 * VasoMascot — Original mascot component for Vasofy ("Vaso").
 *
 * Visual specifications:
 * - Line-art droplet silhouette with modern tapered curves.
 * - Expressive arc eyes (no generic dot eyes).
 * - 4 states: 'sleepy' (<30%), 'neutral' (30-70%), 'happy' (>70%), 'celebrating' (badges/achievements).
 * - Respects `isActive` prop: cancels Reanimated float animation when off-screen.
 */
import React, { useEffect } from "react";
import { type ViewStyle } from "react-native";
import Svg, {
  Path,
  Defs,
  LinearGradient,
  Stop,
  Circle,
  G,
} from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  cancelAnimation,
  Easing,
} from "react-native-reanimated";

export type VasoState = "sleepy" | "neutral" | "happy" | "celebrating";

interface VasoMascotProps {
  state?: VasoState;
  size?: number;
  color?: string;
  secondaryColor?: string;
  isActive?: boolean;
  style?: ViewStyle;
}

export function VasoMascot({
  state = "neutral",
  size = 80,
  color = "#06B6D4", // Primary Cyan
  secondaryColor = "#3B82F6", // Accent Blue
  isActive = true,
  style,
}: VasoMascotProps) {
  const translateY = useSharedValue(0);

  useEffect(() => {
    if (isActive) {
      translateY.value = withRepeat(
        withTiming(-4, { duration: 1600, easing: Easing.inOut(Easing.quad) }),
        -1,
        true
      );
    } else {
      cancelAnimation(translateY);
      translateY.value = 0;
    }
    return () => {
      cancelAnimation(translateY);
    };
  }, [isActive, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  // Render eye paths based on state
  const renderEyes = () => {
    const strokeW = 2.4;
    switch (state) {
      case "sleepy":
        // Downward arcs — sleepy / relaxing state
        return (
          <G stroke={color} strokeWidth={strokeW} strokeLinecap="round" fill="none">
            <Path d="M 33 52 Q 40 58 47 52" />
            <Path d="M 53 52 Q 60 58 67 52" />
          </G>
        );
      case "happy":
        // High upward arcs + subtle cheek blush line
        return (
          <G fill="none">
            <Path
              d="M 32 51 Q 40 40 48 51"
              stroke={color}
              strokeWidth={strokeW}
              strokeLinecap="round"
            />
            <Path
              d="M 52 51 Q 60 40 68 51"
              stroke={color}
              strokeWidth={strokeW}
              strokeLinecap="round"
            />
            {/* Subtle cheek accents */}
            <Path d="M 28 56 Q 32 58 35 56" stroke="#38BDF8" strokeWidth={1.5} strokeLinecap="round" opacity={0.6} />
            <Path d="M 65 56 Q 68 58 72 56" stroke="#38BDF8" strokeWidth={1.5} strokeLinecap="round" opacity={0.6} />
          </G>
        );
      case "celebrating":
        // High joyful arc eyes + happy open arc mouth line
        return (
          <G fill="none">
            <Path
              d="M 31 50 Q 40 38 49 50"
              stroke={color}
              strokeWidth={strokeW + 0.4}
              strokeLinecap="round"
            />
            <Path
              d="M 51 50 Q 60 38 69 50"
              stroke={color}
              strokeWidth={strokeW + 0.4}
              strokeLinecap="round"
            />
            {/* Joyful mouth arc */}
            <Path
              d="M 44 59 Q 50 64 56 59"
              stroke={color}
              strokeWidth={2}
              strokeLinecap="round"
            />
          </G>
        );
      case "neutral":
      default:
        // Gentle upward arcs — calm & friendly
        return (
          <G stroke={color} strokeWidth={strokeW} strokeLinecap="round" fill="none">
            <Path d="M 33 51 Q 40 45 47 51" />
            <Path d="M 53 51 Q 60 45 67 51" />
          </G>
        );
    }
  };

  // Render celebratory orbital droplets when state === 'celebrating'
  const renderCelebrationAccents = () => {
    if (state !== "celebrating") return null;
    return (
      <G fill="none" stroke={secondaryColor} strokeLinecap="round">
        {/* Top spark point */}
        <Path d="M 50 2 L 50 8" strokeWidth={2} />
        {/* Left orbital droplet */}
        <Circle cx="18" cy="24" r="2.5" fill={color} stroke="none" />
        <Path d="M 12 32 L 18 36" strokeWidth={1.8} opacity={0.7} />
        {/* Right orbital droplet */}
        <Circle cx="82" cy="24" r="2.5" fill={secondaryColor} stroke="none" />
        <Path d="M 88 32 L 82 36" strokeWidth={1.8} opacity={0.7} />
      </G>
    );
  };

  return (
    <Animated.View style={[{ width: size, height: size }, animatedStyle, style]}>
      <Svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <Defs>
          <LinearGradient id="vasoBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={color} stopOpacity={0.18} />
            <Stop offset="100%" stopColor={secondaryColor} stopOpacity={0.08} />
          </LinearGradient>
          <LinearGradient id="vasoInnerLiquid" x1="0%" y1="100%" x2="0%" y2="0%">
            <Stop offset="0%" stopColor={color} stopOpacity={0.25} />
            <Stop offset="100%" stopColor={color} stopOpacity={0.05} />
          </LinearGradient>
        </Defs>

        {/* Celebratory accents behind/around body */}
        {renderCelebrationAccents()}

        {/* Vaso main droplet body fill */}
        <Path
          d="M 50 12 C 50 12, 16 52, 16 66 C 16 82, 31 92, 50 92 C 69 92, 84 82, 84 66 C 84 52, 50 12, 50 12 Z"
          fill="url(#vasoBodyGrad)"
        />

        {/* Wave level inside body */}
        <Path
          d="M 21 72 Q 35 68 50 72 T 79 72 C 82 69 84 66 84 66 C 84 82 69 92 50 92 C 31 92 16 82 16 66 C 16 66 18 69 21 72 Z"
          fill="url(#vasoInnerLiquid)"
        />

        {/* Vaso main droplet line-art stroke */}
        <Path
          d="M 50 12 C 50 12, 16 52, 16 66 C 16 82, 31 92, 50 92 C 69 92, 84 82, 84 66 C 84 52, 50 12, 50 12 Z"
          stroke={color}
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Organic light rim reflection highlight (top-left) */}
        <Path
          d="M 45 18 C 38 28, 22 52, 22 64 C 22 72, 26 78, 32 82"
          stroke="#FFFFFF"
          strokeWidth={1.8}
          strokeLinecap="round"
          opacity={0.45}
        />

        {/* Eyes & facial expression */}
        {renderEyes()}
      </Svg>
    </Animated.View>
  );
}
