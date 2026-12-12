# ALSTAR (Alumni Sekolah Tarakanita) — Jejaring & Tracer Study Alumni Sekolah Yayasan Tarakanita

**ALSTAR (Alumni Sekolah Tarakanita)** adalah aplikasi web & mobile Android (Capacitor) pendataan, *tracer study*, dan jejaring resmi alumni lintas angkatan untuk **13 unit Sekolah Yayasan Tarakanita** beserta unit sekolah tambahan yang dapat dikelola langsung oleh Super Admin (dari Angkatan ke-1 hingga angkatan terbaru). Menggunakan **logo resmi Yayasan Tarakanita** sebagai ikon bawaan dan dikembangkan secara resmi (terkunci sistem) oleh **Antonius Seno Pratomo, S.Kom.** Aplikasi dapat diakses pada alamat publik **`http://tarakanita.ddns.net/alstar/`** maupun server lokal **`http://localhost:9630`** (`http://localhost:9630/alstar/`), dilengkapi indikator **Status Database Online/Offline** otomatis setiap 1 menit pada bilah navigasi atas, sinkronisasi koneksi lintas komputer/perangkat melalui server lokal, serta integrasi penuh dua arah dengan menu **Database** (**Google Sheets 5 Tab** + **Google Apps Script `Code.gs v2.34.0`**).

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

### 1. Beranda Lintas Unit, Visualisasi Grafik Recharts Interaktif (Angkatan, Unit Sekolah & Bidang Pekerjaan) & Direktori Alumni
- **Beranda Interaktif & Banner Resmi Tarakanita**: Menampilkan hero banner bawaan bertema **Sekolah Yayasan Tarakanita** (atau banner kustom unggahan Super Admin), ringkasan KPI alumni, serta **4 grafik interaktif Recharts**: persebaran alumni per **Angkatan** (mode *Verifikasi* vs *Karier & Studi*), per **Unit Sekolah**, berdasarkan **Bidang Pekerjaan / Industri** (rincian *Bekerja*, *Wirausaha*, *Studi/Lainnya* dengan toggle *Top 8* / *Semua Bidang*), dan **Komposisi Status Aktivitas & Karier** (Donut Chart). Mengklik batang **Angkatan**, **Unit Sekolah**, maupun **Bidang Pekerjaan** langsung membuka **Direktori** dalam kondisi tersaring.
- **Direktori Alumni Multi-Unit**: Filter **`Pilih Unit Sekolah`**, mode tampilan **`Kelompok Unit Sekolah`** maupun **`Grid Gabungan`**, pencarian teks, filter status verifikasi, angkatan, jurusan, kota domisili, dan bidang pekerjaan/industri.
- **Perlindungan Privasi Publik**: Nomor telepon/WhatsApp, email, alamat rumah, dan tanggal lahir disembunyikan di halaman publik.

### 2. Formulir Tracer Study Mandiri & Anti-Duplikasi
- Wajib memilih asal sekolah dari daftar 13 unit pada field **`Pilih Unit Sekolah (Asal Yayasan Tarakanita)`** sebelum pengiriman data.
- Fitur **Cek Status & Muat Data** berdasarkan Email atau Nomor WhatsApp agar alumni dapat memperbarui data tanpa membuat baris duplikat.
- Mendukung pengiriman email konfirmasi otomatis apabila diaktifkan oleh Admin.

### 3. Dashboard Pengurus (RBAC Ketat: Super Admin & Koordinator Alumni `<Nama Sekolah>`)
- **Tombol Menu Workspace di Atas Banner & Status Database Real-Time**: Pada Dashboard Pengurus, seluruh tombol menu workspace (`Antrean Konfirmasi`, `Data Alumni`, `Kelola Agenda`, `Manajemen Akun PIC`, `Pengaturan Tampilan`, `Database`) ditempatkan rapi **di atas banner pengurus** agar perpindahan antar menu tetap cepat dan langsung terlihat. Di bilah navigasi atas juga tampil **indikator status koneksi Database (Online / Offline / Mode Lokal)** yang diperiksa otomatis setiap **1 menit** (dan dapat diklik untuk pengecekan instan).
- **Pembatasan Ketat Hak Akses `Koordinator Alumni <Nama Sekolah>` (`Unit Sekolah Scoping`) & Notifikasi Otomatis 5 Detik**:
  - **Cakupan Penuh Sekolah Asal Koordinator (Seluruh Angkatan)**: Peran Koordinator ditampilkan lengkap sesuai sekolah asalnya menjadi **`Koordinator Alumni <Nama Sekolah>`** (contoh: `Koordinator Alumni SMA Tarakanita Citra Raya`). Saat login menggunakan akun koordinator, halaman **Data Alumni** (tabel/grid Data Alumni, KPI, grafik Recharts, filter, impor/ekspor Excel, dan **Cetak PDF per Unit Sekolah**) menampilkan dan memproses **seluruh data alumni dari sekolah asal koordinator** lintas semua angkatan, dan **Antrean Konfirmasi** maupun tombol **`Konfirmasi Semua`** hanya menampilkan serta memverifikasi **alumni yang berasal dari sekolah asal koordinator** tersebut; sekolah lain otomatis disembunyikan dan ditolak di layanan/backend.
  - **Notifikasi Otomatis Menutup (5 Detik) & Sinkronisasi Langsung ke Database**: Seluruh notifikasi berhasil maupun gagal di semua fitur aplikasi otomatis menutup sendiri setelah **5 detik** dilengkapi hitung mundur. Setiap perubahan (edit data, verifikasi, impor Excel oleh Admin maupun Koordinator, pengaturan tampilan, kategori sekolah, minimize grafik, reset database, hingga manajemen pengguna/agenda) langsung mengirim dan menyimpan data ke Google Sheets saat database terhubung, serta setiap aksi perubahan kritis selalu menampilkan **pesan konfirmasi terlebih dahulu**.
  - **Usulan Pengumuman & Kategori dengan Persetujuan Admin**: Koordinator Alumni dapat mengajukan pengumuman reuni maupun kategori agenda baru, dengan status otomatis **`Menunggu Persetujuan`** hingga disetujui oleh **Super Admin** (halaman publik Beranda & Agenda hanya menayangkan status **`Disetujui`**).
  - **Menu & Kontrol Eksklusif Super Admin**: Akun Koordinator tidak dapat mengakses tab **`Database`**, **`Pengaturan Tampilan`**, **`Manajemen Akun PIC`**, serta fitur **`Backup JSON`** dan **`Restore JSON`** yang berada di tab **`Database`** (di header atas hanya tersedia tombol **`Segarkan`** dan **`Keluar`**). Pada bilah sinkronisasi, Koordinator hanya melihat **info status Auto-Kirim 10 Menit** dan waktu sinkron terakhir (tombol **`Kirim Data Ke Database`**, **`Tarik Data Dari Database`**, toggle Auto-Kirim, dan sakelar Notifikasi Email eksklusif untuk **Super Admin**).
- **Visualisasi Grafik Statistik Recharts (Dapat Di-Minimize Per Grafik / Sekaligus)**: Tab **Data Alumni** menampilkan 4 grafik interaktif Recharts untuk **Angkatan**, **Unit Sekolah**, **Bidang Pekerjaan / Industri**, serta **Komposisi Status Aktivitas** (klik batang grafik unit/bidang untuk langsung menyaring data). Setiap grafik dapat di-**Minimize / Tampilkan** secara individual maupun sekaligus lewat tombol **`Minimize Semua Grafik`**, dan status lipatan tersimpan otomatis ke database (`charts_minimized`).
- **Filter Status Verifikasi, Grid Kartu / Tabel 10 Data per Halaman, Aksi Verif/Unverif & Proteksi Sesi Aktif (Anti-Hapus & Anti-Unverifikasi)**: Tab **Data Alumni** menyediakan **Menu Filter Status Verifikasi** (`Semua Status`, `Sudah Terverifikasi`, `Belum Terverifikasi` dengan jumlah live), bilah **Pengelompokan & Filter Cepat per Unit Sekolah**, switcher **`[Tabel | Grid Kartu]`** dengan **navigasi halaman (maksimal 10 data per halaman) yang aktif di kedua mode Tabel maupun Grid Kartu**, serta header kolom yang dapat diurutkan. Kolom/badge **Status** hanya menampilkan informasi (`Terverifikasi` / `Belum Terverifikasi`), sedangkan tombol **`Verifikasi` / `Unverifikasi`** masuk ke barisan tombol aksi **grid 3×2 langsung** (*Detail*, *Ubah*, *Verif/Unverif*, *PDF*, *+PIC*, *Hapus*). Record alumni yang tertaut dengan akun login aktif pengguna saat ini dilindungi penuh agar **tidak dapat dihapus maupun di-unverifikasi** (tombol aksi Hapus & Unverifikasi digantikan status **`Terkunci`** dengan badge **`(Sesi Anda · Dilindungi)`** serta dijaga pada form edit, aksi massal, layanan, dan Apps Script).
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
- **Ekspor Data Alumni, Impor Excel Langsung ke Database & Cetak PDF per Unit Sekolah**: Toolbar Data Alumni menyediakan **`Unduh Excel (.xlsx)`** (3-sheet: Data Lengkap, Statistik Akreditasi, Rekap per Angkatan), **`Unduh Template Excel`**, **`Upload File Excel`** (otomatis langsung mengirim dan menyimpan hasil impor ke database Google Sheets via `adminImportAlumni`), dan **`Cetak PDF`** dengan pilihan **Unit Sekolah** (untuk akun **Koordinator Alumni**, pilihan PDF otomatis terkunci ke unit sekolah asalnya; sedangkan **Super Admin** dapat mencetak seluruh unit sekolah atau memilih satu unit sekolah tertentu), serta tombol **`Unduh PDF A4`** di tombol aksi dan jendela Detail Alumni (sedangkan pengunjung publik dapat mengunduh **`Unduh Profil PDF`**).
- **Backup, Restore JSON, Isi Contoh Data & Reset Data Database *(Super Admin Only)***: Tab **`Database`** pada Dashboard Super Admin menyediakan tombol **`Backup JSON`** dan **`Restore JSON`** (mencakup data alumni, agenda reuni, kategori agenda kustom, akun pengguna, branding & **30 kunci** pengaturan lengkap), tombol **`Isi Contoh Data`**, serta fitur **`Reset Data Database`** yang menghapus seluruh data alumni, agenda reuni, kategori agenda kustom, dan akun Koordinator Alumni secara bersih sementara **pengaturan tampilan dan akun Super Admin tetap dipertahankan**.
- **Kelola Agenda, Kategori Kustom & Persetujuan (`Setujui` / `Tolak`)**: Selain 5 kategori standar (*Reuni Akbar*, *Reuni Angkatan*, *Bakti Sosial*, *Jejaring Bisnis & Karir*, *Info Sekolah*), pengurus dapat menambah kategori agenda kustom yang disimpan ke tab **`Kategori_Agenda`** (6 kolom termasuk `status_persetujuan`). Super Admin mempublikasikan secara langsung dan memiliki tombol **`Setujui`** / **`Tolak`** untuk usulan pengumuman (`Info_Reuni` 13 kolom) maupun kategori dari Koordinator.
- **Antrean Konfirmasi Alumni Baru**: Verifikasi satuan, verifikasi massal (`Konfirmasi Semua`), kirim sapaan WhatsApp, serta unduh **`PDF`** biodata alumni (Super Admin mengonfirmasi seluruh unit sekolah; Koordinator hanya melihat & mengonfirmasi alumni yang berasal dari **sekolah asal koordinator** lintas semua angkatan, sedangkan sekolah lain otomatis disembunyikan).
- **Manajemen Akun PIC, Atur Sandi & Tombol `Login` (Tukar Pengguna) *(Super Admin Only)***: Kontrol akun `Koordinator Alumni <Nama Sekolah>` (dengan `Unit Sekolah` sebagai acuan utama dan `angkatan_pic = ALL` sebagai bawaan), tombol **`Atur Sandi`** bila akun lama belum memiliki catatan sandi, serta tombol **`Login`** pada setiap baris akun aktif untuk **bertukar pengguna secara otomatis** langsung ke akun Koordinator atau Admin lainnya (hanya tersedia saat login sebagai Super Admin, berjalan di Mode Lokal maupun Google Sheets via `superAdminSwitchUser` dengan pencatatan `last_login`).
- **Pengaturan Tampilan, Logo Resmi Tarakanita, Kategori Sekolah Tambahan & Unggah Banner Auto-Fit *(Super Admin Only)***:
  - **Logo Bawaan Resmi Yayasan Tarakanita & Nama Pengembang Terkunci**: Logo bawaan aplikasi menggunakan lambang resmi Yayasan Tarakanita (jantung hati merah & bintang kuning bersinar) dengan dukungan unggah logo kustom. Nama pengembang (**`Antonius Seno Pratomo, S.Kom.`**) dikunci tetap di sistem, UI, dan Google Apps Script tanpa kolom input pengubahan.
  - **Kategori / Unit Sekolah Tarakanita Tambahan**: Super Admin dapat menambahkan atau menghapus unit sekolah Tarakanita tambahan di tab **Pengaturan Tampilan** (`custom_school_units`) apabila ada unit/jenjang baru di luar 13 daftar standar; daftar baru langsung tampil di Beranda, Direktori, Tracer Mandiri, Filter, Impor/Ekspor, dan PDF di semua perangkat.
  - **Unggah Banner, Logo, Poster Agenda & Foto Profil Otomatis Sesuai Ukuran (Auto-Fit) + 4 Preset Sekolah Tarakanita**: Tersedia 4 gambar preset bawaan bertema resmi **Sekolah Yayasan Tarakanita** (*Kampus Sekolah Tarakanita*, *Reuni Alumni Sekolah Tarakanita*, *Forum Karier & Mentorship Tarakanita*, *Tarakanita Peduli*). Super Admin juga dapat mengunggah **`Banner Dashboard & Hero Beranda`** sendiri (`1200×450 px`, mode *cover* center-crop bila ukuran/rasio gambar berbeda) serta **`Logo Aplikasi`** (`256×256 px`, *contain*), sementara **Poster Agenda** (`960×540 px`), **Foto Profil Edit Alumni** (`400×400 px`), dan **Foto Profil Tracer Mandiri** (`400×400 px`) disesuaikan otomatis dan terkompresi `<= 42.000` karakter agar aman disimpan dalam satu sel Google Sheets (`< 50.000` karakter). Menekan tombol **`Simpan Pengaturan Tampilan`** langsung menyimpan banner, logo, nama, tagline, daftar sekolah kustom, dan preferensi tata letak ke tab **`Pengaturan`** di Google Sheets.
- **Sinkronisasi Penuh Tab `Database` (`Code.gs v2.34.0` · 5 Tab · `?action=ping` & `?action=getStats` & Minimize Panel) & Auto-Kirim 10 Menit *(Super Admin Only)***:
  - **`Kirim Data Ke Database`** & **`Tarik Data Dari Database`** menyelaraskan seluruh data hingga detail terkecil di 5 tab: `Data_Alumni` (32 kolom), `Users` (10 kolom termasuk `unit_sekolah`, `last_login` & `accountDirectory`), `Info_Reuni` (13 kolom termasuk `gambar`, `unit_sekolah`, dan `status_persetujuan`), `Kategori_Agenda` (6 kolom termasuk `status_persetujuan`), serta seluruh **30 kunci** tab `Pengaturan` (`app_name`, `app_tagline`, `app_creator` terkunci `Antonius Seno Pratomo, S.Kom.`, `app_logo_url`, `app_banner_url`, `pdf_export_columns`, `email_notif_enabled`, `auto_sync_10m`, `theme_mode`, `default_direktori_view`, `alumni_tools_minimized`, `sheets_blueprint_minimized`, `code_gs_minimized`, `minimized_sheet_tabs`, `alumni_view_mode`, `alumni_layout_mode`, `alumni_sort_key`, `alumni_sort_dir`, `users_view_mode`, `users_layout_mode`, `users_sort_key`, `users_sort_dir`, `blueprint_layout_mode`, `custom_school_units`, `charts_minimized`, `spreadsheet_url`, `gas_web_app_url`, `code_gs_version`, `last_sync_at`, `last_sync_by`), ditambah endpoint GET `?action=ping` (cek koneksi online tiap 1 menit) dan `?action=getStats` untuk membaca rekap statistik Angkatan, Unit Sekolah, Bidang Pekerjaan, dan Status Aktivitas.
  - **Sinkronisasi Otomatis Antar-Komputer (Zero Config di Perangkat Lain)**: Pengaturan link Database dan Google Apps Script yang disimpan di server lokal otomatis tersimpan ke `server-db-config.json` via endpoint `/api/server-config`. Begitu aplikasi diakses oleh komputer atau HP lain di jaringan lokal (`http://localhost:9630`) maupun domain publik (`http://tarakanita.ddns.net/alstar/`), seluruh perangkat langsung terhubung otomatis ke database yang sama dengan server lokal tanpa perlu mengetik ulang link database maupun Google Script.
  - **Tombol pilihan tampilan grid kartu / tabel** pada setiap tabel (Data Alumni, Manajemen Akun PIC, dan Struktur 5 Tab Google Sheets) yang langsung tersimpan otomatis ke database.
  - Panel alat **Data Alumni** (Ekspor Sekolah / Upload Excel / Pilih Koordinator — tetap menyisakan kotak **Filter Data Alumni**), setiap grafik Recharts, panel **`Struktur 5 Tab Google Sheets`**, maupun kartu **`Google Apps Script (Code.gs) Lengkap`** dapat di-**`Minimize`** / **`Tampilkan`**, dan status lipatannya tersimpan permanen di `Pengaturan` (`alumni_tools_minimized`, `charts_minimized`, `sheets_blueprint_minimized`, `code_gs_minimized`, `minimized_sheet_tabs`).
  - Tautan teks **`Isi Contoh Data`**, **`Reset Data Database`**, dan **`Unduh Template`** terintegrasi rapi di tab **`Database`** di samping **`Buka Database Google Sheets`**.
  - Tombol **`Tarik Data Dari Database`** hanya menarik data terbaru dari Google Sheets ke aplikasi **tanpa keluar dari akun** yang sedang login.
  - **`Auto-Kirim 10 Menit`** dengan penghitung mundur (`MM:SS`) dan sakelar **`Notifikasi Email Alumni Baru`** (terletak di baris atas sinkronisasi paling kanan) yang statusnya tersimpan permanen di tab **`Pengaturan`** Google Sheets bersama seluruh 30 kunci konfigurasi aplikasi.
  - Input **`Link / ID Google Spreadsheet`** yang otomatis menyisipkan variabel `SPREADSHEET_LINK` ke dalam kode `Code.gs` siap salin, serta link **`Buka Database Google Sheets`** untuk langsung membuka file Google Sheets.
  - Mendukung **`superAdminBatchUpdateUsers`**, **`superAdminBatchDeleteUsers`**, **`adminBatchUpdateAlumni`**, **`adminGenerateAlumniUsers`**, **`adminImportAlumni`**, **`adminResetDatabase`**, **`adminApproveInfoReuni`**, **`adminApproveAgendaCategory`**, dan **`superAdminSwitchUser`** secara penuh ke Google Sheets.

### 4. Halaman Tentang Aplikasi & Buku Panduan Pengguna
- Menu **Tentang** (`TentangView.tsx`) menyajikan latar belakang platform, kredit pembuat sistem (**Antonius Seno Pratomo, S.Kom.**), nilai inti Yayasan Tarakanita (**Cc5**), daftar interaktif 13 unit sekolah, dan komitmen privasi data alumni.
- Tersedia menu **Panduan** untuk tiga peran (**Alumni & Umum**, **Koordinator Alumni `<Nama Sekolah>`**, dan **Super Admin Sekolah / Yayasan**), dilengkapi tangkapan layar antarmuka terbaru yang dapat diperbesar dan diunduh menjadi **PDF A4**.

### 5. Keamanan Login, Pengaturan GS Tersembunyi & Setup Admin Database
- Jendela **Masuk Pengurus** (`LoginModal.tsx`) tidak menampilkan informasi akun atau kredensial Super Admin kepada pengunjung umum.
- Khusus pengurus/administrator yang perlu mengatur **Link Web App GS** dan **Link / ID Google Spreadsheet** sebelum masuk, klik/ketuk **logo ALSTAR sebanyak 3 kali** atau tekan **`Alt+G`** pada modal Login untuk membuka panel pengaturan tersembunyi (saat koneksi berhasil disimpan, data terbaru otomatis ditarik).
- **Auto-Tarik Data & Keluar Otomatis Saat Simpan Link GS**: Ketika koneksi berhasil tersambung dan tombol **`Simpan Link GS`** (atau **`Simpan Koneksi`**) ditekan, sistem otomatis **menarik data terbaru dari database** terlebih dahulu lalu **mengeluarkan sesi akun aplikasi** menuju layar Login:
  - Jika tab `Users` di database sudah berisi akun, pengguna wajib masuk dengan akun yang terdaftar di database.
  - Jika tab `Users` di database masih kosong, aplikasi otomatis menampilkan formulir **Buat Akun Admin Pertama** (`setupFirstAdmin`) untuk membuat Super Admin pertama di Google Sheets.

---

## Teknologi yang Digunakan

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Recharts (`recharts`), Lucide Icons, Motion
- **Ekspor Excel & PDF**: `xlsx` (SheetJS), `jspdf`, `jspdf-autotable` (`Cetak PDF`, `Ekspor ke PDF`, `PDF Data Diri` & `Unduh Profil PDF`)
- **Backend / Server Lokal & Subpath `/alstar/`**: Express (`server.ts`) dengan dual mount pada `/alstar/` dan `/` (port default lokal `9630`) serta endpoint `/api/resolve-url`, `/api/gas-proxy`, dan `/api/server-config` (sinkronisasi konfigurasi server otomatis)
- **Mobile Android**: Capacitor 7 (`capacitor.config.json`) + GitHub Actions Workflow (`.github/workflows/build-apk.yml`)
- **Database Bawaan Terhubung (Default Connected)**: Google Sheets (`https://s.id/db-alstar`) + Google Apps Script (`https://s.id/gs-alstar`, backend API `google-apps-script/Code.gs` v2.34.0). Terhubung otomatis saat aplikasi dibuka di perangkat manapun.

---

## Struktur Proyek

```text
├── .github/workflows/
│   └── build-apk.yml              # GitHub Actions build APK Android otomatis (Node 22, JDK 21, SDK 35, Capacitor 7)
├── google-apps-script/
│   ├── Code.gs                    # Backend Google Apps Script v2.34.0 (incl. ?action=ping, ?action=getStats, adminImportAlumni, adminResetDatabase & 30 settings)
│   └── SHEETS_SCHEMA.md           # Dokumentasi skema 5 tab Database Google Sheets
├── public/
│   ├── logo-tarki.svg             # Logo resmi Yayasan Tarakanita (jantung hati + bintang kuning)
│   └── manifest.json              # Konfigurasi manifest web (ALSTAR)
├── src/
│   ├── assets/images/             # 4 gambar banner default resmi Sekolah Tarakanita
│   ├── components/                # Komponen UI (Beranda, Grafik Recharts + Minimize, Direktori, Tracer, Agenda, Panduan, Tentang, Dashboard, Modal)
│   ├── context/ThemeContext.tsx   # Pengaturan tema Terang / Gelap
│   ├── data/
│   │   ├── appsScriptBlueprint.ts # Generator Code.gs v2.34.0 otomatis terisi SPREADSHEET_LINK
│   │   └── seedData.ts            # Daftar 13 unit sekolah Yayasan Tarakanita & data awal
│   ├── services/alumniService.ts  # Layanan API GS 5-tab, ping status DB, Impor Excel langsung, Reset DB, Kategori Sekolah Kustom, Push/Pull 30 pengaturan, Backup/Restore JSON & auth
│   ├── types/alumni.ts            # Definisi tipe TypeScript
│   └── utils/
│       ├── appPath.ts             # Resolver subpath /alstar/ & path relatif aset/API
│       ├── exportReports.ts       # Ekspor Excel 3-sheet, Cetak PDF, Ekspor ke PDF, PDF Data Diri & Backup JSON
│       ├── imageCompression.ts    # Auto-fit dimensi/rasio & kompresi gambar (Banner, Logo, Poster, Foto) <= 42k karakter
│       └── userManualGenerator.ts # Generator Buku Panduan PDF & tangkapan layar Canvas
├── capacitor.config.json          # Konfigurasi Capacitor Android (id.tarakanita.alstar, appName: ALSTAR)
├── server.ts                      # Server produksi Express (port default 9630, mount /alstar/ & /)
├── index.html
└── package.json
```

---

## Menjalankan Aplikasi Secara Lokal & Subpath `http://tarakanita.ddns.net/alstar/`

1. **Instal dependensi**:
   ```bash
   npm install
   ```

2. **Mode pengembangan / server lokal lengkap (Port default `9630` — `http://localhost:9630` atau `http://localhost:9630/alstar/`)**:
   ```bash
   npm run start:local
   ```
   *(Atau `npm run local` untuk Vite dev di port `9630`, dan `npm run dev` untuk mode preview port `3000`).*

3. **Build produksi & jalankan server Express lokal (Port default `9630` — mendukung `/alstar/` & `/`)**:
   ```bash
   npm run build
   npm run start:local
   ```
   Server Express (`server.ts`) otomatis me-mount aplikasi beserta API `/alstar/api/*` dan `/api/*` sehingga langsung bisa diakses di `http://localhost:9630/` maupun `http://localhost:9630/alstar/`, dan seluruh komputer/HP yang mengakses server ini langsung berbagi koneksi database yang sama via `server-db-config.json`.

4. **Konfigurasi Reverse Proxy Nginx untuk `http://tarakanita.ddns.net/alstar/`**:
   ```nginx
   location = /alstar {
       return 301 /alstar/;
   }

   location /alstar/ {
       proxy_pass http://127.0.0.1:9630/alstar/;
       proxy_http_version 1.1;
       proxy_set_header Host $host;
       proxy_set_header X-Real-IP $remote_addr;
       proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
       proxy_set_header X-Forwarded-Proto $scheme;
   }
   ```
   *(Catatan: Vite dikonfigurasi dengan `base: './'` dan helper `src/utils/appPath.ts`, sehingga baik diteruskan ke `/alstar/` maupun di-strip ke `/` tetap berjalan normal tanpa aset patah).*

5. **Pemeriksaan tipe TypeScript**:
   ```bash
   npm run lint
   ```

---

## Panduan Integrasi Database (Google Sheets & Apps Script)

Aplikasi ALSTAR **secara bawaan telah terhubung (default connected)** ke Google Spreadsheet database (`https://s.id/db-alstar`) dan Web App Google Apps Script (`https://s.id/gs-alstar`, Code.gs v2.34.0). Apabila ingin menghubungkan ke database Google Sheets milik sekolah/yayasan sendiri:

1. Masuk ke **Dashboard Pengurus** melalui tombol **Masuk Pengurus** dengan akun Super Admin. *(Apabila ingin menautkan server GS sebelum login, klik logo ALSTAR 3 kali atau tekan `Alt+G` pada modal Login).*
2. Buka tab **`Database`** (atau klik tombol **Buka Wizard Koneksi & Template**).
3. Unduh template Excel/Sheets 5 tab (`Data_Alumni`, `Users`, `Info_Reuni`, `Kategori_Agenda`, `Pengaturan`), unggah ke Google Drive, lalu buka dengan Google Sheets.
4. Salin URL atau ID Google Spreadsheet tersebut ke kolom **`Link / ID Google Spreadsheet`** (default: `https://s.id/db-alstar`, tersedia juga tautan cepat **`Isi Contoh Data Alumni`**, **`Reset Data Database`**, dan **`Unduh Template Database`**) — tautan akan otomatis disisipkan ke `SPREADSHEET_LINK` di dalam skrip `Code.gs` (`v2.34.0`) pada panel aplikasi, dan tombol **`Buka Database Google Sheets`** siap dipakai kapan saja untuk membuka file Spreadsheet tersebut. Panel **`Struktur 5 Tab Google Sheets`** dan kartu **`Google Apps Script (Code.gs) Lengkap`** di bawahnya dapat di-minimize atau ditampilkan sesuai kebutuhan.
5. Buka **Extensions -> Apps Script** pada Spreadsheet, tempel skrip `Code.gs` (`v2.34.0`), jalankan `setupInitialDatabase()`, lalu pilih **Deploy -> New deployment -> Web app** (*Execute as: Me*, *Who has access: Anyone*).
6. Tempel URL `/exec` (atau shortlink seperti `https://s.id/gs-alstar`) ke kolom **`Link Web App Google Apps Script`**, lalu klik **Uji Koneksi** dan **Simpan Link GS** — indikator **Database: Online** pada Navbar akan aktif dan diperbarui otomatis setiap 1 menit serta tersinkron ke perangkat lain via server lokal.
7. Saat koneksi berhasil dan **Simpan Link GS** ditekan, aplikasi otomatis **menarik data terbaru dari database** lalu **keluar dari sesi** agar Anda masuk menggunakan akun yang terdaftar di tab `Users` database — atau langsung membuat akun **Super Admin pertama** bila tab `Users` masih kosong.
8. Setelah masuk kembali, gunakan tombol **`Kirim Data Ke Database`**, **`Tarik Data Dari Database`** (menarik data tanpa keluar akun), **`Simpan Pengaturan Tampilan`** (untuk menyimpan logo, banner Tarakanita / banner kustom auto-fit & **Kategori Sekolah Tambahan** ke database), **`Isi Contoh Data Alumni (2/Sekolah)`**, **`Reset Data Database`** (menghapus alumni, agenda & koordinator sambil mempertahankan pengaturan & akun Admin), pengelompokan & filter cepat **`Data Alumni per Unit Sekolah`**, **Minimize Grafik**, **Cetak PDF per Unit Sekolah**, **Menu Filter Status Verifikasi**, tombol **`Edit`** langsung 32 kolom di Data Alumni, **`Pilih Koordinator / Generate Akun`**, persetujuan **`Setujui` / `Tolak`** usulan Koordinator di tab Kelola Agenda, serta **`Auto-Kirim 10 Menit`** di Dashboard Super Admin untuk menjaga keselarasan penuh seluruh 5 tab (`Data_Alumni` 32 kolom, `Users` 10 kolom, `Info_Reuni` 13 kolom, `Kategori_Agenda` 6 kolom, dan `Pengaturan` **30 kunci**). Endpoint GET `?action=ping` & `?action=getStats` tersedia pada `Code.gs v2.34.0`.

---

## Build Android APK Otomatis (GitHub Actions + Capacitor)

Repositori sudah dilengkapi workflow `.github/workflows/build-apk.yml` serta konfigurasi `capacitor.config.json` (`appId: id.tarakanita.alstar`, `appName: ALSTAR`) sehingga APK Android dapat dibuat langsung di GitHub:

1. Push perubahan ke cabang **`main`** atau **`master`**, atau buka tab **Actions -> Build Android APK (ALSTAR) -> Run workflow** (`workflow_dispatch`) di GitHub.
2. Workflow secara otomatis menjalankan **Node.js 22**, **Java JDK 21**, **Android SDK** (dengan persetujuan lisensi otomatis), pemeriksaan tipe (`npm run lint`), build web (`npm run build`), instalasi **Capacitor 7** (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`), sinkronisasi proyek Android (`npx cap add android && npx cap sync android`), konfigurasi izin `INTERNET` & `ACCESS_NETWORK_STATE`, dan kompilasi `./gradlew assembleDebug`.
3. Setelah selesai, unduh file **`ALSTAR-mobile.apk`** dari bagian **Artifacts (`ALSTAR-Android-APK`)** pada ringkasan workflow GitHub Actions dan pasang langsung di perangkat Android.

---

## Pembuat Sistem

- **Antonius Seno Pratomo, S.Kom.** — Perancang & Pengembang **ALSTAR (Alumni Sekolah Tarakanita)**
