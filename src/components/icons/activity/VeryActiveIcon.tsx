/**
 * VeryActiveIcon — Custom line-art icon untuk tingkat aktivitas: Sangat Aktif.
 * Kilatan energi dinamis (lightning flame bolt) dengan aksen kecepatan atletik tinggi.
 */
import React from "react";
import Svg, { Path } from "react-native-svg";

interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function VeryActiveIcon({
  size = 20,
  color = "#06B6D4",
  strokeWidth = 1.6,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Kontur inti kilatan petir atletik */}
      <Path
        d="M13 2.5L5.5 13H11.5L9.5 21.5L18.5 10.5H12.5L14.5 2.5H13Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Aksen aura kecepatan kiri */}
      <Path
        d="M3 8.5C2.2 10 2 11.5 2 13"
        stroke={color}
        strokeWidth={strokeWidth * 0.85}
        strokeLinecap="round"
      />
      {/* Aksen aura kecepatan kanan */}
      <Path
        d="M21 11C21 12.5 20.8 14 20 15.5"
        stroke={color}
        strokeWidth={strokeWidth * 0.85}
        strokeLinecap="round"
      />
      {/* Kilau kecepatan atas */}
      <Path
        d="M18.5 4L20 3"
        stroke={color}
        strokeWidth={strokeWidth * 0.85}
        strokeLinecap="round"
      />
    </Svg>
  );
}

