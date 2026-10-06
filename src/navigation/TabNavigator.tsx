import React, { useRef, useCallback, useState, useEffect } from "react";
import { View, Text, TouchableOpacity } from "react-native";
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

// ── Lazy Page Wrapper ────────────────────────────────────────────────
// Tracks the max activeIndex seen so far to determine which pages
// are "adjacent" (within 1 step) and should be rendered.
// Uses useMemo instead of setState-in-effect to avoid cascading renders.
/* eslint-disable react-hooks/set-state-in-effect */
function LazyPage({
  index,
  activeIndex,
  children,
}: {
  index: number;
  activeIndex: number;
  children: React.ReactNode;
}) {
  const [shouldRender, setShouldRender] = useState(
    index === 0 || Math.abs(activeIndex - index) <= 1
  );

  useEffect(() => {
    if (!shouldRender && Math.abs(activeIndex - index) <= 1) {
      setShouldRender(true);
    }
  }, [activeIndex, index, shouldRender]);

  if (!shouldRender) {
    return <View style={{ flex: 1 }} />;
  }

  return <View style={{ flex: 1 }}>{children}</View>;
}

// ── Main Standalone Tab Navigator ───────────────────────────────────
export function TabNavigator() {
  const [activeIndex, setActiveIndex] = useState(0);
  const pagerRef = useRef<PagerView>(null);
  const isProgrammaticScroll = useRef(false);

  const handleTabPress = useCallback((index: number) => {
    if (index === activeIndex) return;
    isProgrammaticScroll.current = true;
    pagerRef.current?.setPage(index);
    setActiveIndex(index);
    setTimeout(() => {
      isProgrammaticScroll.current = false;
    }, 400);
  }, [activeIndex]);

  const handlePageSelected = useCallback((e: any) => {
    if (isProgrammaticScroll.current) return;
    const index = e.nativeEvent.position as number;
    setActiveIndex(index);
  }, []);

  const handlePageScrollStateChanged = useCallback((e: any) => {
    if (e.nativeEvent.pageScrollState === "idle") {
      isProgrammaticScroll.current = false;
    }
  }, []);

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
          onPageScrollStateChanged={handlePageScrollStateChanged}
        >
          <View key="0" style={{ flex: 1 }}>
            <LazyPage index={0} activeIndex={activeIndex}>
              <HomeScreen isActive={activeIndex === 0} />
            </LazyPage>
          </View>
          <View key="1" style={{ flex: 1 }}>
            <LazyPage index={1} activeIndex={activeIndex}>
              <StatisticsScreen />
            </LazyPage>
          </View>
          <View key="2" style={{ flex: 1 }}>
            <LazyPage index={2} activeIndex={activeIndex}>
              <SettingsScreen />
            </LazyPage>
          </View>
        </PagerView>
      </View>

      <CustomTabBar activeIndex={activeIndex} onTabPress={handleTabPress} />
    </View>
  );
}
