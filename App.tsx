import "./global.css";
import React, { useEffect, useCallback, useRef } from "react";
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
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  configureReanimatedLogger,
  ReanimatedLogLevel,
} from "react-native-reanimated";
import { RootNavigator } from "@/navigation/RootNavigator";
import { useHydrationStore } from "@/store/hydrationStore";
import { useReminderStore } from "@/store/reminderStore";
import { BadgeEvaluator } from "@/store/badgeEvaluator";
import { useReminderSync } from "@/features/reminders/useReminderSync";
import {
  setupNotificationHandler,
  addNotificationResponseListener,
} from "@/features/reminders/notificationService";

// NOTE: Semua akses ke expo-notifications dilakukan melalui
// notificationService.ts yang menggunakan dynamic import (lazy) sehingga
// DevicePushTokenAutoRegistration.fx.js tidak dijalankan di Expo Go.
// Lihat docs/TESTING.md untuk detail lengkap.

// Configure Reanimated Logger to disable strict mode reading warnings from NativeWind CSS interop
configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

// Setup notification handler sekali saat modul dimuat (no-op di Expo Go).
// Fungsi ini sekarang async (dynamic import), namun fire-and-forget aman.
setupNotificationHandler().catch(() => {});

// Keep splash screen visible while loading resources and hydrating stores
SplashScreen.preventAutoHideAsync().catch(() => {});

// ─── Inner App (di dalam SafeAreaProvider, bisa pakai semua hooks) ────────────

import { useColorScheme as useNativeWindColorScheme } from "nativewind";
import { useThemeStore } from "@/store/themeStore";

function AppInner() {
  const { colorScheme, setColorScheme } = useNativeWindColorScheme();
  const themeMode = useThemeStore((s) => s.themeMode);

  useEffect(() => {
    setColorScheme(themeMode);
  }, [themeMode, setColorScheme]);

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

  // Aktifkan sinkronisasi reminder
  useReminderSync();

  // Ref untuk NavigationContainer — digunakan tap notifikasi
  const navigationRef = useRef<{ navigate: (name: string) => void } | null>(
    null,
  );

  // Tangani tap notifikasi: navigasi ke tab Beranda.
  // addNotificationResponseListener di-guard dengan isRunningInExpoGo() — no-op di Expo Go.
  useEffect(() => {
    const subscription = addNotificationResponseListener(() => {
      navigationRef.current?.navigate("MainTabs");
    });
    return () => subscription.remove();
  }, []);

  if (!isReady) {
    return null;
  }

  return (
    <>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
      <BadgeEvaluator>
        <RootNavigator />
      </BadgeEvaluator>
    </>
  );
}

// ─── Root App ─────────────────────────────────────────────────────

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppInner />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
