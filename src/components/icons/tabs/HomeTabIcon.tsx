/**
 * HomeTabIcon — Custom Vasofy line-art home tab icon.
 * Combines a glass cup silhouette with a subtle home roof contour.
 * Controlled externally via size, color, strokeWidth props.
 */
import React from "react";
import Svg, { Path } from "react-native-svg";

interface TabIconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function HomeTabIcon({
  size = 22,
  color = "#06B6D4",
  strokeWidth = 1.8,
}: TabIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Home roof peak merging into glass body */}
      <Path
        d="M3 10.5L12 3L21 10.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Tapered glass / house walls */}
      <Path
        d="M6 9.5V18.5C6 19.8807 7.11929 21 8.5 21H15.5C16.8807 21 18 19.8807 18 18.5V9.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Internal water wave line */}
      <Path
        d="M9 15C10.2 14.3 11.8 14.3 13 15C14.2 15.7 15 15.4 15 15"
        stroke={color}
        strokeWidth={strokeWidth * 0.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
