import type { ContainerType } from "@/types";

export interface ContainerPreset {
  type: ContainerType;
  labelKey: string;
  ml: number;
  icon: string; // lucide icon name
}

export const containerPresets: ContainerPreset[] = [
  { type: "glass", labelKey: "glass", ml: 200, icon: "GlassWater" },
  { type: "smallBottle", labelKey: "smallBottle", ml: 330, icon: "Droplet" },
  { type: "mediumBottle", labelKey: "mediumBottle", ml: 600, icon: "Droplets" },
  { type: "tumbler", labelKey: "tumbler", ml: 1000, icon: "Cup" },
  { type: "custom", labelKey: "custom", ml: 0, icon: "Plus" },
];
