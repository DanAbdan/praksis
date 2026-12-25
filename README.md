# Praksis

> *"Dari rencana jadi aksi."*

Aplikasi to-do list dan manajemen tenggat waktu **Android (APK)** berbasis Capacitor (serta versi web PWA) berbahasa Indonesia yang tenang, minimalis, dan tegas terhadap prioritas serta pengingat deadline.

## Unduh & Instal APK Android

1. Buka halaman **[Releases (`latest`)](https://github.com/DanAbdan/praksis/releases/tag/latest)**.
2. Unduh file **`Praksis.apk`**.
3. Ketuk file tersebut di HP Android Anda dan pilih **Instal** (izinkan instalasi dari sumber tidak dikenal jika diminta).

APK dibangun otomatis menggunakan **GitHub Actions** ([`.github/workflows/build-apk.yml`](.github/workflows/build-apk.yml)) setiap kali ada pembaruan di branch `main`.

## Fitur Utama

- **Alur Onboarding & Autentikasi**: Splash Screen, 2 slide Onboarding, Login, Sign Up dengan validasi *inline*, serta *Loading State* skeleton.
- **Beranda (`Hari Ini`) & Filter Kategori**: Ringkasan sisa tugas, pengurutan otomatis (Mendesak -> Terjadwal -> Selesai), filter `Semua`, `Kuliah`, `Pribadi`, `Konten` (sengaja kosong pada data awal untuk uji *Blank State* SUS), serta toast **"Tugas selesai"** dengan tombol **"Urungkan"**.
- **Quick Add 3 Mode**:
  1. **Ketik 1 Baris** dengan parser kalimat alami Bahasa Indonesia (tanggal relatif `hari ini`/`besok`/`lusa`/nama hari, jam `14.00`/`jam 8 malam`, dan hashtag `#Kuliah`/`#Pribadi`/`#Konten`).
  2. **Tempel Teks WA** untuk mengekstrak pengumuman tugas dari grup WhatsApp.
  3. **Unggah Screenshot** (simulasi OCR sisi klien lengkap dengan uji kondisi **Foto Buram / Error State**).
  Semua hasil deteksi wajib melewati **Kartu Pratinjau Tugas** sebelum disimpan.
- **Detail Tugas & Pengingat Bertingkat**: Toggle **H-1 Hari**, **H-3 Jam**, **Saat Tenggat**, pilihan **Pengingat Biasa** vs **Alarm Deadline Tegas**, tombol **Uji Bunyi Alarm** (Web Audio API), dan konfirmasi hapus.
- **Pencarian & Filter**: Cari judul/catatan, filter status (`Aktif`, `Mendesak`, `Selesai`), serta **Empty Search State** (`"xyz"`).
- **Light Mode & Dark Mode**: Menggunakan token warna WCAG AA yang sinkron dengan Design System di Figma.
- **Mockup Widget Layar Utama**: Akses cepat tugas mendesak dan tombol `+` langsung ke Quick Add.

## Catatan Jujur (Lingkup Demo)

- Seluruh data akun dan tugas disimpan secara lokal di `localStorage` browser perangkat Anda (tidak dikirim ke server luar).
- Fitur deteksi kalimat alami berjalan murni di sisi klien (TypeScript rule parser).
- Fitur unggah screenshot memakai simulasi OCR untuk keperluan demo dan pengujian kegunaan SUS.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

## Pengujian & Build

```bash
npm run typecheck
npm test
npm run build
```

## GitHub Actions

- **`.github/workflows/ci.yml`**: Menjalankan `typecheck`, unit test (`vitest`), dan `build` pada setiap push/PR ke `main`.
- **`.github/workflows/deploy.yml`**: Membangun dan men-deploy aplikasi secara otomatis ke **GitHub Pages** setiap push ke `main` (aktifkan **Settings > Pages > Source: GitHub Actions** di repositori GitHub Anda).
