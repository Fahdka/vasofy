/**
 * StatsTabIcon — Custom Vasofy line-art statistics tab icon.
 * Features 3 progressive hydration bars topped with a wave curve and droplet accent.
 * Controlled externally via size, color, strokeWidth props.
 */
import React from "react";
import Svg, { Path } from "react-native-svg";

interface TabIconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function StatsTabIcon({
  size = 22,
  color = "#06B6D4",
  strokeWidth = 1.8,
}: TabIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Base baseline */}
      <Path
        d="M3 20H21"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {/* Bar 1 — low */}
      <Path
        d="M6 20V14"
        stroke={color}
        strokeWidth={strokeWidth * 1.1}
        strokeLinecap="round"
      />
      {/* Bar 2 — medium */}
      <Path
        d="M12 20V9"
        stroke={color}
        strokeWidth={strokeWidth * 1.1}
        strokeLinecap="round"
      />
      {/* Bar 3 — high */}
      <Path
        d="M18 20V5"
        stroke={color}
        strokeWidth={strokeWidth * 1.1}
        strokeLinecap="round"
      />
      {/* Top fluid trend wave connecting the bars */}
      <Path
        d="M5 12C8 9 10 11 12 7.5C14 4 16 7 19 3.5"
        stroke={color}
        strokeWidth={strokeWidth * 0.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
