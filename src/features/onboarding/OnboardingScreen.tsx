import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { SegmentedControl } from "@/components/SegmentedControl";
import { strings } from "@/constants/strings";
import {
  WEIGHT_MIN,
  WEIGHT_MAX,
  NAME_MAX_LENGTH,
  GLASS_ML,
} from "@/constants/config";
import { calculateWaterTarget } from "@/features/calculator/calculateWaterTarget";
import { useHydrationStore } from "@/store/hydrationStore";
import type { Gender, ActivityLevel } from "@/types";
import { Droplet, CheckCircle2 } from "lucide-react-native";
import { useThemeColors, colors } from "@/constants/theme";

interface OnboardingScreenProps {
  onFinish?: () => void;
}

export function OnboardingScreen({ onFinish }: OnboardingScreenProps) {
  const { textMuted } = useThemeColors();
  const primaryColor = colors.primary[500];
  const completeOnboarding = useHydrationStore((s) => s.completeOnboarding);

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Form fields
  const [name, setName] = useState("");
  const [weightStr, setWeightStr] = useState("65");
  const [gender, setGender] = useState<Gender>("male");
  const [activity, setActivity] = useState<ActivityLevel>("moderate");

  // Errors
  const [weightError, setWeightError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  const parsedWeight = parseFloat(weightStr);
  const isWeightValid =
    !isNaN(parsedWeight) &&
    parsedWeight >= WEIGHT_MIN &&
    parsedWeight <= WEIGHT_MAX;

  // Calculated preview target
  const computedTarget = isWeightValid
    ? calculateWaterTarget(parsedWeight, activity, gender)
    : 2000;
  const glassCount = Math.round(computedTarget / GLASS_ML);

  const handleStep2Next = () => {
    let valid = true;

    if (name.length > NAME_MAX_LENGTH) {
      setNameError(strings.onboarding.nameError);
      valid = false;
    } else {
      setNameError(null);
    }

    if (!isWeightValid) {
      setWeightError(strings.onboarding.weightError);
      valid = false;
    } else {
      setWeightError(null);
    }

    if (valid) {
      setStep(3);
    }
  };

  const handleFinish = () => {
    completeOnboarding({
      name: name.trim() || undefined,
      weight: parsedWeight,
      gender,
      activity,
    });
    onFinish?.();
  };

  return (
    <Screen scrollable className="flex-1">
      {/* Step Indicator */}
      <View className="flex-row items-center justify-center my-4 gap-2">
        {[1, 2, 3].map((s) => (
          <View
            key={s}
            className={`h-2 rounded-full ${
              step === s
                ? "w-8 bg-primary dark:bg-primary-400"
                : step > s
                  ? "w-2 bg-primary-300 dark:bg-primary-700"
                  : "w-2 bg-border dark:bg-border-dark"
            }`}
          />
        ))}
      </View>

      {/* STEP 1: Welcome & Identity */}
      {step === 1 && (
        <View className="flex-1 justify-center py-8">
          <Card className="p-6 items-center">
            <View className="w-20 h-20 rounded-full bg-primary-100 dark:bg-primary-900 items-center justify-center mb-6">
              <Droplet size={48} color={primaryColor} />
            </View>

            <Text className="text-3xl font-sans-bold text-textPrimary dark:text-textPrimary-dark mb-2 text-center">
              {strings.onboarding.step1Title}
            </Text>
            <Text className="text-base font-sans text-textMuted dark:text-textMuted-dark mb-8 text-center leading-relaxed">
              {strings.onboarding.step1Subtitle}
            </Text>

            <Button
              title={strings.onboarding.next}
              onPress={() => setStep(2)}
              size="lg"
              style={{ width: "100%" }}
            />
          </Card>
        </View>
      )}

      {/* STEP 2: Input Profile */}
      {step === 2 && (
        <View className="flex-1 py-4">
          <Text className="text-2xl font-sans-bold text-textPrimary dark:text-textPrimary-dark mb-1">
            {strings.onboarding.step2Title}
          </Text>
          <Text className="text-sm font-sans text-textMuted dark:text-textMuted-dark mb-6">
            {strings.onboarding.step2Subtitle}
          </Text>

          {/* Name input (Optional) */}
          <Card className="mb-4">
            <Text className="text-sm font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-2">
              {strings.onboarding.nameLabel}
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              maxLength={NAME_MAX_LENGTH}
              placeholder={strings.onboarding.namePlaceholder}
              placeholderTextColor={textMuted}
              className="bg-background dark:bg-background-dark border border-border dark:border-border-dark rounded-xl px-4 py-3 text-base text-textPrimary dark:text-textPrimary-dark font-sans"
            />
            {nameError && (
              <Text className="text-xs text-danger font-sans mt-1">
                {nameError}
              </Text>
            )}
          </Card>

          {/* Weight input (Required) */}
          <Card className="mb-4">
            <Text className="text-sm font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-2">
              {strings.onboarding.weightLabel} *
            </Text>
            <TextInput
              value={weightStr}
              onChangeText={(text) => {
                setWeightStr(text);
                setWeightError(null);
              }}
              keyboardType="numeric"
              placeholder={strings.onboarding.weightPlaceholder}
              placeholderTextColor={textMuted}
              className="bg-background dark:bg-background-dark border border-border dark:border-border-dark rounded-xl px-4 py-3 text-base text-textPrimary dark:text-textPrimary-dark font-sans"
            />
            {weightError && (
              <Text className="text-xs text-danger font-sans mt-1">
                {weightError}
              </Text>
            )}
          </Card>

          {/* Gender selection */}
          <Card className="mb-4">
            <Text className="text-sm font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-2">
              {strings.onboarding.genderLabel}
            </Text>
            <SegmentedControl
              segments={[
                { label: strings.onboarding.male, value: "male" },
                { label: strings.onboarding.female, value: "female" },
              ]}
              selected={gender}
              onSelect={(val) => setGender(val as Gender)}
            />
          </Card>

          {/* Activity Level selection */}
          <Card className="mb-6">
            <Text className="text-sm font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-3">
              {strings.onboarding.activityLabel}
            </Text>
            <View className="gap-2">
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
                    className={`flex-row items-center justify-between p-3 rounded-xl border ${
                      isActive
                        ? "bg-primary-100 dark:bg-primary-900 border-primary dark:border-primary-400"
                        : "border-border dark:border-border-dark bg-surface dark:bg-surface-dark"
                    }`}
                  >
                    <Text
                      className={`text-sm font-sans-semibold ${
                        isActive
                          ? "text-primary-700 dark:text-primary-200"
                          : "text-textPrimary dark:text-textPrimary-dark"
                      }`}
                    >
                      {item.label}
                    </Text>
                    {isActive && (
                      <CheckCircle2 size={18} color={primaryColor} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </Card>

          <Button
            title={strings.onboarding.next}
            onPress={handleStep2Next}
            size="lg"
            style={{ width: "100%" }}
          />
        </View>
      )}

      {/* STEP 3: Target Preview */}
      {step === 3 && (
        <View className="flex-1 py-4 justify-center">
          <Card className="p-6 items-center mb-6">
            <Text className="text-xl font-sans-bold text-textPrimary dark:text-textPrimary-dark mb-1 text-center">
              {strings.onboarding.step3Title}
            </Text>
            <Text className="text-sm font-sans text-textMuted dark:text-textMuted-dark mb-6 text-center">
              {strings.onboarding.step3Subtitle}
            </Text>

            {/* Target Display */}
            <View className="bg-primary-50 dark:bg-primary-950 border border-primary-200 dark:border-primary-800 rounded-2xl p-6 items-center w-full mb-4">
              <Text className="text-4xl font-sans-bold text-primary-800 dark:text-primary-300">
                {computedTarget} {strings.home.ml}
              </Text>
              <Text className="text-base font-sans-semibold text-primary-700 dark:text-primary-200 mt-1">
                {strings.onboarding.glassEquivalent(glassCount)}
              </Text>
            </View>


            {/* Formula Disclaimer */}
            <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark text-center leading-relaxed mb-6">
              {strings.onboarding.disclaimer}
            </Text>

            <View className="flex-row gap-3 w-full">
              <Button
                title="Ubah Data"
                variant="secondary"
                onPress={() => setStep(2)}
                style={{ flex: 1 }}
              />
              <Button
                title={strings.onboarding.finish}
                variant="primary"
                onPress={handleFinish}
                style={{ flex: 2 }}
              />
            </View>
          </Card>
        </View>
      )}
    </Screen>
  );
}
