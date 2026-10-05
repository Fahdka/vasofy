import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Switch,
  Platform,
  Linking,
  Animated,
  useColorScheme,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTabBarHeight } from "@/hooks/useTabBarHeight";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Screen } from "@/components/Screen";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import { SegmentedControl } from "@/components/SegmentedControl";
import { strings } from "@/constants/strings";
import {
  WEIGHT_MIN,
  WEIGHT_MAX,
} from "@/constants/config";
import { calculateWaterTarget } from "@/features/calculator/calculateWaterTarget";
import { buildReminderSlots } from "@/features/reminders/slots";
import {
  requestNotificationPermission,
  getPermissionStatus,
} from "@/features/reminders/notificationService";
import { isRunningInExpoGo } from "@/utils/environment";
import { useHydrationStore } from "@/store/hydrationStore";
import { useReminderStore } from "@/store/reminderStore";
import type { RootStackParamList } from "@/navigation/RootNavigator";
import type { Gender, ActivityLevel } from "@/types";
import { formatHour } from "@/utils/date";
import {
  User,
  Bell,
  Info,
  ChevronRight,
  Palette,
  Bug,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
} from "lucide-react-native";
import { useColorScheme as useNativeWindColorScheme } from "nativewind";
import { useThemeStore, type ThemeMode } from "@/store/themeStore";
import * as Haptics from "expo-haptics";
import { useThemeColors, colors } from "@/constants/theme";

export function SettingsScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { text } = useThemeColors();
  const primaryColor = colors.primary[500];
  const tabBarHeight = useTabBarHeight();
  const inExpoGo = isRunningInExpoGo();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // Theme Store & NativeWind Color Scheme API
  const { setColorScheme } = useNativeWindColorScheme();
  const themeMode = useThemeStore((s) => s.themeMode);
  const setThemeMode = useThemeStore((s) => s.setThemeMode);

  const handleThemeChange = (val: string) => {
    const mode = val as ThemeMode;
    setThemeMode(mode);
    setColorScheme(mode);
    Haptics.selectionAsync();
  };

  // Stores
  const profile = useHydrationStore((s) => s.profile);
  const updateProfile = useHydrationStore((s) => s.updateProfile);

  const reminderSettings = useReminderStore((s) => s.settings);
  const updateReminderSettings = useReminderStore((s) => s.updateSettings);

  // Profile Form State
  const [weightStr, setWeightStr] = useState(
    profile?.weight ? String(profile.weight) : "65",
  );
  const [gender, setGender] = useState<Gender>(profile?.gender ?? "male");
  const [activity, setActivity] = useState<ActivityLevel>(
    profile?.activity ?? "moderate",
  );

  const [recalcModalOpen, setRecalcModalOpen] = useState(false);
  const [pendingNewTarget, setPendingNewTarget] = useState(0);

  // Reminder State
  const [pickerMode, setPickerMode] = useState<"start" | "end" | null>(null);

  // Permission state
  const [permStatus, setPermStatus] = useState<
    "granted" | "denied" | "undetermined" | null
  >(null);
  const [bannerOpacity] = useState(new Animated.Value(0));

  // Validation
  const parsedWeight = parseFloat(weightStr);
  const isWeightValid =
    !isNaN(parsedWeight) &&
    parsedWeight >= WEIGHT_MIN &&
    parsedWeight <= WEIGHT_MAX;


  useEffect(() => {
    let cancelled = false;
    getPermissionStatus().then((status) => {
      if (!cancelled) setPermStatus(status);
    });
    return () => { cancelled = true; };
  }, []);


  // Animasi masuk/keluar banner izin
  const showsBanner =
    reminderSettings.enabled && permStatus !== null && permStatus !== "granted";

  useEffect(() => {
    Animated.timing(bannerOpacity, {
      toValue: showsBanner ? 1 : 0,
      duration: 280,
      useNativeDriver: true,
    }).start();
  }, [showsBanner, bannerOpacity]);

  // Handle toggle sakelar pengingat
  const handleReminderToggle = useCallback(
    async (wantsEnabled: boolean) => {
      if (wantsEnabled) {
        if (inExpoGo) {
          // Di Expo Go: aktifkan toggle dan simpan pengaturan,
          // tapi jangan minta izin (notifikasi tidak tersedia).
          updateReminderSettings({ enabled: true });
          return;
        }
        // Minta izin terlebih dahulu
        const granted = await requestNotificationPermission();
        // Perbarui status izin di UI setelah request
        const newStatus = await getPermissionStatus();
        setPermStatus(newStatus);
        if (!granted) {
          // Jangan aktifkan sakelar — izin ditolak
          // Banner muncul otomatis lewat permStatus update di atas
          return;
        }
        updateReminderSettings({ enabled: true });
      } else {
        // Matikan → useReminderSync akan otomatis membatalkan notifikasi
        updateReminderSettings({ enabled: false });
      }
    },
    [updateReminderSettings, inExpoGo],
  );


  // Handle Target Recalculation Request
  const handleRequestRecalc = () => {
    if (!isWeightValid) return;
    const newTarget = calculateWaterTarget(parsedWeight, activity, gender);
    setPendingNewTarget(newTarget);
    setRecalcModalOpen(true);
  };

  const handleConfirmRecalc = () => {
    updateProfile({
      name: profile?.name,
      weight: parsedWeight,
      gender,
      activity,
    });
    setRecalcModalOpen(false);
  };

  // Reminder Time Picker helper
  const getHourDate = (hour: number) => {
    const d = new Date();
    d.setHours(hour, 0, 0, 0);
    return d;
  };

  const isReminderRangeValid =
    reminderSettings.startHour < reminderSettings.endHour;

  // Generated Reminder Slots Preview
  const slots = isReminderRangeValid
    ? buildReminderSlots(
        reminderSettings.startHour,
        reminderSettings.endHour,
        reminderSettings.intervalHours,
      )
    : [];

  // Apakah izin ditolak permanen (status "denied" setelah cek ulang)
  const isPermDeniedPermanent = permStatus === "denied";

  return (
    <Screen
      scrollable
      className="flex-1"
      contentContainerStyle={{ paddingBottom: tabBarHeight + 24 }}
    >
      <Text className="text-2xl font-sans-bold text-textPrimary dark:text-textPrimary-dark mb-4">
        {strings.settings.title}
      </Text>

      {/* SECTION 0: APPEARANCE & THEME */}
      <GlassCard variant="default" useRealBlur={false} style={{ marginBottom: 40 }}>
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              backgroundColor: isDark
                ? "rgba(6,182,212,0.20)"
                : "rgba(6,182,212,0.12)",
              alignItems: "center",
              justifyContent: "center",
              marginRight: 12,
            }}
          >
            <Palette size={20} color={primaryColor} />
          </View>
          <Text className="text-xl font-sans-bold text-textPrimary dark:text-textPrimary-dark">
            {strings.settings.themeTitle}
          </Text>
        </View>
        <SegmentedControl
          segments={[
            { label: strings.settings.themeSystem, value: "system" },
            { label: strings.settings.themeLight, value: "light" },
            { label: strings.settings.themeDark, value: "dark" },
          ]}
          selected={themeMode}
          onSelect={handleThemeChange}
        />
      </GlassCard>

      {/* SECTION 1: PROFILE & TARGET RECALCULATION */}
      <GlassCard variant="subtle" useRealBlur={false} style={{ marginBottom: 40 }}>
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              backgroundColor: isDark
                ? "rgba(6,182,212,0.20)"
                : "rgba(6,182,212,0.12)",
              alignItems: "center",
              justifyContent: "center",
              marginRight: 12,
            }}
          >
            <User size={20} color={primaryColor} />
          </View>
          <Text className="text-xl font-sans-bold text-textPrimary dark:text-textPrimary-dark">
            {strings.settings.profileTitle}
          </Text>
        </View>

        {/* Weight input */}
        <View className="mb-4">
          <Text className="text-xs font-sans-semibold text-textMuted dark:text-textMuted-dark mb-1">
            {strings.settings.weightLabel}
          </Text>
          <TextInput
            value={weightStr}
            onChangeText={setWeightStr}
            keyboardType="numeric"
            accessibilityLabel={strings.settings.weightLabel}
            accessibilityRole="none"
            className="bg-background dark:bg-background-dark border border-border dark:border-border-dark rounded-xl px-4 py-2.5 text-base text-textPrimary dark:text-textPrimary-dark font-sans"
          />
        </View>

        {/* Gender selector */}
        <View className="mb-4">
          <Text className="text-xs font-sans-semibold text-textMuted dark:text-textMuted-dark mb-1">
            {strings.settings.genderLabel}
          </Text>
          <SegmentedControl
            segments={[
              { label: strings.onboarding.male, value: "male" },
              { label: strings.onboarding.female, value: "female" },
            ]}
            selected={gender}
            onSelect={(v) => setGender(v as Gender)}
          />
        </View>

        {/* Activity selector */}
        <View className="mb-4">
          <Text className="text-xs font-sans-semibold text-textMuted dark:text-textMuted-dark mb-2">
            {strings.settings.activityLabel}
          </Text>
          <View className="gap-1.5">
            {[
              { key: "sedentary", label: strings.onboarding.sedentary },
              { key: "light", label: strings.onboarding.light },
              { key: "moderate", label: strings.onboarding.moderate },
              { key: "active", label: strings.onboarding.active },
              { key: "veryActive", label: strings.onboarding.veryActive },
            ].map((item) => {
              const isActive = activity === item.key;
              return (
                <TouchableOpacity
                  key={item.key}
                  onPress={() => setActivity(item.key as ActivityLevel)}
                  accessibilityLabel={item.label}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isActive }}
                  style={{ minHeight: 44 }}
                  className={`flex-row items-center justify-between p-2.5 rounded-xl border ${
                    isActive
                      ? "bg-primary-100 dark:bg-primary-900 border-primary dark:border-primary-400"
                      : "border-border dark:border-border-dark bg-surface dark:bg-surface-dark"
                  }`}
                >
                  <Text
                    className={`text-xs font-sans-semibold ${
                      isActive
                        ? "text-primary-700 dark:text-primary-200"
                        : "text-textPrimary dark:text-textPrimary-dark"
                    }`}
                  >
                    {item.label}
                  </Text>
                  {isActive && <CheckCircle2 size={16} color={primaryColor} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <Button
          title={strings.settings.recalcButton}
          onPress={handleRequestRecalc}
          disabled={!isWeightValid}
          variant="secondary"
          size="sm"
          style={{ width: "100%" }}
        />
      </GlassCard>

      {/* SECTION 2: REMINDERS */}
      <GlassCard variant="default" useRealBlur={false} style={{ marginBottom: 40 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 12,
                backgroundColor: isDark
                  ? "rgba(6,182,212,0.20)"
                  : "rgba(6,182,212,0.12)",
                alignItems: "center",
                justifyContent: "center",
                marginRight: 12,
              }}
            >
              <Bell size={20} color={primaryColor} />
            </View>
            <Text className="text-xl font-sans-bold text-textPrimary dark:text-textPrimary-dark">
              {strings.settings.reminderTitle}
            </Text>
          </View>

          <Switch
            value={reminderSettings.enabled}
            onValueChange={handleReminderToggle}
            trackColor={{ false: "#94A3B8", true: primaryColor }}
            accessibilityLabel={strings.settings.reminderToggle}
            accessibilityRole="switch"
            accessibilityState={{ checked: reminderSettings.enabled }}
          />
        </View>

        {/* Banner Expo Go — informasi netral */}
        {inExpoGo && reminderSettings.enabled && (
          <View className="flex-row items-start bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-xl p-3 mb-4 gap-3">
            <Info
              size={18}
              color="#3B82F6"
              style={{ marginTop: 1 }}
            />
            <View className="flex-1">
              <Text className="text-xs font-sans text-blue-800 dark:text-blue-300 leading-relaxed">
                {strings.settings.expoGoBanner}
              </Text>
            </View>
          </View>
        )}

        {/* Banner izin ditolak — muncul animasi (hanya di luar Expo Go) */}
        {!inExpoGo && (
          <Animated.View style={{ opacity: bannerOpacity }}>
            {showsBanner && (
              <View className="flex-row items-start bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800 rounded-xl p-3 mb-4 gap-3">
                <AlertTriangle
                  size={18}
                  color="#F59E0B"
                  style={{ marginTop: 1 }}
                />
                <View className="flex-1">
                  <Text className="text-xs font-sans-semibold text-orange-800 dark:text-orange-300 mb-1">
                    {isPermDeniedPermanent
                      ? strings.settings.permissionDeniedPermanent
                      : strings.settings.permissionDeniedBanner}
                  </Text>
                  <TouchableOpacity
                    onPress={() => Linking.openSettings()}
                    accessibilityLabel={strings.settings.openSettings}
                    accessibilityRole="button"
                    style={{ minHeight: 44, justifyContent: "center" }}
                    className="flex-row items-center mt-1"
                  >
                    <ExternalLink size={13} color="#F59E0B" />
                    <Text className="text-xs font-sans-bold text-orange-700 dark:text-orange-400 ml-1.5">
                      {strings.settings.openSettings}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </Animated.View>
        )}

        {reminderSettings.enabled && (inExpoGo || permStatus === "granted") && (
          <View className="gap-4">
            {/* Start / End Time buttons */}
            <View className="flex-row gap-3">
              <TouchableOpacity
                className="flex-1 bg-background dark:bg-background-dark border border-border dark:border-border-dark p-3 rounded-xl items-center"
                onPress={() => setPickerMode("start")}
                accessibilityLabel={`${strings.settings.startTime}: ${formatHour(reminderSettings.startHour)}`}
                accessibilityRole="button"
                style={{ minHeight: 52 }}
              >
                <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark">
                  {strings.settings.startTime}
                </Text>
                <Text className="text-lg font-sans-bold text-textPrimary dark:text-textPrimary-dark mt-0.5">
                  {formatHour(reminderSettings.startHour)}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="flex-1 bg-background dark:bg-background-dark border border-border dark:border-border-dark p-3 rounded-xl items-center"
                onPress={() => setPickerMode("end")}
                accessibilityLabel={`${strings.settings.endTime}: ${formatHour(reminderSettings.endHour)}`}
                accessibilityRole="button"
                style={{ minHeight: 52 }}
              >
                <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark">
                  {strings.settings.endTime}
                </Text>
                <Text className="text-lg font-sans-bold text-textPrimary dark:text-textPrimary-dark mt-0.5">
                  {formatHour(reminderSettings.endHour)}
                </Text>
              </TouchableOpacity>
            </View>

            {!isReminderRangeValid && (
              <Text className="text-xs font-sans text-danger">
                {strings.settings.reminderInvalidRange}
              </Text>
            )}

            {/* Interval Selector */}
            <View>
              <Text className="text-xs font-sans-semibold text-textMuted dark:text-textMuted-dark mb-2">
                {strings.settings.intervalLabel}
              </Text>
              <SegmentedControl
                segments={[
                  { label: "1 jam", value: "1" },
                  { label: "2 jam", value: "2" },
                  { label: "3 jam", value: "3" },
                  { label: "4 jam", value: "4" },
                ]}
                selected={String(reminderSettings.intervalHours)}
                onSelect={(val) =>
                  updateReminderSettings({ intervalHours: parseInt(val, 10) })
                }
              />
            </View>

            {/* Slots Preview */}
            {isReminderRangeValid && slots.length > 0 && (
              <View
                style={{
                  backgroundColor: isDark
                    ? "rgba(30,58,138,0.35)"   // deep blue-950 style, always solid readable bg
                    : "rgba(239,246,255,1.0)",  // blue-50 fully opaque light
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: isDark
                    ? "rgba(59,130,246,0.35)"
                    : "rgba(59,130,246,0.30)",
                  padding: 12,
                }}
              >
                {/* Scrim label — solid text, high contrast */}
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "700",
                    color: isDark ? "#93c5fd" : "#1d4ed8", // blue-300 dark / blue-700 light
                    marginBottom: 6,
                    letterSpacing: 0.3,
                    textTransform: "uppercase",
                  }}
                >
                  {strings.settings.reminderPreview}
                </Text>
                {/* Reminder time text — solid bg underneath, always readable */}
                <Text
                  style={{
                    fontSize: 13,
                    fontFamily: "monospace",
                    fontWeight: "600",
                    color: isDark ? "#e2e8f0" : "#1e293b", // slate-200 dark / slate-800 light
                    lineHeight: 20,
                  }}
                >
                  {slots.map((s) => formatHour(s.hour)).join("  ·  ")}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Date Time Picker Instance */}
        {pickerMode && (
          <DateTimePicker
            value={getHourDate(
              pickerMode === "start"
                ? reminderSettings.startHour
                : reminderSettings.endHour,
            )}
            mode="time"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(_, date) => {
              setPickerMode(null);
              if (date) {
                const hour = date.getHours();
                if (pickerMode === "start") {
                  updateReminderSettings({ startHour: hour });
                } else {
                  updateReminderSettings({ endHour: hour });
                }
              }
            }}
          />
        )}
      </GlassCard>

      {/* SECTION 3: ABOUT & DISCLAIMER */}
      <GlassCard variant="subtle" useRealBlur={false} style={{ marginBottom: 40 }}>
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              backgroundColor: isDark
                ? "rgba(6,182,212,0.20)"
                : "rgba(6,182,212,0.12)",
              alignItems: "center",
              justifyContent: "center",
              marginRight: 12,
            }}
          >
            <Info size={20} color={primaryColor} />
          </View>
          <Text className="text-xl font-sans-bold text-textPrimary dark:text-textPrimary-dark">
            {strings.settings.aboutTitle}
          </Text>
        </View>

        <Text className="text-sm font-sans-bold text-textPrimary dark:text-textPrimary-dark">
          {strings.app.name} v{strings.app.version}
        </Text>
        <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark mt-1 leading-relaxed">
          {strings.settings.aboutFormula}
        </Text>

        <View className="h-px bg-border dark:bg-border-dark my-3" />

        <Text className="text-[11px] font-sans text-textMuted dark:text-textMuted-dark leading-relaxed">
          {strings.settings.aboutDisclaimer}
        </Text>
      </GlassCard>

      {/* SECTION 4: DEV ONLY TOOLS */}
      {__DEV__ && (
        <GlassCard variant="default" useRealBlur={false} style={{ marginBottom: 40 }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 12,
                backgroundColor: isDark
                  ? "rgba(100,116,139,0.20)"
                  : "rgba(100,116,139,0.12)",
                alignItems: "center",
                justifyContent: "center",
                marginRight: 12,
              }}
            >
              <Bug size={20} color={primaryColor} />
            </View>
            <Text className="text-xl font-sans-bold text-textPrimary dark:text-textPrimary-dark">
              Pengembang (DEV)
            </Text>
          </View>

          <TouchableOpacity
            className="flex-row items-center justify-between py-2 border-b border-border/50 dark:border-border-dark/50"
            onPress={() => navigation.navigate("DebugData")}
            accessibilityLabel={strings.settings.debugButton}
            accessibilityRole="button"
            style={{ minHeight: 44 }}
          >
            <View className="flex-row items-center">
              <Bug size={18} color={text} />
              <Text className="text-sm font-sans-semibold text-textPrimary dark:text-textPrimary-dark ml-2">
                {strings.settings.debugButton}
              </Text>
            </View>
            <ChevronRight size={18} color={text} />
          </TouchableOpacity>

          <TouchableOpacity
            className="flex-row items-center justify-between py-2"
            onPress={() => navigation.navigate("DesignPreview")}
            accessibilityLabel={strings.settings.designPreview}
            accessibilityRole="button"
            style={{ minHeight: 44 }}
          >
            <View className="flex-row items-center">
              <Palette size={18} color={text} />
              <Text className="text-sm font-sans-semibold text-textPrimary dark:text-textPrimary-dark ml-2">
                {strings.settings.designPreview}
              </Text>
            </View>
            <ChevronRight size={18} color={text} />
          </TouchableOpacity>
        </GlassCard>
      )}

      {/* Target Recalculation Confirmation Modal */}
      <Modal
        visible={recalcModalOpen}
        onClose={() => setRecalcModalOpen(false)}
        title={strings.settings.recalcTitle}
      >
        <View className="py-2">
          <Text className="text-base font-sans-bold text-primary dark:text-primary-300 mb-2">
            {strings.settings.recalcDetail(
              profile?.dailyTarget ?? 2000,
              pendingNewTarget,
            )}
          </Text>
          <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark mb-6 leading-relaxed">
            {strings.settings.recalcDisclaimer}
          </Text>

          <View className="flex-row gap-3">
            <Button
              title={strings.common.cancel}
              variant="secondary"
              onPress={() => setRecalcModalOpen(false)}
              style={{ flex: 1 }}
            />
            <Button
              title={strings.settings.recalcConfirm}
              variant="primary"
              onPress={handleConfirmRecalc}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
