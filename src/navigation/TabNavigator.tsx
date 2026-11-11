import React, { useRef, useCallback, useState, useEffect } from "react";
import { View, Text, TouchableOpacity, InteractionManager } from "react-native";
import PagerView from "react-native-pager-view";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HomeScreen } from "@/features/hydration/HomeScreen";
import { StatisticsScreen } from "@/features/statistics/StatisticsScreen";
import { SettingsScreen } from "@/features/settings/SettingsScreen";
import { HomeTabIcon } from "@/components/icons/tabs/HomeTabIcon";
import { StatsTabIcon } from "@/components/icons/tabs/StatsTabIcon";
import { SettingsTabIcon } from "@/components/icons/tabs/SettingsTabIcon";
import { strings } from "@/constants/strings";
import { useThemeColors } from "@/constants/theme";
import { GradientMeshBackground } from "@/components/GradientMeshBackground";

export type MainTabParamList = {
  Home: undefined;
  Statistics: undefined;
  Settings: undefined;
};

// ── Custom Tab Bar ───────────────────────────────────────────────────
interface CustomTabBarProps {
  activeIndex: number;
  onTabPress: (index: number) => void;
}

const CustomTabBar = React.memo(function CustomTabBar({
  activeIndex,
  onTabPress,
}: CustomTabBarProps) {
  const { surface, border, textMuted } = useThemeColors();
  const insets = useSafeAreaInsets();

  const bottomInset = Math.max(insets.bottom, 12);
  const tabBarHeight = 56 + bottomInset;

  const tabs = [
    {
      label: strings.tabs.home,
      icon: (
        <HomeTabIcon
          size={22}
          color={activeIndex === 0 ? "#06B6D4" : textMuted}
          strokeWidth={activeIndex === 0 ? 2.0 : 1.7}
        />
      ),
    },
    {
      label: strings.tabs.statistics,
      icon: (
        <StatsTabIcon
          size={22}
          color={activeIndex === 1 ? "#06B6D4" : textMuted}
          strokeWidth={activeIndex === 1 ? 2.0 : 1.7}
        />
      ),
    },
    {
      label: strings.tabs.settings,
      icon: (
        <SettingsTabIcon
          size={22}
          color={activeIndex === 2 ? "#06B6D4" : textMuted}
          strokeWidth={activeIndex === 2 ? 2.0 : 1.7}
        />
      ),
    },
  ];

  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: surface,
        borderTopWidth: 1,
        borderTopColor: border,
        height: tabBarHeight,
        paddingBottom: bottomInset,
        paddingTop: 6,
      }}
    >
      {tabs.map((tab, index) => {
        const isFocused = activeIndex === index;
        const color = isFocused ? "#06B6D4" : textMuted;
        return (
          <TouchableOpacity
            key={index}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={tab.label}
            onPress={() => onTabPress(index)}
            style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
          >
            {tab.icon}
            <Text
              style={{
                fontFamily: "PlusJakartaSans_600SemiBold",
                fontSize: 12,
                color,
                marginTop: 2,
              }}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
});

// ── Memoized Tab Screens ─────────────────────────────────────────────
// Prevents inactive screens from re-rendering when activeIndex changes.
const MemoizedHomeScreen = React.memo(HomeScreen);
const MemoizedStatisticsScreen = React.memo(StatisticsScreen);
const MemoizedSettingsScreen = React.memo(SettingsScreen);

// ── Main Standalone Tab Navigator ───────────────────────────────────
export function TabNavigator() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasPreMounted, setHasPreMounted] = useState(false);
  const activeIndexRef = useRef(0);
  const pagerRef = useRef<PagerView>(null);

  // Pre-mount remaining tabs after initial frame/interactions complete
  // so startup time only renders HomeScreen while subsequent tab taps are 0ms instant.
  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      setHasPreMounted(true);
    });
    return () => task.cancel();
  }, []);

  const handleTabPress = useCallback((index: number) => {
    if (index === activeIndexRef.current) return;
    activeIndexRef.current = index;
    setActiveIndex(index);
    pagerRef.current?.setPageWithoutAnimation(index);
  }, []);

  const handlePageSelected = useCallback(
    (e: { nativeEvent: { position: number } }) => {
      const index = e.nativeEvent.position;
      if (index === activeIndexRef.current) return;
      activeIndexRef.current = index;
      setActiveIndex(index);
    },
    []
  );

  return (
    <View style={{ flex: 1 }}>
      {/* Single shared background — rendered once behind PagerView */}
      <GradientMeshBackground />

      <View style={{ flex: 1 }}>
        <PagerView
          ref={pagerRef}
          style={{ flex: 1 }}
          initialPage={0}
          overdrag={false}
          onPageSelected={handlePageSelected}
        >
          <View key="0" style={{ flex: 1 }}>
            <MemoizedHomeScreen isActive={activeIndex === 0} />
          </View>
          <View key="1" style={{ flex: 1 }}>
            {hasPreMounted || activeIndex === 1 ? (
              <MemoizedStatisticsScreen />
            ) : (
              <View style={{ flex: 1 }} />
            )}
          </View>
          <View key="2" style={{ flex: 1 }}>
            {hasPreMounted || activeIndex === 2 ? (
              <MemoizedSettingsScreen />
            ) : (
              <View style={{ flex: 1 }} />
            )}
          </View>
        </PagerView>
      </View>

      <CustomTabBar activeIndex={activeIndex} onTabPress={handleTabPress} />
    </View>
  );
}
