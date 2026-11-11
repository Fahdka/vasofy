import { useColorScheme as useNativeWindColorScheme } from "nativewind";

/** Color palette – exported as JS objects for programmatic access (e.g. SVG fills) */
export const colors = {
  primary: {
    50: "#ECFEFF",
    100: "#CFFAFE",
    200: "#A5F3FC",
    300: "#67E8F9",
    400: "#22D3EE",
    500: "#06B6D4",
    600: "#0891B2",
    700: "#0E7490",
    800: "#155E75",
    900: "#164E63",
  },
  secondary: {
    50: "#F0F9FF",
    100: "#E0F2FE",
    200: "#BAE6FD",
    300: "#7DD3FC",
    400: "#38BDF8",
    500: "#0EA5E9",
    600: "#0284C7",
    700: "#0369A1",
    800: "#075985",
    900: "#0C4A6E",
  },
  accent: {
    50: "#EEF2FF",
    100: "#E0E7FF",
    200: "#C7D2FE",
    300: "#A5B4FC",
    400: "#818CF8",
    500: "#6366F1",
    600: "#4F46E5",
    700: "#4338CA",
    800: "#3730A3",
    900: "#312E81",
  },
  surface: { light: "#FFFFFF", dark: "#1E293B" },
  background: { light: "#F8FAFC", dark: "#0F172A" },
  text: { light: "#0F172A", dark: "#F1F5F9" },
  textMuted: { light: "#475569", dark: "#94A3B8" },
  border: { light: "#E2E8F0", dark: "#334155" },
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
} as const;

/** Glass fill gradient stops per color scheme */
export const glassFillColors = {
  light: {
    top: "#06B6D4",
    bottom: "#38BDF8",
    wave: "rgba(6, 182, 212, 0.35)",
    glass: "rgba(255, 255, 255, 0.85)",
    glassBorder: "rgba(6, 182, 212, 0.3)",
  },
  dark: {
    top: "#22D3EE",
    bottom: "#0EA5E9",
    wave: "rgba(34, 211, 238, 0.35)",
    glass: "rgba(30, 41, 59, 0.85)",
    glassBorder: "rgba(34, 211, 238, 0.3)",
  },
} as const;

/** Use this to get theme-aware values programmatically */
export function useThemeColors() {
  const { colorScheme } = useNativeWindColorScheme();
  const scheme: "light" | "dark" = colorScheme === "dark" ? "dark" : "light";
  return {
    scheme,
    surface: colors.surface[scheme],
    background: colors.background[scheme],
    text: colors.text[scheme],
    textMuted: colors.textMuted[scheme],
    border: colors.border[scheme],
    glassFill: glassFillColors[scheme],
  };
}

/** Typography scale (24 / 18 / 15 / min 13) */
export const typography = {
  hero: { fontSize: 44, lineHeight: 52 },
  h1: { fontSize: 24, lineHeight: 32 },
  h2: { fontSize: 24, lineHeight: 32 },
  h3: { fontSize: 18, lineHeight: 24 },
  body: { fontSize: 15, lineHeight: 22 },
  bodySmall: { fontSize: 14, lineHeight: 20 },
  caption: { fontSize: 13, lineHeight: 18 },
  label: { fontSize: 13, lineHeight: 18 },
} as const;

/** Spacing scale (matches tailwind config) */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  "2xl": 48,
  "3xl": 64,
} as const;
