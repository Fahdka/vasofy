/**
 * ActiveIcon — Custom line-art icon untuk tingkat aktivitas: Aktif.
 * Dumbbell latihan kebugaran (fitness weight) dengan kontur piringan berundak rapi.
 */
import React from "react";
import Svg, { Path } from "react-native-svg";

interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function ActiveIcon({
  size = 20,
  color = "#06B6D4",
  strokeWidth = 1.6,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Batang pegangan tengah (handle bar) */}
      <Path
        d="M6.5 12H17.5"
        stroke={color}
        strokeWidth={strokeWidth * 1.1}
        strokeLinecap="round"
      />
      {/* Garis tekstur genggaman tangan */}
      <Path
        d="M10.5 10.5V13.5"
        stroke={color}
        strokeWidth={strokeWidth * 0.8}
        strokeLinecap="round"
      />
      <Path
        d="M13.5 10.5V13.5"
        stroke={color}
        strokeWidth={strokeWidth * 0.8}
        strokeLinecap="round"
      />

      {/* Piringan beban kiri - dalam */}
      <Path
        d="M6.5 7.5V16.5"
        stroke={color}
        strokeWidth={strokeWidth * 1.2}
        strokeLinecap="round"
      />
      {/* Piringan beban kiri - luar */}
      <Path
        d="M3.5 9V15"
        stroke={color}
        strokeWidth={strokeWidth * 1.2}
        strokeLinecap="round"
      />
      {/* Ujung batang kiri */}
      <Path
        d="M2 12H3.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />

      {/* Piringan beban kanan - dalam */}
      <Path
        d="M17.5 7.5V16.5"
        stroke={color}
        strokeWidth={strokeWidth * 1.2}
        strokeLinecap="round"
      />
      {/* Piringan beban kanan - luar */}
      <Path
        d="M20.5 9V15"
        stroke={color}
        strokeWidth={strokeWidth * 1.2}
        strokeLinecap="round"
      />
      {/* Ujung batang kanan */}
      <Path
        d="M20.5 12H22"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />

      {/* Aksen kilau energi di atas */}
      <Path
        d="M12 4.5V6"
        stroke={color}
        strokeWidth={strokeWidth * 0.9}
        strokeLinecap="round"
      />
    </Svg>
  );
}

