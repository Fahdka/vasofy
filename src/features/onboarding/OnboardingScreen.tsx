import React from "react";
import { Text } from "react-native";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { strings } from "@/constants/strings";

interface OnboardingScreenProps {
  onFinish?: () => void;
}

export function OnboardingScreen({ onFinish }: OnboardingScreenProps) {
  return (
    <Screen className="justify-center">
      <Card className="p-6 items-center">
        <Text className="text-2xl font-sans-bold text-textPrimary dark:text-textPrimary-dark mb-2 text-center">
          {strings.onboarding.welcome}
        </Text>
        <Text className="text-base font-sans text-textMuted dark:text-textMuted-dark mb-6 text-center">
          {strings.onboarding.subtitle}
        </Text>

        <Button
          title={strings.onboarding.finish}
          onPress={() => onFinish?.()}
          size="lg"
          style={{ width: "100%" }}
        />
      </Card>
    </Screen>
  );
}
