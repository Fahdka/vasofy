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
- **Total Unit Tests:** 65
- **Status:** PASS 100%

```bash
npm test
```

### Daftar Test Suite

| Test Suite File | Deskripsi & Cakupan Pengujian | Jumlah Test | Status |
| :--- | :--- | :---: | :---: |
| `notificationService.test.ts` | Pengujian idempoten `cancelAll`, permission check, skip hari ini jika target tercapai, formula rolling window, error resilience, dan variasi pesan | 18 | PASS |
| `date.test.ts` | Pengujian helper format tanggal, jam, dan date key YYYY-MM-DD | 9 | PASS |
| `hydrationStore.test.ts` | Pengujian Zustand store hydration, CRUD log, undo/redo, kalkulasi streak, dan persistensi profil | 7 | PASS |
| `badgeRules.test.ts` | Pengujian aturan pembukaan badge (Tetes Pertama, Terhidrasi, Awal Streak, Pejuang Mingguan, Master Bulanan, Melampaui Target) | 6 | PASS |
| `selectors.test.ts` | Pengujian selector progres harian dan agregasi log | 6 | PASS |
| `calculateWaterTarget.test.ts` | Pengujian rumus kebutuhan air harian berbasis BB, gender, aktivitas, dan clamping 1000–5000 ml | 5 | PASS |
| `streak.test.ts` | Pengujian fungsi kalkulasi streak harian berturut-turut dengan penanganan gap hari dan zona waktu | 5 | PASS |
| `statsSelectors.test.ts` | Pengujian selector data grafik harian, mingguan, dan bulanan untuk layar Statistik | 4 | PASS |
| `slots.test.ts` | Pengujian pembuat slot pengingat harian (`buildReminderSlots`) dan jendela jadwal (`buildScheduleWindow`) | 3 | PASS |
| `generateDummyData.test.ts` | Pengujian utilitas debug pembuatan log simulasi harian | 2 | PASS |

---

## 📱 Checklist Pengujian Manual (QA)

Berikut adalah checklist manual untuk memverifikasi fungsionalitas aplikasi di HP / Expo Go:

### 1. Onboarding & Target Calculation
- [x] Isi nama (opsional), berat badan `65 kg`, gender `Male`, aktivitas `Moderate`.
- [x] Target hidrasi terhitung otomatis sebesar `2650 ml` (`≈ 13 gelas @ 200 ml`).
- [x] Cek kontras teks pada box target hidrasi di Mode Terang dan Mode Gelap.

### 2. Beranda & Log Hidrasi
- [x] Ketuk preset wadah (Gelas `+200 ml`, Botol Kecil `+330 ml`, Botol Sedang `+600 ml`, atau Tumbler `+1000 ml`) → Ring progres animasi bertambah, snackbar log muncul.
- [x] Ketuk tombol Undo/Hapus pada item log → Progres berkurang secara akurat.
- [x] Tambah hidrasi hingga 100% target → Toast ucapan selamat / lencana muncul.

### 3. Smart Hydration Reminder (Skenario Uji Notifikasi Real - WAJIB Development Build)

> [!IMPORTANT]
> **PEMBERITAHUAN PENGUJIAN NOTIFIKASI REAL:**
> Seluruh 9 skenario uji notifikasi lokal di bawah ini **WAJIB diuji menggunakan Development Build / Release APK** (`eas build --profile development` atau `npx expo run:android`), karena di runtime **Expo Go** modul notifikasi sengaja di-skip (*graceful degradation*) untuk mencegah crash sistem Android.
>
> Status skenario 1–8 di bawah masih `[ ]` karena baru teruji pada level **unit test / simulasi kode** (`notificationService.test.ts` dan `slots.test.ts`) dan masih **menunggu konfirmasi uji langsung di HP** pada build non-Expo Go.

- [ ] **Skenario 1: Izin Notifikasi (Diizinkan & Ditolak)** *(uji level kode/simulasi; menunggu konfirmasi uji HP)*
  - **Langkah Uji:**
    1. *Uji Izin Ditolak:* Install/reset app, buka Pengaturan, aktifkan pengingat. Saat OS meminta izin, pilih "Tolak/Don't allow".
    2. *Uji Izin Diizinkan:* Matikan lalu hidupkan lagi sakelar, pilih "Izinkan/Allow".
  - **Ekspektasi Hasil:**
    - Jika ditolak: Sakelar otomatis kembali mati, banner peringatan oranye muncul dengan tombol "Buka Pengaturan HP".
    - Jika diizinkan: Sakelar aktif, banner peringatan hilang, slot jam pengingat tampil, dan sistem menjadwalkan notifikasi lokal.

- [ ] **Skenario 2: Penjadwalan Tepat Waktu** *(uji level kode/simulasi; menunggu konfirmasi uji HP)*
  - **Langkah Uji:** Atur Jam Mulai `08:00`, Jam Selesai `20:00`, Interval `1 Jam`. Ubah jam HP ke `07:59`.
  - **Ekspektasi Hasil:** Tepat pada pukul `08:00:00`, notifikasi lokal Vasofy berdering/muncul di notification tray dengan suara/vibrasi standar dan judul/isi kontekstual ("Waktunya minum air!").

- [ ] **Skenario 3: Pembatasan Jam Sunyi (Quiet Hours / Di Luar Rentang)** *(uji level kode/simulasi; menunggu konfirmasi uji HP)*
  - **Langkah Uji:** Atur Jam Mulai `08:00`, Jam Selesai `20:00`. Ubah jam HP ke `21:00`, `22:00`, atau `03:00` dini hari.
  - **Ekspektasi Hasil:** Tidak ada notifikasi yang muncul di notification tray di luar rentang jam `08:00` - `20:00`.

- [ ] **Skenario 4: Pembatalan Otomatis Saat Target Harian Tercapai** *(uji level kode/simulasi; menunggu konfirmasi uji HP)*
  - **Langkah Uji:** Di jam aktif pengingat (misal 10:00), tambah log hidrasi di Beranda hingga target harian 100% tercapai. Tunggu jadwal berikutnya (12:00).
  - **Ekspektasi Hasil:** Fungsi `syncReminders` membatalkan sisa jadwal notifikasi untuk sisa hari ini (`d=0` dilewati). Notifikasi pukul 12:00 dan seterusnya untuk hari ini TIDAK berdering.

- [ ] **Skenario 5: Reset & Penjadwalan Ulang Otomatis Hari Berikutnya** *(uji level kode/simulasi; menunggu konfirmasi uji HP)*
  - **Langkah Uji:** Setelah target hari ini tercapai (skenario 4), ubah tanggal HP ke besok pagi pukul `07:59` (hari baru di mana progres minum masih 0 ml).
  - **Ekspektasi Hasil:** Sistem *rolling window* (7 hari) mengaktifkan kembali notifikasi untuk hari baru. Notifikasi tepat muncul pukul `08:00` esok harinya.

- [ ] **Skenario 6: Sinkronisasi Ulang Sinkron Jadwal Notifikasi Real (Bukan Cuma Preview UI)** *(uji level kode/simulasi; menunggu konfirmasi uji HP)*
  - **Langkah Uji:** Ubah interval pengingat dari `2 Jam` ke `1 Jam` atau ubah Jam Selesai dari `20:00` ke `22:00`. Periksa jadwal OS via `Notifications.getAllScheduledNotificationsAsync()`.
  - **Ekspektasi Hasil:** Seluruh jadwal lama di-cancel (`cancelAllScheduledNotificationsAsync`) dan jadwal baru dengan slot jam yang diperbarui langsung terdaftar di OS system notification manager.

- [ ] **Skenario 7: Penanganan Melewati Tengah Malam (Midnight Rollover)** *(uji level kode/simulasi; menunggu konfirmasi uji HP)*
  - **Langkah Uji:** Biarkan aplikasi atau ubah jam HP dari `23:59` ke `00:01`.
  - **Ekspektasi Hasil:** Log hidrasi hari sebelumnya terarsipkan dengan aman, target hari baru di-reset ke 0 ml, dan jadwal pengingat untuk hari baru beroperasi normal tanpa error/duplicate notification.

- [ ] **Skenario 8: App Ditutup Penuh (Killed/Terminated State)** *(menunggu konfirmasi uji HP pada build non-Expo Go)*
  - **Langkah Uji:** Aktifkan pengingat, atur jadwal terdekat (misal 2 menit lagi). Tutup aplikasi sepenuhnya dari Recent Apps (Force Stop / Swiped away).
  - **Ekspektasi Hasil:** Notifikasi tetap muncul tepat waktu di notification tray Android/iOS karena diproses oleh OS AlarmManager / NotificationCenter native.

- [ ] **Skenario 9: Interaksi Tap Notifikasi** *(kemungkinan tidak lolos di v1.0.0)*
  - **Langkah Uji:** Saat notifikasi Vasofy muncul di notification tray, ketuk/tap banner notifikasi tersebut saat terakhir membuka tab selain Beranda.
  - **Ekspektasi Hasil:** Aplikasi Vasofy terbuka secara otomatis dan mengarahkan pengguna langsung ke tab **Beranda** (Home Tab).
  - **Catatan Diketahui:** Pada `App.tsx`, `navigationRef` yang dipakai di `addNotificationResponseListener` belum diteruskan ke `RootNavigator` / `NavigationContainer`. Akibatnya, mengetuk notifikasi akan membuka aplikasi (`singleTask`), tetapi **kemungkinan tidak lolos** untuk perpindahan otomatis ke tab Beranda jika sebelumnya berada di tab Statistik atau Pengaturan.

---

### 4. Layar Statistik & Badges
- [x] Pindah ke Tab Statistik → Grafik harian, mingguan, dan bulanan terlepas dari data log yang ada.
- [x] Nilai rata-rata dan total mingguan terhitung secara akurat.
- [x] Daftar lencana (Badges) menampilkan status terkunci / terbuka dengan warna kontras tinggi.
- [x] Ketuk lencana terkunci → Modal deskripsi syarat pembukaan lencana muncul.

### 5. Rekalkulasi Pengaturan & Profil
- [x] Buka Pengaturan → Ubah berat badan dari `65 kg` ke `70 kg` → Target hidrasi diperbarui secara otomatis.
- [x] Kembali ke Beranda → Target hidrasi baru langsung tefleksi pada ring progres (*GlassFill*).
- [x] Ubah preferensi tema (Light / Dark) → Tampilan seluruh layar menyesuaikan secara instan.

### 6. Layar Debug & Reset State
- [x] Buka Layar Debug Data (tombol ikon Bug di Pengaturan).
- [x] Ketuk "Isi Data Dummy 30 Hari" → Log simulasi terisi, streak dan grafik langsung terbarui.
- [x] Ketuk "Reset Semua Data" → Dialog konfirmasi muncul, setelah dikonfirmasi aplikasi kembali ke status bersih.

### 7. Mode Gelap, Aksesibilitas & Safe Area
- [x] Ubah tema HP ke Dark Mode → Semua layar (Beranda, Statistik, Pengaturan, Debug) menyesuaikan warna dengan kontras tinggi.
- [x] Navigasi Bottom Tabs → Tab Bar tidak menutupi konten paling bawah (menggunakan inset padding safe area `useBottomTabBarHeight()`).
- [x] Semua tombol ikon memiliki `accessibilityLabel` dan `accessibilityRole="button"`.
- [x] Semua area sentuh interaktif memiliki tinggi minimal 44×44 dp.

---

## 📦 Checklist Uji Manual — Build Release APK (v1.0.0)

Checklist ini khusus memverifikasi **build release standalone** (`app-release.apk`) tanpa Metro bundler dan tanpa `adb reverse`.

### ✅ Sudah Diverifikasi Agent (via `adb`, `logcat`, & `screencap`)
- [x] Build release (`npx expo run:android --variant release --no-bundler`) sukses dan terpasang di `SM_A155F` (`RR8X1015X4Y`) tanpa konflik tanda tangan.
- [x] Verifikasi mandiri tanpa Metro (`port 8081` kosong) dan tanpa `adb reverse` (`adb reverse --list` kosong): aplikasi terbuka melalui `am start -n com.vasofy.app/.MainActivity`, proses berjalan (`PID 26995`), dan `logcat` bebas crash fatal maupun error koneksi Metro.
- [x] Pengambilan screenshot layar **Pengaturan** bagian paling bawah (`screencap`) mengonfirmasi kartu **"Pengembang (DEV)"** tidak muncul di build release.

### ⏳ Wajib Diuji Manual oleh Pengguna di HP
> [!NOTE]
> Ini adalah **pertama kalinya** notifikasi lokal diuji di build non-Expo Go secara mandiri. Pengujian notifikasi nyata membutuhkan waktu menunggu sesuai jadwal atau perubahan jam perangkat.

1. **Pemisahan Fitur Developer**
   - [ ] Buka tab **Pengaturan**, gulir hingga paling bawah, pastikan tidak ada menu **"Pengembang (DEV)"**, **Data Debug**, maupun **Pratinjau Desain**.
2. **Alur Utama & UI Interaktif**
   - [ ] **Onboarding** *(jika menguji pada instalasi bersih/reset)*: pengisian nama opsional, berat badan, jenis kelamin, tingkat aktivitas, dan kalkulasi target harian.
   - [ ] **Beranda**: tambah air via preset cepat & input kustom, hapus log, ketuk **Urungkan** pada snackbar, modal selebrasi saat target tercapai.
   - [ ] **Modal Swipe**: buka modal (misal Tambah Cepat / Kustom), tarik/swipe ke bawah untuk menutup modal dengan mulus.
   - [ ] **Statistik**: ganti tampilan 7 Hari / 30 Hari, cek rata-rata, streak, hari terbaik, dan koleksi lencana.
   - [ ] **Toggle Tema**: uji perubahan tema **Sistem / Terang / Gelap** di Pengaturan dan pastikan kontras teks tetap jelas.
3. **Notifikasi Pengingat Nyata (Non-Expo Go)**
   - [ ] **Izin Notifikasi**: uji permintaan izin `POST_NOTIFICATIONS` (terima & tolak → pastikan banner peringatan dan tombol *Buka Pengaturan* muncul saat ditolak).
   - [ ] **Jadwal Tepat Waktu**: tunggu slot jadwal pengingat nyata tiba dan pastikan notifikasi Vasofy muncul di tray notifikasi.
   - [ ] **Di Luar Rentang Jam**: pastikan tidak ada notifikasi yang berbunyi sebelum `Jam mulai` atau sesudah `Jam selesai`.
   - [ ] **Berhenti Setelah Target Tercapai**: penuhi target harian 100%, lalu tunggu jam pengingat berikutnya di hari yang sama dan pastikan notifikasi tidak berbunyi lagi hingga hari berikutnya.
   - [ ] **Tap Notifikasi *(kemungkinan tidak lolos)***: ketuk notifikasi saat berada di tab lain; aplikasi terbuka, namun perpindahan otomatis ke tab Beranda kemungkinan belum berjalan karena `navigationRef` di `App.tsx` belum dihubungkan ke `RootNavigator`.
4. **Aset Visual Build Release**
   - [ ] **Font**: `Plus Jakarta Sans` (Regular, Medium, SemiBold, Bold) tampil konsisten di seluruh layar (build release tidak memakai aset dev Metro).
   - [ ] **Ikon Aplikasi & Notifikasi**: ikon launcher Vasofy di home screen/app drawer serta ikon monokrom notifikasi di status bar tampil benar.
   - [ ] **Splash Screen**: layar splash (`#0F172A` dengan ikon Vasofy) tampil normal saat cold launch tanpa artefak atau kedipan.
