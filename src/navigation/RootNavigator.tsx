import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { OnboardingScreen } from "@/features/onboarding/OnboardingScreen";
import { TabNavigator } from "./TabNavigator";
import { DesignPreviewScreen } from "@/features/settings/DesignPreview";

export type RootStackParamList = {
  Onboarding: undefined;
  MainTabs: undefined;
  DesignPreview: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// Initial route simulator for testing navigation shell
const IS_ONBOARDED_INITIAL = true;

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={IS_ONBOARDED_INITIAL ? "MainTabs" : "Onboarding"}
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Onboarding">
          {({ navigation }) => (
            <OnboardingScreen onFinish={() => navigation.replace("MainTabs")} />
          )}
        </Stack.Screen>

        <Stack.Screen name="MainTabs">
          {({ navigation }) => (
            <TabNavigator
              onOpenDesignPreview={() => navigation.navigate("DesignPreview")}
            />
          )}
        </Stack.Screen>

        {__DEV__ && (
          <Stack.Screen
            name="DesignPreview"
            component={DesignPreviewScreen}
            options={{
              headerShown: true,
              headerTitle: "Design Preview",
              headerBackTitle: "Kembali",
            }}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
