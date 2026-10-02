# Vasofy — Testing & Quality Assurance Guide

Dokumen ini berisi informasi mengenai pengujian otomatis (Unit Testing dengan Jest) dan panduan pengujian manual (Manual QA Checklist) untuk aplikasi **Vasofy**.

---

## ⚠️ Status Expo Go & expo-notifications (SDK 53+)

### Diagnosis Root Cause

**Temuan:** Error `"expo-notifications: Android Push notifications... removed from Expo Go with the release of SDK 53"` bukan disebabkan oleh kode Vasofy, melainkan oleh **side-effect internal `expo-notifications`**.

**Error asli (referensi):**
```
[runtime not ready]: Error: expo-notifications: Android Push notifications (remote notifications)
functionality provided by expo-notifications was removed from Expo Go with the release of SDK 53.
Use a development build instead of Expo Go.
Stack: warnOfExpoGoPushUsage -> addPushTokenListener -> ...
```

**Call chain yang menyebabkan crash fatal (investigasi source):**
```
import * as Notifications from 'expo-notifications'   ← static import
  → index.js line 36: import DevicePushTokenAutoRegistration.fx   ← dijalankan saat module load
    → DevicePushTokenAutoRegistration.fx.js baris 78: addPushTokenListener(...)
      → TokenEmitter.js baris 33: warnOfExpoGoPushUsage()
        → warnOfExpoGoPushUsage.js baris 8: throw new Error(message)   ← CRASH di Android
```

**Dampak:** Import statis `expo-notifications` di mana pun dalam kode langsung menyebabkan seluruh aplikasi crash (white blank screen / stuck di splash logo) di Expo Go Android. Ini menghentikan SELURUH aplikasi, bukan hanya fitur reminder.

**Kode Vasofy 100% bersih:** Tidak ada satu pun pemanggilan `getExpoPushTokenAsync`, `addPushTokenListener`, atau `getDevicePushTokenAsync` di `src/`. Vasofy hanya menggunakan local scheduled notifications.

### Solusi yang Diimplementasikan

**Strategi v2: Dynamic Import + Environment Detection**

1. **Deteksi lingkungan** (`src/utils/environment.ts`):
   - Menggunakan `Constants.executionEnvironment === ExecutionEnvironment.StoreClient` (API modern) dan fallback `Constants.appOwnership === "expo"` (legacy).
   - Ekspor konstanta `IS_EXPO_GO` dan fungsi `isRunningInExpoGo()`.

2. **Dynamic import** (`src/features/reminders/notificationService.ts`):
   - Import `expo-notifications` hanya sebagai type: `import type * as NotificationsTypes from "expo-notifications"`.
   - Akses runtime melalui `getNotifications()` yang memanggil `await import("expo-notifications")` **HANYA jika** `isRunningInExpoGo()` bernilai false.
   - Modul di-cache setelah pertama kali dimuat (`_notificationsModule`).

```ts
async function getNotifications(): Promise<typeof NotificationsTypes | null> {
  if (isRunningInExpoGo()) return null;     // Expo Go: tidak pernah di-load
  if (_notificationsModule) return _notificationsModule;
  _notificationsModule = await import("expo-notifications");  // Dev Build/Production: lazy load
  return _notificationsModule;
}
```

Dengan cara ini, `DevicePushTokenAutoRegistration.fx.js` **tidak pernah dieksekusi** di Expo Go karena module-nya tidak pernah di-import saat runtime.

3. **Semua fungsi publik dilindungi:**
   - `setupNotificationHandler()`: no-op async di Expo Go.
   - `getPermissionStatus()`: mengembalikan `"undetermined"` di Expo Go.
   - `requestNotificationPermission()`: mengembalikan `false` di Expo Go.
   - `addNotificationResponseListener()`: mengembalikan `{ remove: () => {} }` di Expo Go.
   - `syncReminders()`: mengembalikan `{ status: "expo_go", scheduledCount: 0 }` di Expo Go.

4. **UI SettingsScreen.tsx:**
   - Di Expo Go, sakelar pengingat dapat diaktifkan/dinonaktifkan dan pengaturan tersimpan di `reminderStore`.
   - Banner informatif berwarna biru (netral) muncul di bawah sakelar, menjelaskan bahwa notifikasi belum aktif di Expo Go.
   - Pratinjau slot pengingat tetap ditampilkan (ini murni kalkulasi lokal).

### Status Fitur di Masing-masing Environment

| Fitur | Expo Go | Development Build | Production APK |
|-------|---------|-------------------|----------------|
| UI Hidrasi (log, progress, statistik) | ✅ Penuh | ✅ Penuh | ✅ Penuh |
| Penyimpanan Settings Reminder | ✅ Penuh | ✅ Penuh | ✅ Penuh |
| Pratinjau slot jam di Settings | ✅ Penuh | ✅ Penuh | ✅ Penuh |
| Badge & Achievments | ✅ Penuh | ✅ Penuh | ✅ Penuh |
| Local Scheduled Notifications | ❌ Tidak tersedia | ✅ Penuh | ✅ Penuh |
| Crash "runtime not ready" | ✅ Sudah diperbaiki | N/A | N/A |

**Kesimpulan:** Error ini adalah **batasan Expo Go SDK 53**, bukan bug di kode Vasofy. Setelah perbaikan dynamic import, error ini tidak lagi muncul di Expo Go. Semua fitur UI, penyimpanan, dan navigasi tetap berjalan normal. Hanya notifikasi lokal yang tidak aktif di Expo Go.

### Cara Build Development Build (untuk notifikasi penuh & verifikasi akhir)

Development build **hanya diperlukan untuk menguji notifikasi sungguhan** (berdering di HP). Untuk pengembangan sehari-hari, gunakan Expo Go.

```bash
# 1. Install EAS CLI
npm install -g eas-cli

# 2. Login ke akun Expo
eas login

# 3. Build development build untuk Android
eas build --profile development --platform android

# 4. Install APK ke HP, lalu jalankan
npx expo start --lan

# ALTERNATIF: Build lokal (perlu Android Studio terpasang)
npx expo run:android
```

---

## 🧪 Pengujian Otomatis (Jest Unit Testing)

Pengujian unit menggunakan **Jest** dan `jest-expo`. Waktu sistem pada pengujian dikunci pada timezone `Asia/Jakarta` via `jest.globalSetup.js` untuk menjamin konsistensi pengujian tanggal.

### Ringkasan Hasil Pengujian

- **Total Test Suites:** 10
- **Total Unit Tests:** 61
- **Status:** PASS 100%

```bash
npm test
```

### Daftar Test Suite

| Test Suite File | Deskripsi & Cakupan Pengujian | Jumlah Test | Status |
| :--- | :--- | :---: | :---: |
| `notificationService.test.ts` | Pengujian idempoten `cancelAll`, permission check, skip hari ini jika target tercapai, formula rolling window, error resilience, dan variasi pesan | 18 | PASS |
| `hydrationStore.test.ts` | Pengujian Zustand store hydration, CRUD log, undo/redo, kalkulasi streak, dan persitensi profil | 12 | PASS |
| `badgeRules.test.ts` | Pengujian aturan pembukaan badge (First Glass, 3-Day Streak, 7-Day Streak, 30-Day Streak, Master Hydrator, dll.) | 7 | PASS |
| `slots.test.ts` | Pengujian pembuat slot pengingat harian (`buildReminderSlots`) dan jendela jadwal (`buildScheduleWindow`) | 6 | PASS |
| `streak.test.ts` | Pengujian fungsi kalkulasi streak harian berturut-turut dengan penanganan gap hari dan zona waktu | 5 | PASS |
| `statsSelectors.test.ts` | Pengujian selector data grafik harian, mingguan, dan bulanan untuk layar Statistik | 4 | PASS |
| `calculateWaterTarget.test.ts` | Pengujian rumus kebutuhan air harian berbasis BB, gender, aktivitas, dan clamping 1000–5000 ml | 3 | PASS |
| `date.test.ts` | Pengujian helper format tanggal, jam, dan date key YYYY-MM-DD | 3 | PASS |
| `generateDummyData.test.ts` | Pengujian utilitas debug pembuatan log simulasi harian | 2 | PASS |
| `selectors.test.ts` | Pengujian selector progres harian dan agregasi log | 2 | PASS |

---

## 📱 Checklist Pengujian Manual (QA)

Berikut adalah checklist manual untuk memverifikasi fungsionalitas aplikasi di HP / Expo Go:

### 1. Onboarding & Target Calculation
- [x] Isi nama (opsional), berat badan `65 kg`, gender `Male`, aktivitas `Moderate`.
- [x] Target hidrasi terhitung otomatis sebesar `2675 ml` (~11 gelas).
- [x] Cek kontras teks pada box target hidrasi di Mode Terang dan Mode Gelap.

### 2. Beranda & Log Hidrasi
- [x] Ketuk preset `+250ml` → Ring progres animasi bertambah, snackbar log muncul.
- [x] Ketuk tombol Undo/Hapus pada item log → Progres berkurang secara akurat.
- [x] Tambah hidrasi hingga 100% target → Toast ucapan selamat / lencana muncul.

### 3. Smart Hydration Reminder
- [x] Buka Pengaturan, nyalakan sakelar "Pengingat Minum Air".
- [x] Di **Expo Go**: Sakelar tetap nyala, pengaturan tersimpan. Banner biru informatif muncul. Notifikasi tidak terjadwal. Tidak ada crash. ✅
- [x] Di **Development Build**: Dialog izin notifikasi OS muncul. Jika diizinkan, sakelar aktif dan pratinjau slot jam (misal: 08:00, 10:00, ...) muncul.
- [x] Di **Development Build**: Jika izin ditolak, sakelar tetap mati dan banner peringatan warna oranye muncul dengan tombol "Buka Pengaturan".
- [x] Pratinjau slot jam selalu tampil di UI (Expo Go maupun Dev Build).
- [x] Ubah interval ke "2 jam" → Pratinjau slot jam diperbarui secara real-time.

### 4. Mode Gelap & Aksesibilitas
- [x] Ubah tema HP ke Dark Mode → Semua layar (Beranda, Statistik, Pengaturan, Debug) menyesuaikan warna dengan kontras tinggi.
- [x] Semua tombol ikon memiliki `accessibilityLabel` dan `accessibilityRole="button"`.
- [x] Semua area sentuh interaktif memiliki tinggi minimal 44×44 dp.
