/**
 * Environment Detection — Vasofy
 *
 * Menyediakan fungsi utilitas untuk mendeteksi lingkungan runtime,
 * terutama untuk membedakan Expo Go dari Development Build / Production.
 */

import Constants, { ExecutionEnvironment } from "expo-constants";

/**
 * True jika aplikasi sedang berjalan di dalam Expo Go.
 *
 * Deteksi menggunakan dua metode (untuk kompatibilitas luas):
 * 1. `Constants.executionEnvironment === ExecutionEnvironment.StoreClient`
 *    — API resmi yang direkomendasikan sejak Expo SDK 46+.
 * 2. `Constants.appOwnership === "expo"` — fallback legacy.
 *
 * Digunakan untuk menonaktifkan fitur yang tidak tersedia di Expo Go
 * (misalnya, expo-notifications di SDK 53+).
 */
export const IS_EXPO_GO: boolean =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
  Constants.appOwnership === "expo";

/**
 * Fungsi wrapper untuk `IS_EXPO_GO`.
 * Berguna untuk konteks di mana fungsi lebih mudah di-mock daripada konstanta.
 */
export function isRunningInExpoGo(): boolean {
  return IS_EXPO_GO;
}
