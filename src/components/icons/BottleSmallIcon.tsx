/**
 * BottleSmallIcon — Line-art silhouette of a small water bottle (330ml)
 * Compact shape with narrow neck, label zone, and cap detail.
 */
import React from "react";
import Svg, { Path, Rect } from "react-native-svg";

interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function BottleSmallIcon({ size = 24, color = "#06B6D4", strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Bottle body — compact with rounded bottom */}
      <Path
        d="M9 8 Q8 8.5 8 10 L8 19 Q8 21 10 21 L14 21 Q16 21 16 19 L16 10 Q16 8.5 15 8 Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Bottle neck */}
      <Path
        d="M10 8 L10 5.5 Q10 5 11 5 L13 5 Q14 5 14 5.5 L14 8"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Cap */}
      <Rect
        x="10.5"
        y="3"
        width="3"
        height="2.5"
        rx="0.8"
        stroke={color}
        strokeWidth={strokeWidth}
      />
      {/* Label area */}
      <Path
        d="M9 12 L15 12 M9 15 L15 15"
        stroke={color}
        strokeWidth={strokeWidth * 0.7}
        strokeLinecap="round"
        opacity={0.5}
      />
    </Svg>
  );
}
