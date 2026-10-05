/**
 * SettingsTabIcon — Custom Vasofy line-art settings tab icon.
 * Stylized gear wheel with a fluid water droplet center core.
 * Controlled externally via size, color, strokeWidth props.
 */
import React from "react";
import Svg, { Path, Circle } from "react-native-svg";

interface TabIconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function SettingsTabIcon({
  size = 22,
  color = "#06B6D4",
  strokeWidth = 1.8,
}: TabIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Outer fluid gear contour with 6 rounded teeth */}
      <Path
        d="M12 2V4.5M12 19.5V22M4.93 4.93L6.7 6.7M17.3 17.3L19.07 19.07M2 12H4.5M19.5 12H22M4.93 19.07L6.7 17.3M17.3 6.7L19.07 4.93"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {/* Gear body ring */}
      <Circle
        cx="12"
        cy="12"
        r="6.5"
        stroke={color}
        strokeWidth={strokeWidth}
      />
      {/* Center droplet core */}
      <Path
        d="M12 8.5C12 8.5 9.5 11.2 9.5 12.8C9.5 14.2 10.6 15.3 12 15.3C13.4 15.3 14.5 14.2 14.5 12.8C14.5 11.2 12 8.5 12 8.5Z"
        stroke={color}
        strokeWidth={strokeWidth * 0.85}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
