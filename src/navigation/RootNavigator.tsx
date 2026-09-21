import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { OnboardingScreen } from "@/features/onboarding/OnboardingScreen";
import { TabNavigator } from "./TabNavigator";
import { DesignPreviewScreen } from "@/features/settings/DesignPreview";
import { DebugDataScreen } from "@/features/settings/DebugData";
import { useHydrationStore } from "@/store/hydrationStore";

export type RootStackParamList = {
  Onboarding: undefined;
  MainTabs: undefined;
  DesignPreview: undefined;
  DebugData: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const onboardingCompleted = useHydrationStore(
    (s) => s.onboardingCompleted,
  );

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={onboardingCompleted ? "MainTabs" : "Onboarding"}
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Onboarding">
          {({ navigation }) => (
            <OnboardingScreen
              onFinish={() => navigation.replace("MainTabs")}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="MainTabs" component={TabNavigator} />

        {__DEV__ && (
          <>
            <Stack.Screen
              name="DesignPreview"
              component={DesignPreviewScreen}
              options={{
                headerShown: true,
                headerTitle: "Design Preview",
                headerBackTitle: "Kembali",
              }}
            />
            <Stack.Screen
              name="DebugData"
              component={DebugDataScreen}
              options={{
                headerShown: true,
                headerTitle: "Debug Data",
                headerBackTitle: "Kembali",
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
