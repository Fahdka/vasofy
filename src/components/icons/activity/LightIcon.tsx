/**
 * LightIcon — Custom line-art icon untuk tingkat aktivitas: Ringan.
 * Siluet sepatu jalan santai (walking sneaker) dengan aksen jejak/langkah dinamis.
 */
import React from "react";
import Svg, { Path } from "react-native-svg";

interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function LightIcon({
  size = 20,
  color = "#06B6D4",
  strokeWidth = 1.6,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Kontur sepatu jalan */}
      <Path
        d="M2.5 17.5H20C21.1 17.5 22 16.6 22 15.5C22 14.7 21.4 14.1 20.6 13.8L16 12L13 7.5C12.5 6.6 11.6 6 10.5 6H7C5.9 6 5 6.9 5 8V17.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Garis sol sepatu bagian bawah */}
      <Path
        d="M2.5 19H21.5"
        stroke={color}
        strokeWidth={strokeWidth * 1.1}
        strokeLinecap="round"
      />
      {/* Garis tali sepatu */}
      <Path
        d="M10.5 9.5L9 11.5"
        stroke={color}
        strokeWidth={strokeWidth * 0.9}
        strokeLinecap="round"
      />
      <Path
        d="M13 11L11.5 13"
        stroke={color}
        strokeWidth={strokeWidth * 0.9}
        strokeLinecap="round"
      />
      {/* Lengkungan tumit dalam */}
      <Path
        d="M5 14C6.5 14 7.5 13.2 8.5 13.2"
        stroke={color}
        strokeWidth={strokeWidth * 0.85}
        strokeLinecap="round"
      />
      {/* Aksen gerak langkah di belakang */}
      <Path
        d="M1.5 13.5H3"
        stroke={color}
        strokeWidth={strokeWidth * 0.85}
        strokeLinecap="round"
      />
    </Svg>
  );
}

