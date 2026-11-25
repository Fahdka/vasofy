# Vasofy 💧

> **Tagline:** *Every glass counts.*

Vasofy adalah aplikasi **Daily Water Tracker & Smart Hydration Reminder** cross-platform (Android & iOS) berbasis **React Native** dan **Expo SDK 57**. Aplikasi ini dirancang untuk membantu pengguna membangun dan menjaga kebiasaan hidrasi harian yang sehat melalui kalkulator target personal berbasis data fisik tubuh, antarmuka visual pelacakan real-time yang intuitif, serta sistem pengingat cerdas (*Smart Hydration Reminder*).

---

## 💡 Filosofi Nama

Nama **Vasofy** disintesis dari dua elemen kata:
- **Vaso-** *(berasal dari Bahasa Latin "vasum / vaso")*: Berarti wadah, gelas, atau pembuluh pelindung cairan kehidupan.
- **-fy** *(akhiran verba pembentuk aksi)*: Berarti tindakan menjadikan atau membiasakan sesuatu (seperti *clarify*, *simplify*).

Secara menyeluruh, **Vasofy** bermakna *"Menjadikan aktivitas minum air dari gelas sebagai kebiasaan harian yang alami, elegan, dan menyehatkan."*

---

## 🚀 Fitur Utama

1. **Onboarding & Kalkulator Target Personalisasi**
   - Menghitung kebutuhan air harian (ml) secara otomatis berdasarkan berat badan, jenis kelamin, dan tingkat aktivitas harian.
   - **Formula:** `(Berat × 35 ml) + Bonus Gender (Pria +250ml) + Bonus Aktivitas (Sedentary +0, Light +200, Moderate +400, Active +600, Very Active +800)`.
   - Hasil diklem dalam rentang aman **1.000 ml – 5.000 ml**.

2. **Beranda & Pencatatan Hidrasi Real-time**
   - Ring visual progres hidrasi interaktif (*GlassFill*) dengan indikator persentase dan sisa kebutuhan harian.
   - **5 Presets Wadah Cepat:** Gelas (200ml), Botol Kecil (250ml), Botol Sedang (300ml), Tumbler (500ml), dan Kustom ml.
   - Riwayat log harian dengan kemampuan hapus (*undoable*) dan perhitungkan kembali secara instan.
   - Modals selebrasi saat target harian berhasil tercapai.

3. **Smart Hydration Reminder (Notifikasi Lokal Terjadwal)**
   - Integrasi `expo-notifications` dengan strategi *rolling window* hingga 7 hari ke depan (maksimal 60 jadwal simultan).
   - Penjadwalan fleksibel berdasarkan jam bangun–tidur (misal: 08:00 – 20:00) dan interval pilihan (1, 2, 3, atau 4 jam).
   - **Fitur Cerdas:** Otomatis membatalkan pengingat sisa hari ini jika target harian pengguna sudah terpenuhi (`isTodayTargetReached`).
   - Variasi pesan pengingat kontekstual dalam Bahasa Indonesia yang ramah.
   - Penanganan izin OS yang komunikatif dengan pemicu pengalihan ke Pengaturan Sistem jika ditolak permanen.

4. **Statistik, Streak & Lencana Pencapaian (Badges)**
   - Grafik riwayat hidrasi harian, mingguan, dan bulanan berbasis `lucide-react-native` dan komponen visual kustom.
   - Perhitungan **Streak** (jumlah hari berturut-turut mencapai target) yang tahan perubahan zona waktu.
   - **System Badges:** Pembukaan lencana penghargaan otomatis (misal: *First Glass*, *3-Day Streak*, *7-Day Streak*, *Hydration Master*).

5. **Pengaturan, Aksesibilitas & Alat Debug**
   - Dukungan Mode Gelap (Dark Mode) dan Mode Terang (Light Mode) otomatis / manual dengan kontras tinggi.
   - Perhitungan ulang target hidrasi otomatis saat profil diubah.
   - Layar **Debug Data** (khusus pengembangan) untuk reset state, membuat data log simulasi, dan menguji notifikasi.

---

## 🧮 Rumus Target Hidrasi & Disclaimer [VERIFIKASI]

Target minum harian dihitung menggunakan standar perhitungan estimasi cairan tubuh:

$$\text{Target (ml)} = \text{Clamp}_{1000}^{5000} \left( (\text{Berat (kg)} \times 35) + \text{Bonus Gender} + \text{Bonus Aktivitas} \right)$$

### Tabel Parameter:

| Parameter | Nilai |
| :--- | :--- |
| **Konstanta Dasar** | $35\text{ ml}$ per kg berat badan |
| **Bonus Gender** | Pria: $+250\text{ ml}$ \| Wanita: $+0\text{ ml}$ |
| **Bonus Aktivitas** | Sedentary: $+0\text{ ml}$<br>Light: $+200\text{ ml}$<br>Moderate: $+400\text{ ml}$<br>Active: $+600\text{ ml}$<br>Very Active: $+800\text{ ml}$ |
| **Batas Aman (Clamping)** | Minimum $1.000\text{ ml}$ (1 L), Maksimum $5.000\text{ ml}$ (5 L) |

> [!IMPORTANT]
> **DISCLAIMER HUKUM & KESEHATAN [VERIFIKASI]:**
> Perhitungan target hidrasi dasar $35\text{ ml/kg}$ (dengan kisaran umum $30\text{--}40\text{ ml/kg}$) merupakan **rule of thumb estimasi umum** untuk individu dewasa sehat, bukan preskripsi medis individual.
> 
> Pengguna disarankan untuk memverifikasi acuan kecukupan air harian secara mandiri melalui referensi ilmiah berikut:
> 1. **EFSA (European Food Safety Authority, 2010)** `[VERIFIKASI]` — Scientific Opinion on Dietary Reference Values for water.
> 2. **NASEM / IOM (National Academies of Sciences, Engineering, and Medicine / Institute of Medicine, 2005)** `[VERIFIKASI]` — Dietary Reference Intakes for Water, Potassium, Sodium, Chloride, and Sulfate.
> 3. **Permenkes No. 28 Tahun 2019** `[VERIFIKASI]` — Angka Kecukupan Gizi (AKG) yang Dianjurkan untuk Masyarakat Indonesia.
> 
> Kebutuhan cairan yang sebenarnya bervariasi berdasarkan kondisi medis (seperti fungsi ginjal atau jantung), iklim/cuaca, status kehamilan/menyusui, serta instruksi dokter.

---

## 🏗️ Arsitektur Sistem & Alur Data (Mermaid Diagram)

```mermaid
graph TD
    subgraph UI Layer
        ONB[OnboardingScreen]
        HM[HomeScreen / GlassFill]
        ST[StatsScreen / Badges]
        SET[SettingsScreen]
    end

    subgraph State Management
        HS[(Zustand hydrationStore)]
        RS[(Zustand reminderStore)]
    end

    subgraph Logic & Calculations
        CALC[calculateWaterTarget]
        STRK[calculateStreak]
        SLOT[buildReminderSlots]
    end

    subgraph Service & System Layer
        ENV[utils/environment.ts]
        NOTIF[notificationService.ts]
        EXPO[expo-notifications / OS]
    end

    ONB -->|Simpan Profil| HS
    HS -->|Berat, Gender, Aktivitas| CALC
    CALC -->|Set dailyTarget| HS

    HM -->|Add / Undo Log| HS
    HS -->|Hitung Log & Target| STRK
    STRK -->|Update Streak & Badges| ST

    SET -->|Ubah Jam & Interval| RS
    RS -->|Trigger Sync| NOTIF
    HS -->|Cek Target Hari Ini| NOTIF
    
    NOTIF -->|Cek Runtime| ENV
    ENV -- Running in Expo Go -->|Bypass / Status expo_go| SET
    ENV -- Development / Production Build -->|Execute Lazy Import| EXPO
```

---

## ⚠️ Keterbatasan Runtime & Penanganan Expo Go

Sejak perilisan **Expo SDK 53**, modul `expo-notifications` tidak lagi mendukung pengiriman push/local notifications di dalam runtime **Expo Go** pada platform Android.

### Strategi Graceful Degradation Vasofy:
1. **Dynamic Lazy Require:** Modul `expo-notifications` tidak diimpor di tingkat teratas (*top-level import*), melainkan dimuat secara dinamis saat runtime melalui helper `getNotifications()`.
2. **Environment Guard (`environment.ts`):** Aplikasi memeriksa status `ExecutionEnvironment.StoreClient`. Jika berjalan di Expo Go, modul `expo-notifications` **TIDAK PERNAH dimuat**, sehingga terhindar dari *crash fatal* `[runtime not ready]`.
3. **Penyimpanan Pengaturan Tetap Berfungsi:** Di Expo Go, pengguna tetap dapat mengatur jadwal pengingat, dan pengaturan tersimpan dengan aman di `reminderStore`. Tampilan banner biru informatif memberi tahu pengguna bahwa notifikasi berdering membutuhkan *Development Build* atau *Production APK*.

### Keterbatasan yang Diketahui (v1.0.0)
- **Tap Notifikasi & Perpindahan Tab:** Pada `App.tsx`, `navigationRef` yang digunakan di `addNotificationResponseListener` belum diteruskan ke `RootNavigator` / `NavigationContainer`. Mengetuk notifikasi akan membuka aplikasi (`launchMode="singleTask"`), tetapi tidak otomatis berpindah ke tab **Beranda** apabila sebelumnya pengguna berada di tab lain.

---

## 🛠️ Stack Teknologi

- **Core Framework:** Expo SDK 57 (React Native 0.86)
- **Bahasa Pemrograman:** TypeScript ~6.0.3 (Strict Type Checking)
- **Styling & UI:** NativeWind v4 (TailwindCSS 3.4), Reanimated v3, Lucide React Native Icons
- **State Management & Persistensi:** Zustand 5.x + `@react-native-async-storage/async-storage`
- **Date & Time Utilities:** Day.js + React Native Community DateTimePicker
- **Pengujian:** Jest, `jest-expo` (10 Test Suites / 65 Unit Tests)

---

## ⚙️ Panduan Menjalankan & Quality Assurance

### 1. Instalasi Dependensi
```bash
npm install
```

### 2. Menjalankan Mode Pengembang (Expo Go)
```bash
npx expo start
```
*Pindai QR Code dengan aplikasi Expo Go pada perangkat Android/iOS.*

### 3. Eksekusi Pengujian & Audit Kualitas Kode
```bash
# 1. Type Check TypeScript
npx tsc --noEmit

# 2. Linting ESLint (Expo Config)
npx expo lint

# 3. Unit Testing dengan Jest
npm test

# 4. Verifikasi Metro Bundler Build (Android)
npx expo export --platform android

# 5. Audit Kesehatan Proyek Expo
npx expo-doctor
```

---

## 📲 Instalasi APK (Android)

Untuk memasang file `app-release.apk` secara langsung di perangkat Android (sideload di luar Google Play Store):

1. Salin file APK ke perangkat Android, lalu ketuk file tersebut dari aplikasi **File Manager** (atau unduhan browser).
2. **Aktifkan "Pasang aplikasi dari sumber tidak dikenal" (*Install unknown apps*):**
   - Jika muncul prompt *"Demi keamanan, ponsel tidak diizinkan memasang aplikasi yang tidak dikenal dari sumber ini"*, pilih **Setelan / Settings** → aktifkan **Izinkan dari sumber ini** untuk File Manager / browser yang dipakai.
3. **Peringatan Google Play Protect (Wajar untuk APK Non-Play Store):**
   - Android / Google Play Protect biasanya menampilkan peringatan *"Aplikasi tidak dikenal"* atau meminta pemindaian tambahan sebelum memasang. Ini **normal** untuk APK yang didistribusikan secara mandiri di luar Google Play Store. Pilih **Tetap pasang / Install anyway** (atau tunggu pemindaian selesai).
4. **Catatan Penandatanganan (Keystore):**
   - Build release lokal ini masih ditandatangani dengan `debug.keystore` bawaan template untuk keperluan uji coba dan distribusi internal — **bukan** untuk publikasi di Google Play Store. Jika di masa mendatang Anda menginstal versi yang ditandatangani keystore produksi/Play Store, APK lama perlu di-uninstall terlebih dahulu.

---

## 📦 Cara Membuat Build Release (Android)

### Prasyarat Lingkungan (Windows)
- **JDK 17** (`JAVA_HOME` mengarah ke Temurin/OpenJDK 17).
- **Android SDK** (`ANDROID_HOME` terkonfigurasi atau tertulis di `android/local.properties`) beserta **Ninja 1.13.2+** di CMake SDK.
- **Windows Long Paths aktif** (`HKLM\SYSTEM\CurrentControlSet\Control\FileSystem\LongPathsEnabled = 1`) untuk menghindari kegagalan path panjang saat kompilasi C++/CMake.

### Langkah Build
1. Pastikan target ABI di `android/gradle.properties` sesuai kebutuhan (saat ini dikonfigurasi `reactNativeArchitectures=armeabi-v7a,arm64-v8a` untuk perangkat fisik Android 32-bit & 64-bit).
2. Hubungkan perangkat Android dengan USB Debugging aktif (atau jalankan emulator), lalu jalankan:
   ```bash
   npx expo run:android --variant release --no-bundler
   ```
   *(Gunakan `npx expo run:android --variant release` jika ingin bundler tetap berjalan; untuk verifikasi build mandiri, pastikan Metro dimatikan dan tidak ada `adb reverse` aktif.)*
3. Output APK berada di:
   `android/app/build/outputs/apk/release/app-release.apk`
4. **Penting untuk Rilis Play Store:** Sebelum merilis ke Play Store, ganti konfigurasi penandatanganan `buildTypes.release` di `android/app/build.gradle` dari `signingConfigs.debug` ke keystore release produksi milik Anda sendiri (atau gunakan EAS Build).

---

## 🔮 Rencana Pengembangan Masa Depan (Roadmap)

- [ ] **Home Screen Widgets:** Dukungan Widget iOS (WidgetKit) dan Android (AppWidget) untuk mencatat minum air langsung dari layar utama HP.
- [ ] **Integrasi Health Kit:** Sinkronisasi dua arah data hidrasi dengan Apple Health & Google Health Connect / Google Fit.
- [ ] **Kustomisasi Visual & Audio:** Pilihan efek suara notifikasi kustom (gemericik air) dan pilihan avatar botol 3D interaktif.
- [ ] **Social Hydration Challenge:** Fitur berbagi streak dan tantangan hidrasi bersama teman.
