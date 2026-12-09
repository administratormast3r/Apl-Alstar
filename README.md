# JEJAK TARKI — Jejaring & Tracer Study Alumni Sekolah Yayasan Tarakanita

**JEJAK TARKI** adalah aplikasi web pendataan, *tracer study*, dan jejaring resmi alumni lintas angkatan untuk **13 unit Sekolah Yayasan Tarakanita** (dari Angkatan ke-1 hingga angkatan terbaru). Aplikasi mendukung mode demo lokal (`localStorage`) maupun integrasi penuh dua arah dengan menu **Database** (**Google Sheets 5 Tab** + **Google Apps Script `Code.gs v2.17.0`**).

---

## Cakupan 13 Unit Sekolah Yayasan Tarakanita

1. `SMA Tarakanita 1 Jakarta`
2. `SMA Tarakanita 2 Jakarta`
3. `SMA Tarakanita Gading Serpong`
4. `SMA Tarakanita Citra Raya`
5. `SMA Sint Carolus Bengkulu`
6. `SMA Santo Yosef Lahat`
7. `SMA Tarakanita Magelang`
8. `SMA Stella Duce 1 Yogyakarta`
9. `SMA Stella Duce 2 Yogyakarta`
10. `SMA Santo Carolus Surabaya`
11. `SMK Tarakanita Jakarta`
12. `SMK Pius X Magelang`
13. `SMA / Unit Sekolah Tarakanita Lainnya`

---

## Fitur Utama

### 1. Beranda Lintas Unit, Visualisasi Grafik Recharts & Direktori Alumni
- **Beranda Interaktif**: Menampilkan ringkasan KPI alumni, **grafik interaktif Recharts persebaran alumni per Angkatan dan per Unit Sekolah** (klik bar unit atau kartu untuk langsung memfilter Direktori), kartu **Jaringan 13 Unit Sekolah Yayasan Tarakanita**, profil alumni pilihan, papan agenda reuni, serta ajakan pengisian Tracer Study.
- **Direktori Alumni Multi-Unit**: Filter **`Pilih Unit Sekolah`**, mode tampilan **`Kelompok Unit Sekolah`** maupun **`Grid Gabungan`**, pencarian teks, filter status verifikasi, angkatan, jurusan, kota domisili, dan bidang profesi.
- **Perlindungan Privasi Publik**: Nomor telepon/WhatsApp, email, alamat rumah, dan tanggal lahir disembunyikan di halaman publik.

### 2. Formulir Tracer Study Mandiri & Anti-Duplikasi
- Wajib memilih asal sekolah dari daftar 13 unit pada field **`Pilih Unit Sekolah (Asal Yayasan Tarakanita)`** sebelum pengiriman data.
- Fitur **Cek Status & Muat Data** berdasarkan Email atau Nomor WhatsApp agar alumni dapat memperbarui data tanpa membuat baris duplikat.
- Mendukung pengiriman email konfirmasi otomatis apabila diaktifkan oleh Admin.

### 3. Dashboard Pengurus (RBAC: Super Admin & Koordinator Angkatan / PIC)
- **Visualisasi Grafik Persebaran Alumni (Recharts)**: Tab **Data Alumni** menampilkan grafik batang interaktif persebaran alumni berdasarkan **Angkatan** dan **Unit Sekolah** lengkap dengan rincian status verifikasi, studi lanjut, dan karier.
- **Seluruh Tabel Maksimal 10 Data & Header Dapat Diurutkan**: Tabel **Data Alumni**, **Manajemen Akun PIC / Users**, serta tabel skema **`Database`** dibatasi maksimal **10 baris per halaman** dengan navigasi halaman serta **header kolom yang dapat diklik untuk mengurutkan** (*ascending/descending*).
- **Aksi Massal Berbasis Checkbox di Data Alumni**:
  - **`Bulk Edit`**: Memperbarui banyak data alumni terpilih sekaligus (Unit Sekolah, Status Verifikasi, Angkatan, Tahun Lulus, Status Studi, Status Aktivitas, atau Kota Domisili).
  - **`Ekspor ke PDF`**: Menghasilkan laporan rekapitulasi PDF khusus data alumni terpilih.
  - **`Hapus Terpilih`**: Menghapus banyak baris alumni sekaligus dengan dialog konfirmasi aman.
- **Ekspor Data Alumni & PDF Data Diri**: Toolbar Data Alumni menyediakan **`Unduh Excel (.xlsx)`** (3-sheet: Data Lengkap, Statistik Akreditasi, Rekap per Angkatan) dan **`Cetak PDF`**, serta tombol **`PDF Data Diri`** di setiap baris tabel dan jendela Detail Alumni (sedangkan pengunjung publik dapat mengunduh **`Unduh Profil PDF`**).
- **Backup & Restore Database Manual (`.json`) di Header Dashboard**: Tombol **`Backup (.json)`** dan **`Restore JSON`** (mencakup data alumni, agenda reuni, kategori agenda kustom, akun pengguna Super Admin, branding aplikasi, tautan database & pengaturan notifikasi/auto-sync, dengan pilihan mode **Gabung** atau **Timpa** serta opsi sinkronisasi ke Google Sheets) tersedia di bilah kontrol atas Dashboard.
- **Kelola Agenda & Kategori Kustom (Tersimpan di Database)**: Selain 5 kategori standar (*Reuni Akbar*, *Reuni Angkatan*, *Bakti Sosial*, *Jejaring Bisnis & Karir*, *Info Sekolah*), pengurus dapat **menambah maupun menghapus kategori agenda kustom** yang otomatis disimpan ke tab **`Kategori_Agenda`** di Google Sheets serta muncul pada formulir agenda dan filter tab publik **Papan Info & Agenda Reuni**.
- **Antrean Konfirmasi Alumni Baru**: Verifikasi satuan, verifikasi massal (`Konfirmasi Semua`), kirim sapaan WhatsApp, serta unduh **`PDF`** biodata alumni.
- **Manajemen Akun PIC & Atur Sandi**: Kontrol akun koordinator per angkatan serta tombol **`Atur Sandi`** bila akun lama belum memiliki catatan sandi.
- **Sinkronisasi Penuh Tab `Database` (`Code.gs v2.17.0` · 5 Tab) & Auto-Kirim 10 Menit**:
  - **`Kirim Data Ke Database`** & **`Tarik Data Dari Database`** menyelaraskan seluruh data hingga detail terkecil di 5 tab: `Data_Alumni` (32 kolom), `Users` (10 kolom termasuk `unit_sekolah` & metadata akun), `Info_Reuni` (12 kolom termasuk gambar/poster & unit sekolah), `Kategori_Agenda` (5 kolom), serta seluruh 14 kunci tab `Pengaturan` (`app_name`, `app_tagline`, `app_logo_url`, `app_banner_url`, `pdf_export_columns`, `email_notif_enabled`, `auto_sync_10m`, `theme_mode`, `default_direktori_view`, `spreadsheet_url`, `gas_web_app_url`, `code_gs_version`, `last_sync_at`, `last_sync_by`).
  - Tombol **`Tarik Data Dari Database`** hanya menarik data terbaru dari Google Sheets ke aplikasi **tanpa keluar dari akun** yang sedang login.
  - **`Auto-Kirim 10 Menit`** dengan penghitung mundur (`MM:SS`) dan sakelar **`Notifikasi Email Alumni Baru`** yang statusnya tersimpan permanen di tab **`Pengaturan`** Google Sheets bersama preferensi branding, kolom PDF, tema & direktori.
  - Input **`Link / ID Google Spreadsheet`** yang otomatis menyisipkan variabel `SPREADSHEET_LINK` ke dalam kode `Code.gs` siap salin, serta tombol **`Buka Database`** untuk langsung membuka file Google Sheets.
  - Mendukung **`adminBatchUpdateAlumni`** untuk sinkronisasi Bulk Edit langsung ke Google Sheets.

### 4. Halaman Tentang Aplikasi & Buku Panduan Pengguna
- Menu **Tentang** (`TentangView.tsx`) menyajikan latar belakang platform, nilai inti Yayasan Tarakanita (**Cc5**), daftar interaktif 13 unit sekolah, dan komitmen privasi data alumni.
- Tersedia menu **Panduan** untuk tiga peran (**Alumni & Umum**, **Koordinator Angkatan / PIC**, dan **Super Admin Sekolah / Yayasan**), dilengkapi tangkapan layar antarmuka terbaru yang dapat diperbesar dan diunduh menjadi **PDF A4**.

### 5. Keamanan Login, Pengaturan GS Tersembunyi & Setup Admin Database
- Jendela **Masuk Pengurus** (`LoginModal.tsx`) tidak menampilkan informasi akun atau kredensial Super Admin kepada pengunjung umum.
- Khusus pengurus/administrator yang perlu mengatur **Link Web App GS** dan **Link / ID Google Spreadsheet** sebelum masuk, klik/ketuk **logo JEJAK TARKI sebanyak 3 kali** atau tekan **`Alt+G`** pada modal Login untuk membuka panel pengaturan tersembunyi (saat koneksi berhasil disimpan, data terbaru otomatis ditarik).
- **Auto-Tarik Data & Keluar Otomatis Saat Simpan Link GS**: Ketika koneksi berhasil tersambung dan tombol **`Simpan Link GS`** (atau **`Simpan Koneksi`**) ditekan, sistem otomatis **menarik data terbaru dari database** terlebih dahulu lalu **mengeluarkan sesi akun aplikasi** menuju layar Login:
  - Jika tab `Users` di database sudah berisi akun, pengguna wajib masuk dengan akun yang terdaftar di database.
  - Jika tab `Users` di database masih kosong, aplikasi otomatis menampilkan formulir **Buat Akun Admin Pertama** (`setupFirstAdmin`) untuk membuat Super Admin pertama di Google Sheets.

---

## Teknologi yang Digunakan

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Recharts (`recharts`), Lucide Icons, Motion
- **Ekspor Excel & PDF**: `xlsx` (SheetJS), `jspdf`, `jspdf-autotable` (`Cetak PDF`, `Ekspor ke PDF`, `PDF Data Diri` & `Unduh Profil PDF`)
- **Backend / Server Lokal**: Express (`server.ts`) dengan endpoint `/api/resolve-url`
- **Database Opsional**: Google Sheets (5 Tab) + Google Apps Script (`google-apps-script/Code.gs` v2.17.0)

---

## Struktur Proyek

```text
├── google-apps-script/
│   ├── Code.gs                    # Backend Google Apps Script v2.17.0
│   └── SHEETS_SCHEMA.md           # Dokumentasi skema 5 tab Database Google Sheets
├── public/
│   ├── logo-tarki.svg             # Logo resmi aplikasi
│   └── manifest.json              # Konfigurasi manifest web
├── src/
│   ├── components/                # Komponen UI (Beranda, Grafik Recharts, Direktori, Tracer, Agenda, Panduan, Tentang, Dashboard, Modal)
│   ├── context/ThemeContext.tsx   # Pengaturan tema Terang / Gelap
│   ├── data/
│   │   ├── appsScriptBlueprint.ts # Generator Code.gs v2.17.0 otomatis terisi SPREADSHEET_LINK
│   │   └── seedData.ts            # Daftar 13 unit sekolah Yayasan Tarakanita & data awal
│   ├── services/alumniService.ts  # Layanan API GS 5-tab, Bulk Edit, Kategori Kustom, Push/Pull 14 pengaturan, Backup/Restore JSON & auth
│   ├── types/alumni.ts            # Definisi tipe TypeScript
│   └── utils/
│       ├── exportReports.ts       # Ekspor Excel 3-sheet, Cetak PDF, Ekspor ke PDF, PDF Data Diri & Backup JSON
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

## Panduan Singkat Integrasi Menu Database (Google Sheets & Apps Script)

1. Masuk ke **Dashboard Pengurus** melalui tombol **Masuk Pengurus** dengan akun Super Admin yang dikelola sekolah/yayasan. *(Apabila ingin menautkan server GS sebelum login, klik logo JEJAK TARKI 3 kali atau tekan `Alt+G` pada modal Login).*
2. Buka tab **`Database`** (atau klik tombol **Buka Wizard Koneksi & Template**).
3. Unduh template Excel/Sheets 5 tab (`Data_Alumni`, `Users`, `Info_Reuni`, `Kategori_Agenda`, `Pengaturan`), unggah ke Google Drive, lalu buka dengan Google Sheets.
4. Salin URL atau ID Google Spreadsheet tersebut ke kolom **`Link / ID Google Spreadsheet`** — tautan akan otomatis disisipkan ke `SPREADSHEET_LINK` di dalam skrip `Code.gs` (`v2.17.0`) pada panel aplikasi, dan tombol **`Buka Database`** siap dipakai kapan saja untuk membuka file Spreadsheet tersebut.
5. Buka **Extensions -> Apps Script** pada Spreadsheet, tempel skrip `Code.gs` (`v2.17.0`), jalankan `setupInitialDatabase()`, lalu pilih **Deploy -> New deployment -> Web app** (*Execute as: Me*, *Who has access: Anyone*).
6. Tempel URL `/exec` ke kolom **`Link Web App Google Apps Script`**, lalu klik **Uji Koneksi** dan **Simpan Link GS**.
7. Saat koneksi berhasil dan **Simpan Link GS** ditekan, aplikasi otomatis **menarik data terbaru dari database** lalu **keluar dari sesi** agar Anda masuk menggunakan akun yang terdaftar di tab `Users` database — atau langsung membuat akun **Super Admin pertama** bila tab `Users` masih kosong.
8. Setelah masuk kembali, gunakan tombol **`Kirim Data Ke Database`**, **`Tarik Data Dari Database`** (menarik data tanpa keluar akun), serta **`Auto-Kirim 10 Menit`** di Dashboard Admin untuk menjaga keselarasan penuh seluruh 5 tab (`Data_Alumni` 32 kolom, `Users` 10 kolom, `Info_Reuni` 12 kolom, `Kategori_Agenda` 5 kolom, dan `Pengaturan` 14 kunci).
