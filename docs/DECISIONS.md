# Vasofy — Architectural & Version Decisions

## Environment & Core SDK Versions

- **Expo SDK**: `~57.0.24`
- **React Native**: `0.86.3`
- **React**: `19.2.3`
- **TypeScript**: `~6.0.3`
- **NativeWind**: `^4.2.7`
- **Tailwind CSS**: `^3.4.19` (Pinned to 3.4 for NativeWind v4 compatibility)
- **React Native Reanimated**: `4.5.1`
- **React Native Worklets**: `0.10.1`
- **Babel Preset Expo**: `57.0.12`
- **React Native SVG**: `15.15.4`
- **Lucide Icons**: `^1.47.0` (`lucide-react-native`)
- **React Navigation**: `@react-navigation/native` `^7.4.1`, `native-stack` `^7.19.2`, `bottom-tabs` `^7.19.2`
- **Day.js**: `^1.11.23`
- **Zustand**: `^5.0.15`
- **AsyncStorage**: `@react-native-async-storage/async-storage` `2.2.0`
- **Expo Notifications**: `expo-notifications` `~57.0.21`

## Key Setup Decisions

1. **Scaffold Directory**: Directly initialized in repository root (`VasoFy/`) while preserving existing `.git` repository and history. `package.json` name is lowercase `"vasofy"`.
2. **NativeWind v4 + Reanimated 4 Setup**:
   - Reanimated v4 worklet engine operates automatically via `babel-preset-expo`. No manual duplicate `react-native-reanimated/plugin` in `babel.config.js`.
   - Metro wrapped using `withNativeWind(config, { input: "./global.css" })`.
3. **Path Alias Resolution**:
   - Expo SDK 57 supports `tsconfig.json` path aliases natively (`@/*` → `src/*`). No `babel-plugin-module-resolver` needed.
   - `jest.config.js` maps `^@/(.*)$` → `<rootDir>/src/$1`.
4. **Theme & Dark Mode**:
   - Follows system appearance natively (`useColorScheme` + NativeWind).
   - SVG colors in `GlassFill` programmatically driven by `useThemeColors` hook referencing `src/constants/theme.ts`.
5. **Component Organization**:
   - `DesignPreviewScreen` placed under `src/features/settings/DesignPreview.tsx` and exposed via Settings screen in `__DEV__` mode.
   - Screen components placed under feature directories: `src/features/{hydration,onboarding,settings,statistics}/`.
6. **Jest Configuration**:
   - Configured with `jest-expo` preset and `jest.globalSetup.js` setting `TZ = 'Asia/Jakarta'` for cross-platform date consistency.
7. **Reanimated Strict Mode Warning Handling**:
   - **Context**: Reanimated 4.5.1 strict mode logs `"Reading from value during component render"` when `react-native-css-interop` (NativeWind v4.2.7) evaluates CSS transitions via `useReducer` during render.
   - **Code Audit**: Verified our application code (`GlassFill`, `ProgressBar`, `Snackbar`). Confirmed no `.value` is read during render in custom components. Removed `transition-all` from `OnboardingScreen.tsx`.
   - **Logger Configuration**: Added `configureReanimatedLogger({ level: ReanimatedLogLevel.warn, strict: false })` at top level of `App.tsx` to handle NativeWind v4 interop warning cleanly.
8. **Smart Hydration Reminder Strategy**:
   - **Rolling Window 7 Hari**: Menjadwalkan pengingat hingga 7 hari ke depan untuk menghormati batas ~60 notifikasi tertunda (iOS limit 64). Formula jumlah hari `min(7, max(1, floor(60 / slotsPerDay)))`.
   - **Target Reached Logic**: Hari ini (`d=0`) otomatis dilewati jika `isTodayTargetReached === true`, sehingga pengguna tidak diganggu oleh notifikasi minum saat target hidrasi hari itu sudah terpenuhi.
   - **Idempoten & Debounced Sync**: `syncReminders` selalu membatalkan seluruh jadwal notifikasi yang ada sebelum menjadwalkan ulang. Dipanggil via hook `useReminderSync` dengan debounce 500ms saat store hydrate, app foreground (`AppState`), perubahan pengaturan, atau pencapaian target.
   - **Android Channel & Icon**: Menggunakan channel `vasofy-reminders` dengan pentingnya `HIGH`, warna aksen cyan `#06B6D4`, serta konfigurasi notification icon putih monokrom di `app.json`.
9. **Keputusan Build Release Android (v1.0.0)**:
   - **Versi & `versionCode`**: `app.json` menyetel `"version": "1.0.0"` dan secara eksplisit menambahkan `"versionCode": 1` di bawah `"android"`. Karena direktori `android/` sudah ada (dan di-ignore oleh `.gitignore`) serta `expo prebuild` tidak dijalankan ulang saat `npx expo run:android --variant release`, nilai efektif saat build berasal dari `android/app/build.gradle` (`versionCode 1`, `versionName "1.0.0"`).
   - **Target ABI (`armeabi-v7a,arm64-v8a`)**: Berbeda dengan build `debug` yang disaring `@expo/cli` ke ABI perangkat terhubung saja (`arm64-v8a`), build `release` membaca `reactNativeArchitectures` dari `android/gradle.properties`. Nilainya diubah dari 4 ABI default (`armeabi-v7a,arm64-v8a,x86,x86_64`) menjadi `armeabi-v7a,arm64-v8a` agar kompatibel dengan perangkat fisik Android 32-bit & 64-bit sekaligus memangkas ukuran APK (~51,6 MiB) serta menghindari beban/risiko kompilasi CMake `x86`/`x86_64` di Windows. *(Catatan: `android/gradle.properties` di-ignore git sehingga perubahan ini didokumentasikan di sini.)*
   - **Keystore Penandatangan**: Tetap menggunakan `android/app/debug.keystore` (`signingConfig signingConfigs.debug` pada `buildTypes.release` di `android/app/build.gradle`, SHA-1 `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`). Implikasi: APK siap dibagikan/dipasang untuk pengujian internal dan dapat menimpa build debug tanpa konflik tanda tangan, tetapi **tidak** dapat diunggah ke Google Play Store dan tidak mendukung upgrade langsung ke build dengan keystore produksi tanpa uninstall terlebih dahulu.
   - **Isolasi Fitur Developer (`__DEV__`)**: Menambahkan guard `if (!__DEV__) { return null; }` pada `src/features/settings/DesignPreview.tsx` agar sejajar dengan `DebugData.tsx`, melengkapi guard `__DEV__` yang sudah ada di `RootNavigator.tsx` (tanpa prop `linking`) dan `SettingsScreen.tsx` tanpa mengubah navigasi yang telah dibekukan.

