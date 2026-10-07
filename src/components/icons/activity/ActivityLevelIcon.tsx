/**
 * ActivityLevelIcon — Unified dispatcher untuk ikon tingkat aktivitas kustom Vasofy.
 * Memetakan ActivityLevel ('sedentary' | 'light' | 'moderate' | 'active' | 'veryActive')
 * ke komponen SVG line-art yang sesuai.
 */
import React from "react";
import type { ActivityLevel } from "@/types";
import { SedentaryIcon } from "./SedentaryIcon";
import { LightIcon } from "./LightIcon";
import { ModerateIcon } from "./ModerateIcon";
import { ActiveIcon } from "./ActiveIcon";
import { VeryActiveIcon } from "./VeryActiveIcon";

export {
  SedentaryIcon,
  LightIcon,
  ModerateIcon,
  ActiveIcon,
  VeryActiveIcon,
};

interface ActivityLevelIconProps {
  level: ActivityLevel;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function ActivityLevelIcon({
  level,
  size = 20,
  color = "#06B6D4",
  strokeWidth = 1.6,
}: ActivityLevelIconProps) {
  switch (level) {
    case "sedentary":
      return <SedentaryIcon size={size} color={color} strokeWidth={strokeWidth} />;
    case "light":
      return <LightIcon size={size} color={color} strokeWidth={strokeWidth} />;
    case "moderate":
      return <ModerateIcon size={size} color={color} strokeWidth={strokeWidth} />;
    case "active":
      return <ActiveIcon size={size} color={color} strokeWidth={strokeWidth} />;
    case "veryActive":
      return <VeryActiveIcon size={size} color={color} strokeWidth={strokeWidth} />;
    default:
      return <ModerateIcon size={size} color={color} strokeWidth={strokeWidth} />;
  }
}

