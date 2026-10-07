/**
 * ModerateIcon — Custom line-art icon untuk tingkat aktivitas: Sedang.
 * Gelombang detak jantung cardio dinamis berpadu dengan busur ritme aktivitas.
 */
import React from "react";
import Svg, { Path } from "react-native-svg";

interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function ModerateIcon({
  size = 20,
  color = "#06B6D4",
  strokeWidth = 1.6,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Garis ritme pulsa cardio */}
      <Path
        d="M2.5 12.5H6.5L8.5 7L12 18L15 9.5L17 13.5H21.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Busur dinamis atas (kinetic arc) */}
      <Path
        d="M12 3C16.5 3 20.2 6.4 20.9 10.8"
        stroke={color}
        strokeWidth={strokeWidth * 0.9}
        strokeLinecap="round"
      />
      {/* Busur dinamis bawah */}
      <Path
        d="M12 21C7.5 21 3.8 17.6 3.1 13.2"
        stroke={color}
        strokeWidth={strokeWidth * 0.9}
        strokeLinecap="round"
      />
      {/* Titik aksen ritme di puncak */}
      <Path
        d="M12 2.5V4.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

