import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * Returns the height of the custom tab bar used by TabNavigator.
 * Matches the logic in CustomTabBar: 56 (icon+label) + max(insets.bottom, 12).
 * Replaces useBottomTabBarHeight() from @react-navigation/bottom-tabs
 * since we no longer use createBottomTabNavigator.
 */
export function useTabBarHeight(): number {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 12);
  return 56 + bottomInset;
}
