# JEJAK TARKI — Jejaring & Tracer Study Alumni Sekolah Yayasan Tarakanita

**JEJAK TARKI** adalah aplikasi web pendataan, *tracer study*, dan jejaring resmi alumni lintas angkatan untuk seluruh unit **Sekolah Yayasan Tarakanita** (dari Angkatan ke-1 hingga angkatan terbaru). Aplikasi mendukung mode demo lokal (`localStorage`) maupun integrasi penuh dengan **Google Sheets** dan **Google Apps Script (`Code.gs`)**.

---

## Fitur Utama

### 1. Direktori Alumni Multi-Unit Sekolah & Pengelompokan
- Filter eksplisit **`Pilih Unit Sekolah`** dengan jumlah alumni per unit asal (Citra Raya, Jakarta, Gading Serpong, Yogyakarta, Magelang, Surabaya, dll.).
- Mode tampilan **`Kelompok Unit Sekolah`** (mengelompokkan kartu alumni berdasarkan sekolah asal) dan **`Grid Gabungan`**, disertai pencarian teks, filter status verifikasi, angkatan, serta kota domisili.
- Perlindungan privasi publik: nomor telepon/WhatsApp, email, alamat rumah, dan tanggal lahir disembunyikan di halaman publik.

### 2. Formulir Tracer Study Mandiri & Anti-Duplikasi
- Wajib memilih asal sekolah pada field **`Pilih Unit Sekolah (Asal Yayasan Tarakanita)`** sebelum pengiriman data.
- Fitur **Cek Status & Muat Data** berdasarkan Email atau Nomor WhatsApp agar alumni dapat memperbarui data tanpa membuat baris duplikat.
- Mendukung pengiriman email konfirmasi otomatis apabila diaktifkan oleh Admin.

### 3. Dashboard Pengurus (RBAC: Super Admin & Koordinator Angkatan / PIC)
- **Antrean Konfirmasi Alumni Baru**: Verifikasi satuan, verifikasi massal (`Konfirmasi Semua`), tombol kirim sapaan WhatsApp, serta `Print` / `PDF`.
- **Seleksi Massal Berbasis Checkbox**: Centang beberapa baris alumni pada tabel admin untuk melakukan **`Ekspor ke PDF`** (laporan rekapitulasi PDF data alumni terpilih), **`Ekspor ke CSV`**, atau **`Hapus Terpilih`** secara massal dengan konfirmasi aman.
- **Print Data Per Alumni untuk Pemberkasan**: Tombol **`Print`** / **`Print Pemberkasan`** di tabel admin, antrean konfirmasi, dan modal detail alumni untuk mencetak **Lembar Pemberkasan Data Alumni** berformat A4 lengkap dengan kop Yayasan Tarakanita dan kolom tanda tangan pengesahan, serta **`PDF Data Diri`** untuk arsip digital.
- **Backup Database Manual (`.json`)**: Tombol **`Backup JSON`** dan **`Backup Database (.json)`** untuk mengunduh arsip lengkap data alumni dan agenda reuni ke perangkat lokal.
- **Sakelar Notifikasi Email Otomatis**: Opsi **`Notifikasi Email Alumni Baru`** (Aktif/Nonaktif) langsung di Dashboard Admin.
- **Sinkronisasi Google Apps Script (GS) & Auto-Kirim 10 Menit**:
  - **`Kirim Data ke GS`** (Push data dari aplikasi ke Google Spreadsheet).
  - **`Tarik Data dari GS`** (Pull data terbaru dari Google Spreadsheet ke aplikasi).
  - **`Auto-Kirim 10 Menit`** dengan penghitung mundur (`MM:SS`) otomatis.
  - Pengaturan koneksi cukup menggunakan **Link Web App Google Apps Script (`/exec` atau shortlink `s.id` / `bit.ly`)**.
- **Ekspor Laporan Sekolah & Akreditasi**: Unduh **Excel (`.xlsx`) 3-sheet** (Data Lengkap, Statistik Akreditasi, Rekap per Angkatan), **CSV**, dan **PDF Rekap**.
- **Manajemen Akun PIC & Kelola Agenda Reuni**: Kontrol akun koordinator per angkatan serta publikasi agenda temu kangen / bakti sosial.

### 4. Buku Panduan Pengguna & Tangkapan Layar Semua Peran
- Tersedia di menu **Panduan** untuk tiga peran (**Alumni & Umum**, **Koordinator Angkatan / PIC**, dan **Super Admin Sekolah / Yayasan**).
- Dilengkapi pratinjau tangkapan layar antarmuka terbaru yang dapat diperbesar dan diunduh langsung menjadi file **PDF A4**.

---

## Teknologi yang Digunakan

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide Icons, Motion
- **Ekspor, Print & PDF**: `xlsx` (SheetJS), `jspdf`, `jspdf-autotable`, Print Pemberkasan A4
- **Backend / Server Lokal**: Express (`server.ts`) dengan endpoint `/api/resolve-url`
- **Database Opsional**: Google Sheets + Google Apps Script (`google-apps-script/Code.gs`)

---

## Struktur Proyek

```text
├── google-apps-script/
│   ├── Code.gs                    # Backend Google Apps Script
│   └── SHEETS_SCHEMA.md           # Dokumentasi skema 3 tab Google Sheets
├── public/
│   ├── logo-tarki.svg             # Logo resmi aplikasi
│   └── manifest.json              # Konfigurasi manifest web
├── src/
│   ├── components/                # Komponen UI (Beranda, Direktori, Tracer, Dashboard, Panduan, Modal)
│   ├── context/ThemeContext.tsx   # Pengaturan tema Terang / Gelap
│   ├── data/
│   │   ├── appsScriptBlueprint.ts
│   │   └── seedData.ts            # Daftar unit sekolah Yayasan Tarakanita & data awal
│   ├── services/alumniService.ts  # Layanan API GS, sinkronisasi Push/Pull, auth & localStorage
│   ├── types/alumni.ts            # Definisi tipe TypeScript
│   └── utils/
│       ├── exportReports.ts       # Ekspor Excel 3-sheet, CSV, PDF, Print Pemberkasan, & Backup JSON
│       └── userManualGenerator.ts # Generator Buku Panduan PDF & tangkapan layar Canvas
├── server.ts                      # Server produksi Express + proxy shortlink
├── index.html
└── package.json
```

---

## Menjalankan Aplikasi Secara Lokal

1. **Instal dependensi**:
   ```bash
   npm install
   ```

2. **Mode pengembangan (Port `3000`)**:
   ```bash
   npm run dev
   ```

3. **Build produksi & jalankan server Express**:
   ```bash
   npm run build
   npm start
   ```

4. **Pemeriksaan tipe TypeScript**:
   ```bash
   npm run lint
   ```

---

## Panduan Singkat Integrasi Google Sheets & Google Apps Script

1. Masuk ke **Dashboard Pengurus** menggunakan akun Super Admin default:
   - **Email**: `admin@tarakanita.sch.id`
   - **Kata Sandi**: `@Admin123456`
2. Buka tab **`Google Sheets & Code.gs`** (atau klik tombol **Buka Wizard Koneksi & Template**).
3. Unduh template Excel/Sheets 3 tab (`Data_Alumni`, `Users`, `Info_Reuni`) dan unggah ke Google Drive, lalu buka dengan Google Sheets.
4. Buka **Extensions -> Apps Script** pada Spreadsheet tersebut, tempel isi `google-apps-script/Code.gs`, jalankan `setupInitialDatabase`, lalu pilih **Deploy -> New deployment -> Web app** (*Execute as: Me*, *Who has access: Anyone*).
5. Tempel URL `/exec` ke kolom **`Link Web App Google Apps Script`**, lalu klik **Uji Koneksi** dan **Simpan Link GS**.
6. Gunakan tombol **`Kirim Data ke GS`**, **`Tarik Data dari GS`**, serta **`Auto-Kirim 10 Menit`** di Dashboard Admin untuk menjaga keselarasan data.
