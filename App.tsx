import "./global.css";
import React, { useEffect, useCallback } from "react";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "react-native";
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from "@expo-google-fonts/plus-jakarta-sans";
import * as SplashScreen from "expo-splash-screen";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  configureReanimatedLogger,
  ReanimatedLogLevel,
} from "react-native-reanimated";
import { RootNavigator } from "@/navigation/RootNavigator";
import { useHydrationStore } from "@/store/hydrationStore";
import { useReminderStore } from "@/store/reminderStore";
import { BadgeEvaluator } from "@/store/badgeEvaluator";

// Configure Reanimated Logger to disable strict mode reading warnings from NativeWind CSS interop
configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

// Keep splash screen visible while loading resources and hydrating stores
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const colorScheme = useColorScheme();

  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  const hydrationHydrated = useHydrationStore((s) => s.hasHydrated);
  const reminderHydrated = useReminderStore((s) => s.hasHydrated);

  const isReady =
    (fontsLoaded || fontError) && hydrationHydrated && reminderHydrated;

  const onLayoutRootView = useCallback(async () => {
    if (isReady) {
      await SplashScreen.hideAsync().catch(() => {});
    }
  }, [isReady]);

  useEffect(() => {
    onLayoutRootView();
  }, [onLayoutRootView]);

  if (!isReady) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
      <BadgeEvaluator>
        <RootNavigator />
      </BadgeEvaluator>
    </SafeAreaProvider>
  );
}
