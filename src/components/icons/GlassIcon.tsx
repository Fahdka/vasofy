/**
 * GlassIcon — Line-art silhouette of a drinking glass (200ml)
 * Tapered cup with subtle liquid level, consistent stroke style.
 */
import React from "react";
import Svg, { Path, Line } from "react-native-svg";

interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function GlassIcon({ size = 24, color = "#06B6D4", strokeWidth = 1.6 }: IconProps) {
  const s = size;
  return (
    <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      {/* Glass body — tapered outline */}
      <Path
        d="M5 3h14l-2 16H7L5 3z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Water fill level line (~60%) */}
      <Line
        x1="7.6"
        y1="12"
        x2="16.4"
        y2="12"
        stroke={color}
        strokeWidth={strokeWidth * 0.9}
        strokeLinecap="round"
        strokeDasharray="1.5 1.5"
      />
      {/* Top rim highlight */}
      <Path
        d="M5 3 Q12 4.5 19 3"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        fill="none"
        opacity={0.5}
      />
    </Svg>
  );
}
