/**
 * BottleMediumIcon — Line-art silhouette of a medium sport water bottle (600ml)
 * Taller, wider body with grip waist and sport cap/spout detail.
 */
import React from "react";
import Svg, { Path } from "react-native-svg";

interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function BottleMediumIcon({ size = 24, color = "#06B6D4", strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Bottle body — taller, wider sport bottle proportions */}
      <Path
        d="M8 9 Q7 9.5 7 11 L7 19.5 Q7 21 9 21 L15 21 Q17 21 17 19.5 L17 11 Q17 9.5 16 9 Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Sport grip waist indent */}
      <Path
        d="M7.5 15 Q9 14.2 12 14.2 Q15 14.2 16.5 15"
        stroke={color}
        strokeWidth={strokeWidth * 0.8}
        strokeLinecap="round"
        fill="none"
        opacity={0.6}
      />
      {/* Neck */}
      <Path
        d="M9.5 9 L9.5 6.5 Q9.5 6 11 6 L13 6 Q14.5 6 14.5 6.5 L14.5 9"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Sport spout / flip cap */}
      <Path
        d="M11 6 L11 3.5 M13 6 L13 3.5 M10.5 3.5 L13.5 3.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}
