# Vasofy 💧

> **Tagline:** *Every glass counts.*

Vasofy adalah aplikasi **Daily Water Tracker & Smart Hydration Reminder** cross-platform (Android & iOS) berbasis React Native dan Expo. Aplikasi ini dirancang untuk membantu pengguna menjaga hidrasi harian melalui perhitungan target air personal berbasis data tubuh, pelacakan visual yang intuitif, serta pengingat cerdas (*Smart Hydration Reminder*).

---

## 🚀 Fitur Utama

1. **Onboarding & Kalkulator Target Personalisasi**
   - Menghitung kebutuhan air harian (ml) otomatis berdasarkan berat badan, jenis kelamin, dan tingkat aktivitas harian.
   - Rumus: `(Berat × 35 ml) + Bonus Gender (Pria +250ml) + Bonus Aktivitas (Sedentary +0, Light +200, Moderate +400, Active +600, Very Active +800)`.
   - Diklem aman dalam batas **1.000 ml – 5.000 ml**.

2. **Beranda & Pencatatan Hidrasi Real-time**
   - Ring visual progres hidrasi interaktif dengan persentase dan sisa target harian.
   - Presets cepat (+200ml, +250ml, +300ml, +500ml) serta input kustom jumlah ml.
   - Log harian yang dapat disunting (hapus/kurangi entri) secara fleksibel.

3. **Smart Hydration Reminder (Notifikasi Lokal Terjadwal)**
   - Integrasi `expo-notifications` dengan strategi *rolling window* 7 hari.
   - Menjadwalkan pengingat sesuai rentang waktu (misal: 08:00 – 20:00) dan interval pilihan (1, 2, 3, atau 4 jam).
   - **Fitur Cerdas:** Secara otomatis menghentikan pengingat sisa hari ini ketika target harian pengguna sudah tercapai (`isTodayTargetReached`).
   - Variasi 5+ pesan pengingat kontekstual berbasis waktu dan slot.
   - Penanganan izin OS yang ramah pengguna, termasuk deteksi status *denied permanent* dengan shortcut "Buka Pengaturan Sistem".

4. **Statistik & Lencana Pencapaian (Badges)**
   - Grafik riwayat hidrasi harian, mingguan, dan bulanan.
   - Perhitungan Streak (hari berturut-turut mencapai target) yang akurat.
   - Lencana penghargaan interaktif yang terbuka otomatis saat syarat streak atau total volume terpenuhi.

5. **Pengaturan, Tema & Aksesibilitas**
   - Dukungan Mode Gelap (Dark Mode) dan Mode Terang (Light Mode) yang konsisten di seluruh layar.
   - Rekalkulasi target hidrasi saat berat badan atau aktivitas berubah.
   - Alat Debug Data (DEV) untuk reset state, pengisian data dummy, dan simulasi notifikasi.

---

## 🛠️ Stack Teknologi

- **Framework:** Expo SDK 57 (React Native 0.86)
- **Language:** TypeScript 5.x (Strict Mode)
- **Styling:** NativeWind v4 (TailwindCSS 3.4) + Vanilla CSS System
- **State Management:** Zustand 5.x (`hydrationStore`, `reminderStore` dengan `AsyncStorage` persistence)
- **Notifikasi:** `expo-notifications` ~57.0.21
- **Icons & UI:** Lucide React Native, Reanimated v3, React Native Community DateTimePicker

---

## 📂 Struktur Proyek

```text
VasoFy/
├── assets/                  # Ikon aplikasi, splash screen, dan notification icon
├── docs/                    # Dokumentasi arsitektur, keputusan, dan pengujian
│   ├── DECISIONS.md         # Keputusan teknis & pendaftaran versi
│   ├── SPEC.md              # Spesifikasi spesifikasi bisnis & rumus
│   └── TESTING.md           # Panduan pengujian & daftar pengujian otomatis
├── src/
│   ├── components/          # Komponen UI reusable (Screen, Card, Button, Modal, dll)
│   ├── constants/           # Tema warna, konfigurasi, dan lokalisasi Bahasa Indonesia
│   ├── features/
│   │   ├── calculator/      # Logika kalkulator target hidrasi
│   │   ├── hydration/       # Layar Beranda, Log, dan ring visual
│   │   ├── onboarding/      # Flow onboarding 3 langkah
│   │   ├── reminders/       # Notification service, slots logic, dan hook sync
│   │   ├── settings/        # Layar Pengaturan & kalkulasi ulang
│   │   └── stats/           # Layar Statistik, grafik, dan Badges
│   ├── navigation/          # React Navigation Stack & Bottom Tabs
│   ├── store/               # Zustand stores (hydrationStore, reminderStore)
│   ├── types/               # TypeScript interfaces & types
│   └── utils/               # Utility date, formatting, dan streak
├── __tests__/               # 10 Jest Test Suites (61 unit tests)
├── App.tsx                  # Root Application & Notification Response Listener
└── app.json                 # Konfigurasi Expo & Plugin expo-notifications
```

---

## ⚙️ Cara Menjalankan

### 1. Prasyarat
- Node.js v18+ dan npm
- Aplikasi **Expo Go** pada HP Android/iOS (atau Android Emulator / iOS Simulator)

### 2. Instalasi Dependensi
```bash
npm install
```

### 3. Menjalankan Server Development
```bash
npx expo start
```
Pindai QR code dari terminal menggunakan aplikasi **Expo Go** di Android atau kamera di iOS.

### 4. Menjalankan Pengujian & Quality Assurance
```bash
# Type check TypeScript
npx tsc --noEmit

# Linting ESLint
npx expo lint

# Unit Testing dengan Jest
npm test
```

---

## 🎨 Catatan Aset Ikon

> [!NOTE]
> File aset `assets/icon.png` (384 KB) saat ini berfungsi sebagai placeholder visual aplikasi. Pada versi rilis produksi mendatang, file ikon dapat diganti dengan berkas PNG berukuran teroptimasi (misal: 1024×1024px, < 100 KB) sesuai panduan desain merek Vasofy.

---

## 🧪 Hasil Pengujian & Kualitas Kode

- **TypeScript:** 0 Error (`npx tsc --noEmit`)
- **ESLint:** 0 Error (`npx expo lint`)
- **Jest Unit Tests:** 10 Test Suites Passed / 61 Unit Tests Passed (100%)
