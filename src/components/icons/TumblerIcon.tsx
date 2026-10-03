/**
 * TumblerIcon — Line-art silhouette of an insulated tumbler with lid (1000ml)
 * Wide cylindrical body, lid with straw opening, and handle detail.
 */
import React from "react";
import Svg, { Path, Rect, Circle } from "react-native-svg";

interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function TumblerIcon({ size = 24, color = "#06B6D4", strokeWidth = 1.6 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Tumbler body — wide cylinder */}
      <Path
        d="M6 7 L6 19 Q6 21 8 21 L16 21 Q18 21 18 19 L18 7 Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lid — flat with slight curve */}
      <Rect
        x="5.5"
        y="5"
        width="13"
        height="2.5"
        rx="1"
        stroke={color}
        strokeWidth={strokeWidth}
      />
      {/* Straw hole in lid */}
      <Circle cx="14" cy="6.25" r="0.7" stroke={color} strokeWidth={strokeWidth * 0.8} />
      {/* Straw */}
      <Path
        d="M14 5.5 L14 2"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {/* Handle on right side */}
      <Path
        d="M18 10 Q21 10 21 13 Q21 16 18 16"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        fill="none"
      />
      {/* Insulation ring */}
      <Path
        d="M6 12 L18 12"
        stroke={color}
        strokeWidth={strokeWidth * 0.6}
        strokeLinecap="round"
        strokeDasharray="2 1.5"
        opacity={0.45}
      />
    </Svg>
  );
}
