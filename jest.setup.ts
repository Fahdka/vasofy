// Jest setup — runs after test framework is installed in the environment
// Add any global mocks or setup here

// Mock expo-constants: pastikan appOwnership !== 'expo' dan
// executionEnvironment !== 'storeClient' saat testing agar
// isRunningInExpoGo() = false di environment.ts / notificationService.ts.
jest.mock("expo-constants", () => ({
  default: {
    appOwnership: "standalone",
    executionEnvironment: "standalone",
  },
  appOwnership: "standalone",
  ExecutionEnvironment: {
    Bare: "bare",
    Standalone: "standalone",
    StoreClient: "storeClient",
  },
}));

// Mock environment utility: pastikan isRunningInExpoGo() = false saat testing
// sehingga notificationService.ts menjalankan jalur kode penuh (dynamic import).
jest.mock("@/utils/environment", () => ({
  IS_EXPO_GO: false,
  isRunningInExpoGo: () => false,
}));

// Silence Reanimated warnings in test output
jest.mock("react-native-reanimated", () => {
  const Reanimated = require("react-native-reanimated/mock");
  Reanimated.default.call = () => {};
  return Reanimated;
});

// Mock expo-haptics
jest.mock("expo-haptics", () => ({
  impactAsync: jest.fn(),
  selectionAsync: jest.fn(),
  notificationAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: "light", Medium: "medium", Heavy: "heavy" },
  NotificationFeedbackType: {
    Success: "success",
    Warning: "warning",
    Error: "error",
  },
}));

