import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HomeScreen } from "@/features/hydration/HomeScreen";
import { StatisticsScreen } from "@/features/statistics/StatisticsScreen";
import { SettingsScreen } from "@/features/settings/SettingsScreen";
import { Home, BarChart2, Settings } from "lucide-react-native";
import { strings } from "@/constants/strings";
import { useThemeColors } from "@/constants/theme";

export type MainTabParamList = {
  Home: undefined;
  Statistics: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

interface TabNavigatorProps {
  onOpenDesignPreview?: () => void;
}

export function TabNavigator({ onOpenDesignPreview }: TabNavigatorProps) {
  const { surface, border, textMuted } = useThemeColors();
  const insets = useSafeAreaInsets();

  const bottomInset = Math.max(insets.bottom, 12);
  const tabBarHeight = 56 + bottomInset;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: surface,
          borderTopColor: border,
          height: tabBarHeight,
          paddingBottom: bottomInset,
          paddingTop: 6,
        },
        tabBarActiveTintColor: "#06B6D4", // primary cyan
        tabBarInactiveTintColor: textMuted,
        tabBarLabelStyle: {
          fontFamily: "PlusJakartaSans_600SemiBold",
          fontSize: 12,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: strings.tabs.home,
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Statistics"
        component={StatisticsScreen}
        options={{
          tabBarLabel: strings.tabs.statistics,
          tabBarIcon: ({ color, size }) => <BarChart2 size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Settings"
        options={{
          tabBarLabel: strings.tabs.settings,
          tabBarIcon: ({ color, size }) => <Settings size={size} color={color} />,
        }}
      >
        {() => <SettingsScreen onOpenDesignPreview={onOpenDesignPreview} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}
