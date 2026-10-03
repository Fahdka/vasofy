/**
 * CustomIcon — Line-art icon for custom container (any ml)
 * An open vessel with a water droplet + plus mark, indicating custom input.
 */
import React from "react";
import Svg, { Path, Circle } from "react-native-svg";

interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function CustomIcon({ size = 24, color = "#06B6D4", strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Open beaker/vessel body */}
      <Path
        d="M6 5 L6 18 Q6 20 8 20 L14 20 Q16 20 16 18 L16 5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Top rim */}
      <Path
        d="M5 5 L17 5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {/* Plus mark inside vessel */}
      <Path
        d="M11 10 L11 15 M8.5 12.5 L13.5 12.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {/* Small droplet indicator above */}
      <Circle cx="19" cy="5" r="2" stroke={color} strokeWidth={strokeWidth * 0.85} />
      <Path
        d="M19 3 Q19 2 19.5 2"
        stroke={color}
        strokeWidth={strokeWidth * 0.85}
        strokeLinecap="round"
      />
    </Svg>
  );
}
