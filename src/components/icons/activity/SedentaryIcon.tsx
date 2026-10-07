/**
 * SedentaryIcon — Custom line-art icon untuk tingkat aktivitas: Tidak aktif / Santai.
 * Siluet kursi santai modern (armchair) dengan garis stroke tipis konsisten.
 */
import React from "react";
import Svg, { Path } from "react-native-svg";

interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function SedentaryIcon({
  size = 20,
  color = "#06B6D4",
  strokeWidth = 1.6,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Sandaran kursi (backrest) */}
      <Path
        d="M7 4C7 3.45 7.45 3 8 3H16C16.55 3 17 3.45 17 4V11"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Garis bantal sandaran */}
      <Path
        d="M9.5 7H14.5"
        stroke={color}
        strokeWidth={strokeWidth * 0.9}
        strokeLinecap="round"
      />
      {/* Lengan kiri & dudukan */}
      <Path
        d="M4 11C4 10.45 4.45 10 5 10H6V13.5C6 14.33 5.33 15 4.5 15C3.67 15 3 14.33 3 13.5V12C3 11.45 3.45 11 4 11Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Dudukan tengah (seat cushion) */}
      <Path
        d="M6 12.5H18C18.55 12.5 19 12.95 19 13.5V15H5V13.5C5 12.95 5.45 12.5 6 12.5Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lengan kanan */}
      <Path
        d="M20 11C20 10.45 19.55 10 19 10H18V13.5C18 14.33 18.67 15 19.5 15C20.33 15 21 14.33 21 13.5V12C21 11.45 20.55 11 20 11Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Kaki-kaki kursi miring */}
      <Path
        d="M6.5 15L4.5 19.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <Path
        d="M17.5 15L19.5 19.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

