import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Switch,
  Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/Card";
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
} from "lucide-react-native";
import { useThemeColors, colors } from "@/constants/theme";

export function SettingsScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { text } = useThemeColors();
  const primaryColor = colors.primary[500];
  const tabBarHeight = useBottomTabBarHeight();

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

  // Validation
  const parsedWeight = parseFloat(weightStr);
  const isWeightValid =
    !isNaN(parsedWeight) &&
    parsedWeight >= WEIGHT_MIN &&
    parsedWeight <= WEIGHT_MAX;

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

  return (
    <Screen
      scrollable
      className="flex-1"
      contentContainerStyle={{ paddingBottom: tabBarHeight + 24 }}
    >
      <Text className="text-2xl font-sans-bold text-textPrimary dark:text-textPrimary-dark mb-4">
        {strings.settings.title}
      </Text>

      {/* SECTION 1: PROFILE & TARGET RECALCULATION */}
      <Card className="mb-6">
        <View className="flex-row items-center mb-4">
          <User size={20} color={primaryColor} />
          <Text className="text-lg font-sans-bold text-textPrimary dark:text-textPrimary-dark ml-2">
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
      </Card>

      {/* SECTION 2: REMINDERS (UI state only) */}
      <Card className="mb-6">
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-row items-center">
            <Bell size={20} color={primaryColor} />
            <Text className="text-lg font-sans-bold text-textPrimary dark:text-textPrimary-dark ml-2">
              {strings.settings.reminderTitle}
            </Text>
          </View>

          <Switch
            value={reminderSettings.enabled}
            onValueChange={(enabled) =>
              updateReminderSettings({ enabled })
            }
            trackColor={{ false: "#94A3B8", true: primaryColor }}
          />
        </View>

        {reminderSettings.enabled && (
          <View className="gap-4">
            {/* Start / End Time buttons */}
            <View className="flex-row gap-3">
              <TouchableOpacity
                className="flex-1 bg-background dark:bg-background-dark border border-border dark:border-border-dark p-3 rounded-xl items-center"
                onPress={() => setPickerMode("start")}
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

            {/* Interval Selector (1 - 4 hours via SegmentedControl) */}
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
              <View className="bg-primary-50 dark:bg-background-dark p-3 rounded-xl border border-primary-200 dark:border-primary-800">
                <Text className="text-xs font-sans-semibold text-primary-800 dark:text-primary-300 mb-1">
                  {strings.settings.reminderPreview}
                </Text>
                <Text className="text-xs font-mono text-textPrimary dark:text-textPrimary-dark font-medium">
                  {slots.map((s) => formatHour(s.hour)).join(", ")}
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
      </Card>

      {/* SECTION 3: ABOUT & DISCLAIMER */}
      <Card className="mb-6">
        <View className="flex-row items-center mb-3">
          <Info size={20} color={primaryColor} />
          <Text className="text-lg font-sans-bold text-textPrimary dark:text-textPrimary-dark ml-2">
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
      </Card>

      {/* SECTION 4: DEV ONLY TOOLS */}
      {__DEV__ && (
        <Card className="mb-6 gap-2">
          <Text className="text-xs font-sans-semibold text-textMuted dark:text-textMuted-dark mb-1">
            Pengembang (DEV)
          </Text>

          <TouchableOpacity
            className="flex-row items-center justify-between py-2 border-b border-border/50 dark:border-border-dark/50"
            onPress={() => navigation.navigate("DebugData")}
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
          >
            <View className="flex-row items-center">
              <Palette size={18} color={text} />
              <Text className="text-sm font-sans-semibold text-textPrimary dark:text-textPrimary-dark ml-2">
                {strings.settings.designPreview}
              </Text>
            </View>
            <ChevronRight size={18} color={text} />
          </TouchableOpacity>
        </Card>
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
