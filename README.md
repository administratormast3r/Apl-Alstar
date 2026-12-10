# JEJAK TARKI — Jejaring & Tracer Study Alumni Sekolah Yayasan Tarakanita

**JEJAK TARKI** adalah aplikasi web pendataan, *tracer study*, dan jejaring resmi alumni lintas angkatan untuk **13 unit Sekolah Yayasan Tarakanita** (dari Angkatan ke-1 hingga angkatan terbaru). Dikembangkan oleh **Antonius Seno Pratomo, S.Kom.** Aplikasi mendukung mode demo lokal (`localStorage`) maupun integrasi penuh dua arah dengan menu **Database** (**Google Sheets 5 Tab** + **Google Apps Script `Code.gs v2.27.0`**).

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

### 3. Dashboard Pengurus (RBAC Ketat: Super Admin & Koordinator Alumni `<Nama Sekolah>`)
- **Pembatasan Ketat Hak Akses `Koordinator Alumni <Nama Sekolah>` (`Unit Sekolah Scoping`) & Notifikasi Otomatis**:
  - **Cakupan Penuh Sekolah Asal Koordinator (Seluruh Angkatan)**: Peran Koordinator ditampilkan lengkap sesuai sekolah asalnya menjadi **`Koordinator Alumni <Nama Sekolah>`** (contoh: `Koordinator Alumni SMA Tarakanita Citra Raya`). Saat login menggunakan akun koordinator, halaman **Data Alumni** (tabel Data Alumni, KPI, grafik Recharts, filter, impor/ekspor Excel) menampilkan **seluruh data alumni dari sekolah asal koordinator** lintas semua angkatan, dan **Antrean Konfirmasi** hanya menampilkan serta mengonfirmasi **alumni yang berasal dari sekolah asal koordinator** tersebut; sekolah lain otomatis disembunyikan.
  - **Notifikasi Otomatis Menutup (10 Detik) di Semua Pengguna**: Seluruh notifikasi status/konfirmasi aksi pada antarmuka pengguna (Super Admin, Koordinator Alumni, Pengaturan Tampilan, maupun pengecekan status Tracer Study) otomatis menutup sendiri setelah **10 detik** dilengkapi penunjuk hitung mundur dan tombol tutup manual.
  - **Usulan Pengumuman & Kategori dengan Persetujuan Admin**: Koordinator Alumni dapat mengajukan pengumuman reuni maupun kategori agenda baru, dengan status otomatis **`Menunggu Persetujuan`** hingga disetujui oleh **Super Admin** (halaman publik Beranda & Agenda hanya menayangkan status **`Disetujui`**).
  - **Menu & Kontrol Eksklusif Super Admin**: Akun Koordinator tidak dapat mengakses tab **`Database`**, **`Pengaturan Tampilan`**, **`Manajemen Akun PIC`**, serta fitur **`Backup JSON`** dan **`Restore JSON`** yang berada di tab **`Database`** (di header atas hanya tersedia tombol **`Segarkan`** dan **`Keluar`**). Pada bilah sinkronisasi, Koordinator hanya melihat **info status Auto-Kirim 10 Menit** dan waktu sinkron terakhir (tombol **`Kirim Data Ke Database`**, **`Tarik Data Dari Database`**, toggle Auto-Kirim, dan sakelar Notifikasi Email eksklusif untuk **Super Admin**).
- **Visualisasi Grafik Persebaran Alumni (Recharts)**: Tab **Data Alumni** menampilkan grafik batang interaktif persebaran alumni berdasarkan **Angkatan** dan **Unit Sekolah** lengkap dengan rincian status verifikasi, studi lanjut, dan karier.
- **Seluruh Tabel Maksimal 10 Data, Pengelompokan Unit Sekolah, Tombol Aksi 3×2 Langsung, Switcher Grid Kartu / Tabel, Proteksi Alumni Sesi Aktif & Header Dapat Diurutkan**: Tab **Data Alumni** menyediakan bilah **Pengelompokan & Filter Cepat per Unit Sekolah** (chip ringkasan per sekolah, pilihan mode **`Kelompok Unit Sekolah`** dengan header grup + tombol **`Pilih Unit`** vs **`Tabel Daftar`**, toggle **`[Tabel | Grid Kartu]`**, serta preferensi tampilan `alumni_view_mode` dan pengurutan bawaan `unit_sekolah` yang tersimpan ke database). Tabel **Data Alumni**, **Manajemen Akun PIC / Users**, serta tabel skema **`Database`** dibatasi maksimal **10 baris per halaman** dengan navigasi halaman serta **header kolom yang dapat diklik untuk mengurutkan** (*ascending/descending*, urutan kolom Data Alumni maupun Users tersimpan otomatis ke database). Pada kolom aksi tabel Data Alumni tersedia susunan tombol aksi **grid 3×2 langsung** (*Detail*, *Ubah*, *Verif*, *PDF*, *+PIC*, *Hapus*) yang rapi dan praktis tanpa dropdown yang menumpuk. Record alumni yang tertaut dengan akun login aktif pengguna saat ini otomatis dilindungi dari penghapusan massal maupun satuan (tombol Hapus digantikan dengan status **`Terkunci`** serta tanda badge **`(Sesi Anda · Dilindungi)`** baik pada tampilan Tabel maupun Grid Kartu). Kotak **`Filter Data Alumni`** selalu tetap terlihat walaupun panel alat Ekspor/Upload Excel/Pilih Koordinator di atasnya di-minimize.
- **Pilih Koordinator Selektif Berbasis Sekolah Asal & Penanda Akun Alumni (Lewati Akun Yang Sudah Ada)**: Di halaman **Data Alumni** (khusus **Super Admin**), alumni yang sudah memiliki akun Koordinator/Super Admin diberi tanda badge **`Koordinator Alumni <Nama Sekolah> · Sudah Punya Akun`** atau status PIC terkunci. Tersedia tombol **`Pilih Koordinator / Generate Akun`** (jendela pemilih selektif dengan filter Unit, Angkatan, dan status akun), **`Generate Cepat`**, **`Jadikan Koordinator`** di bilah seleksi massal, serta **`+PIC`** pada tombol aksi baris — seluruh alumni yang sudah memiliki akun **otomatis dilewati** tanpa menimpa akun lama, dan akun Koordinator baru otomatis ditetapkan berbasis **sekolah asal** alumni terkait dengan `angkatan_pic = ALL` (sandi awal akun baru: `tarki123`).
- **Tabel Pengguna (Users): Filter Bar, Checkbox, Bulk Edit & Bulk Hapus, Mode Grid Kartu & Proteksi Sesi Aktif**:
  - **Filter Bar Lengkap & Toggle Grid/Tabel**: Pencarian teks (nama/email/unit), dropdown **Peran**, **Unit Sekolah**, **Status Akun**, serta switcher tampilan **`[Tabel | Grid Kartu]`**.
  - **Proteksi Akun Aktif**: Pada akun pengurus yang sedang digunakan untuk login, tombol **`Hapus`** otomatis dinonaktifkan/dilindungi dan ditandai sebagai **`(Sesi Anda)`** baik pada tampilan Tabel maupun Grid Kartu agar akun yang sedang aktif tidak terhapus secara tidak sengaja.
  - **Bilah Tindakan Massal (Bulk Action Bar)**: Muncul otomatis saat akun dicentang, menyediakan tombol **`Bulk Edit (N)`** (mengubah peran, unit sekolah, angkatan PIC termasuk **`ALL (Semua Angkatan)`**, dan status secara serentak) dan **`Hapus Terpilih (N)`** dengan proteksi sistem (akun sesi aktif tidak dapat dihapus dan minimal satu Super Admin aktif selalu dipertahankan).
  - **Tampilan Terpisah Rapi, Pengurutan Tersimpan & Tombol Aksi Praktis**: Kolom **Peran** menampilkan label lengkap **`Koordinator Alumni <Nama Sekolah>`**, kolom **Unit Sekolah** dan **Cakupan Angkatan** tampil dalam badge visual tersendiri yang mudah dibedakan, header kolom dapat diurutkan (*persisted* ke `users_sort_key` & `users_sort_dir`), serta tombol aksi tertata rapi (Login bertukar pengguna, Edit dengan opsi `ALL (Semua Angkatan)`, Reset Sandi, dan Hapus).
- **Aksi Massal Berbasis Checkbox di Data Alumni**:
  - **`Bulk Edit`**: Memperbarui banyak data alumni terpilih sekaligus (Unit Sekolah apabila tidak terkunci sekolah Koordinator, Status Verifikasi, Jurusan, Status Studi, Status Aktivitas, Kesediaan Mentor, atau Kota Domisili).
  - **`Jadikan Koordinator`** *(khusus Super Admin)*: Mengangkat alumni yang dicentang menjadi `Koordinator Alumni <Nama Sekolah>` (melewati email yang sudah punya akun).
  - **`Ekspor ke PDF`**: Menghasilkan laporan rekapitulasi PDF khusus data alumni terpilih.
  - **`Hapus Terpilih`**: Menghapus banyak baris alumni sekaligus dengan dialog konfirmasi aman dan proteksi otomatis bagi record alumni akun yang sedang aktif (otomatis dilindungi dan tidak ikut terhapus).
- **Ekspor Data Alumni & PDF Data Diri**: Toolbar Data Alumni menyediakan **`Unduh Excel (.xlsx)`** (3-sheet: Data Lengkap, Statistik Akreditasi, Rekap per Angkatan), **`Unduh Template Excel`**, **`Upload File Excel`**, dan **`Cetak PDF`**, serta tombol **`Unduh PDF A4`** di tombol aksi dan jendela Detail Alumni (sedangkan pengunjung publik dapat mengunduh **`Unduh Profil PDF`**).
- **Backup & Restore Database Manual (`.json`) *(Super Admin Only)***: Tombol **`Backup JSON`** dan **`Restore JSON`** (mencakup data alumni, agenda reuni, kategori agenda kustom beserta status persetujuannya, akun pengguna, branding & pembuat aplikasi, tautan database & **28 kunci** pengaturan lengkap, dengan pilihan mode **Gabung** atau **Timpa** serta opsi sinkronisasi ke Google Sheets) tersedia di tab **`Database`** pada Dashboard Super Admin.
- **Kelola Agenda, Kategori Kustom & Persetujuan (`Setujui` / `Tolak`)**: Selain 5 kategori standar (*Reuni Akbar*, *Reuni Angkatan*, *Bakti Sosial*, *Jejaring Bisnis & Karir*, *Info Sekolah*), pengurus dapat menambah kategori agenda kustom yang disimpan ke tab **`Kategori_Agenda`** (6 kolom termasuk `status_persetujuan`). Super Admin mempublikasikan secara langsung dan memiliki tombol **`Setujui`** / **`Tolak`** untuk usulan pengumuman (`Info_Reuni` 13 kolom) maupun kategori dari Koordinator.
- **Antrean Konfirmasi Alumni Baru**: Verifikasi satuan, verifikasi massal (`Konfirmasi Semua`), kirim sapaan WhatsApp, serta unduh **`PDF`** biodata alumni (Super Admin mengonfirmasi seluruh unit sekolah; Koordinator hanya melihat & mengonfirmasi alumni yang berasal dari **sekolah asal koordinator** lintas semua angkatan, sedangkan sekolah lain otomatis disembunyikan).
- **Manajemen Akun PIC, Atur Sandi & Tombol `Login` (Tukar Pengguna) *(Super Admin Only)***: Kontrol akun `Koordinator Alumni <Nama Sekolah>` (dengan `Unit Sekolah` sebagai acuan utama dan `angkatan_pic = ALL` sebagai bawaan), tombol **`Atur Sandi`** bila akun lama belum memiliki catatan sandi, serta tombol **`Login`** pada setiap baris akun aktif untuk **bertukar pengguna secara otomatis** langsung ke akun Koordinator atau Admin lainnya (hanya tersedia saat login sebagai Super Admin, berjalan di Mode Lokal maupun Google Sheets via `superAdminSwitchUser` dengan pencatatan `last_login`).
- **Sinkronisasi Penuh Tab `Database` (`Code.gs v2.28.0` · 5 Tab · Minimize Panel Data Alumni, Struktur 5 Tab & `Code.gs`) & Auto-Kirim 10 Menit *(Super Admin Only)***:
  - **`Kirim Data Ke Database`** & **`Tarik Data Dari Database`** menyelaraskan seluruh data hingga detail terkecil di 5 tab: `Data_Alumni` (32 kolom), `Users` (10 kolom termasuk `unit_sekolah`, `last_login` & `accountDirectory`), `Info_Reuni` (13 kolom termasuk `gambar`, `unit_sekolah`, dan `status_persetujuan`), `Kategori_Agenda` (6 kolom termasuk `status_persetujuan`), serta seluruh **28 kunci** tab `Pengaturan` (`app_name`, `app_tagline`, `app_creator`, `app_logo_url`, `app_banner_url`, `pdf_export_columns`, `email_notif_enabled`, `auto_sync_10m`, `theme_mode`, `default_direktori_view`, `alumni_tools_minimized`, `sheets_blueprint_minimized`, `code_gs_minimized`, `minimized_sheet_tabs`, `alumni_view_mode`, `alumni_layout_mode`, `alumni_sort_key`, `alumni_sort_dir`, `users_view_mode`, `users_layout_mode`, `users_sort_key`, `users_sort_dir`, `blueprint_layout_mode`, `spreadsheet_url`, `gas_web_app_url`, `code_gs_version`, `last_sync_at`, `last_sync_by`).
  - **Tombol pilihan tampilan grid kartu / tabel** pada setiap tabel (Data Alumni, Manajemen Akun PIC, dan Struktur 5 Tab Google Sheets) yang tersimpan otomatis ke database.
  - Panel alat **Data Alumni** (Ekspor Sekolah / Upload Excel / Pilih Koordinator — tetap menyisakan kotak **Filter Data Alumni**), panel **`Struktur 5 Tab Google Sheets`**, maupun kartu **`Google Apps Script (Code.gs) Lengkap`** dapat di-**`Minimize`** / **`Tampilkan`**, dan status lipatannya tersimpan permanen di `Pengaturan` (`alumni_tools_minimized`, `sheets_blueprint_minimized`, `code_gs_minimized`, `minimized_sheet_tabs`).
  - Tautan teks **`Isi Contoh Data`** dan **`Unduh Template`** terintegrasi langsung di samping **`Buka Database Google Sheets`** pada kotak hijau tautan Spreadsheet untuk kemudahan akses tanpa tombol yang menumpuk.
  - Tombol **`Tarik Data Dari Database`** hanya menarik data terbaru dari Google Sheets ke aplikasi **tanpa keluar dari akun** yang sedang login.
  - **`Auto-Kirim 10 Menit`** dengan penghitung mundur (`MM:SS`) dan sakelar **`Notifikasi Email Alumni Baru`** (terletak di baris atas sinkronisasi paling kanan) yang statusnya tersimpan permanen di tab **`Pengaturan`** Google Sheets bersama seluruh 28 kunci konfigurasi aplikasi.
  - Input **`Link / ID Google Spreadsheet`** yang otomatis menyisipkan variabel `SPREADSHEET_LINK` ke dalam kode `Code.gs` siap salin, serta link **`Buka Database Google Sheets`** untuk langsung membuka file Google Sheets.
  - Mendukung **`superAdminBatchUpdateUsers`**, **`superAdminBatchDeleteUsers`**, **`adminBatchUpdateAlumni`**, **`adminGenerateAlumniUsers`**, **`adminApproveInfoReuni`**, **`adminApproveAgendaCategory`**, dan **`superAdminSwitchUser`** secara penuh ke Google Sheets.

### 4. Halaman Tentang Aplikasi & Buku Panduan Pengguna
- Menu **Tentang** (`TentangView.tsx`) menyajikan latar belakang platform, kredit pembuat sistem (**Antonius Seno Pratomo, S.Kom.**), nilai inti Yayasan Tarakanita (**Cc5**), daftar interaktif 13 unit sekolah, dan komitmen privasi data alumni.
- Tersedia menu **Panduan** untuk tiga peran (**Alumni & Umum**, **Koordinator Alumni `<Nama Sekolah>`**, dan **Super Admin Sekolah / Yayasan**), dilengkapi tangkapan layar antarmuka terbaru yang dapat diperbesar dan diunduh menjadi **PDF A4**.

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
- **Database Opsional**: Google Sheets (5 Tab) + Google Apps Script (`google-apps-script/Code.gs` v2.28.0)

---

## Struktur Proyek

```text
├── google-apps-script/
│   ├── Code.gs                    # Backend Google Apps Script v2.28.0
│   └── SHEETS_SCHEMA.md           # Dokumentasi skema 5 tab Database Google Sheets
├── public/
│   ├── logo-tarki.svg             # Logo resmi aplikasi
│   └── manifest.json              # Konfigurasi manifest web
├── src/
│   ├── components/                # Komponen UI (Beranda, Grafik Recharts, Direktori, Tracer, Agenda, Panduan, Tentang, Dashboard, Modal)
│   ├── context/ThemeContext.tsx   # Pengaturan tema Terang / Gelap
│   ├── data/
│   │   ├── appsScriptBlueprint.ts # Generator Code.gs v2.28.0 otomatis terisi SPREADSHEET_LINK
│   │   └── seedData.ts            # Daftar 13 unit sekolah Yayasan Tarakanita & data awal
│   ├── services/alumniService.ts  # Layanan API GS 5-tab, Bulk Edit, Pilih Koordinator, Tukar Pengguna (Login), Persetujuan Agenda, Push/Pull 24 pengaturan, Backup/Restore JSON & auth
│   ├── types/alumni.ts            # Definisi tipe TypeScript
│   └── utils/
│       ├── exportReports.ts       # Ekspor Excel 3-sheet, Cetak PDF, Ekspor ke PDF, PDF Data Diri & Backup JSON
│       └── userManualGenerator.ts # Generator Buku Panduan PDF & tangkapan layar Canvas
├── server.ts                      # Server produksi Express (port 3000) + proxy shortlink
├── index.html
└── package.json
```

---

## Menjalankan Aplikasi Secara Lokal

1. **Instal dependensi**:
   ```bash
   npm install
   ```

2. **Mode pengembangan (Port `3000` — `http://localhost:3000`)**:
   ```bash
   npm run dev
   ```

3. **Build produksi & jalankan server Express (Port `3000` — `http://localhost:3000`)**:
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
4. Salin URL atau ID Google Spreadsheet tersebut ke kolom **`Link / ID Google Spreadsheet`** (tersedia juga tautan cepat **`Isi Contoh Data Alumni`** dan **`Unduh Template Database`**) — tautan akan otomatis disisipkan ke `SPREADSHEET_LINK` di dalam skrip `Code.gs` (`v2.28.0`) pada panel aplikasi, dan tombol **`Buka Database Google Sheets`** siap dipakai kapan saja untuk membuka file Spreadsheet tersebut. Panel **`Struktur 5 Tab Google Sheets`** dan kartu **`Google Apps Script (Code.gs) Lengkap`** di bawahnya dapat di-minimize atau ditampilkan sesuai kebutuhan.
5. Buka **Extensions -> Apps Script** pada Spreadsheet, tempel skrip `Code.gs` (`v2.28.0`), jalankan `setupInitialDatabase()`, lalu pilih **Deploy -> New deployment -> Web app** (*Execute as: Me*, *Who has access: Anyone*).
6. Tempel URL `/exec` ke kolom **`Link Web App Google Apps Script`**, lalu klik **Uji Koneksi** dan **Simpan Link GS**.
7. Saat koneksi berhasil dan **Simpan Link GS** ditekan, aplikasi otomatis **menarik data terbaru dari database** lalu **keluar dari sesi** agar Anda masuk menggunakan akun yang terdaftar di tab `Users` database — atau langsung membuat akun **Super Admin pertama** bila tab `Users` masih kosong.
8. Setelah masuk kembali, gunakan tombol **`Kirim Data Ke Database`**, **`Tarik Data Dari Database`** (menarik data tanpa keluar akun), **`Isi Contoh Data Alumni (2/Sekolah)`**, pengelompokan & filter cepat **`Data Alumni per Unit Sekolah`**, tombol **`Edit`** langsung 32 kolom di Data Alumni, **`Pilih Koordinator / Generate Akun`** (otomatis melewati alumni yang sudah punya akun dan menetapkan cakupan Unit Sekolah dengan bawaan `ALL` angkatan), persetujuan **`Setujui` / `Tolak`** usulan Koordinator di tab Kelola Agenda, serta **`Auto-Kirim 10 Menit`** di Dashboard Super Admin untuk menjaga keselarasan penuh seluruh 5 tab (`Data_Alumni` 32 kolom, `Users` 10 kolom, `Info_Reuni` 13 kolom, `Kategori_Agenda` 6 kolom, dan `Pengaturan` **28 kunci** termasuk `app_creator`, `alumni_view_mode`, `alumni_layout_mode`, `users_layout_mode`, `blueprint_layout_mode`, status minimize panel Data Alumni, 5 tab & Code.gs, serta pengurutan tabel Alumni & Users).

---

## Pembuat Sistem

- **Antonius Seno Pratomo, S.Kom.** — Perancang & Pengembang **JEJAK TARKI**
