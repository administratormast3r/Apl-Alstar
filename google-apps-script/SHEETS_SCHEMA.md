# Struktur Database Google Sheets — ALSTAR (Alumni Sekolah Tarakanita)

Buat 1 file Google Sheets baru (misal: `Database_Alumni_Sekolah_Tarakanita`) dengan **5 tab (worksheet)** berikut. Anda juga dapat menjalankan fungsi `setupInitialDatabase()` di `Code.gs` (`v2.32.0`) agar seluruh tab terbentuk dan terisi bawaan otomatis. Aplikasi **ALSTAR** mendukung deployment di subpath **`http://tarakanita.ddns.net/alstar/`** maupun server lokal pada port default **`9630`**. Pada tab **`Database`** tersedia kontrol **Minimize / Tampilkan** untuk keseluruhan **`Struktur 5 Tab Google Sheets`**, per masing-masing tab, maupun kartu **`Google Apps Script (Code.gs) Lengkap`**, sedangkan pada tab **Data Alumni** panel alat Ekspor/Upload/Koordinator dapat di-**Minimize** sambil tetap menyisakan kotak **Filter Data Alumni** dan **Menu Filter Status Verifikasi** (`Semua Status`, `Sudah Terverifikasi`, `Belum Terverifikasi`), grafik Recharts interaktif persebaran **Angkatan, Unit Sekolah, Bidang Pekerjaan & Status Aktivitas**, bilah **Pengelompokan & Filter Cepat per Unit Sekolah** (toggle **`Kelompok Unit Sekolah`** vs **`Tabel Daftar`**, switcher **`Tabel` | `Grid Kartu`** dengan pagination 10 data per halaman pada kedua mode), tombol Verifikasi/Unverifikasi pada baris aksi dengan **dialog konfirmasi** sebelum perubahan, pengurutan bawaan berdasarkan `unit_sekolah` (`alumni_view_mode`, `alumni_sort_key`, `alumni_sort_dir`), serta proteksi penuh record alumni akun sesi aktif agar **tidak dapat dihapus maupun di-unverifikasi**. Endpoint GET `?action=getStats` juga tersedia pada `Code.gs v2.32.0` untuk membaca rekap statistik per Angkatan, Unit Sekolah, Bidang Pekerjaan (`bidang_industri`), dan Status Aktivitas. Tabel **Pengguna (Users)** dilengkapi dengan **Filter Bar**, pengurutan kolom tersimpan (`users_sort_key` & `users_sort_dir`), checkbox seleksi massal, **Bulk Action Bar**, proteksi akun aktif, serta tombol aksi 2×2. Seluruh data hingga detail terkecil tersimpan di Google Sheets dan mendukung **Kirim (Push)** dan **Tarik (Pull)** dua arah oleh **Super Admin** dari menu **Database** (termasuk banner default resmi Sekolah Tarakanita & banner kustom auto-fit `app_banner_url`). Peran Koordinator (`Koordinator Alumni <Nama Sekolah>`) dibatasi ketat berdasarkan **sekolah asal koordinator**: tabel **Data Alumni**, **Antrean Konfirmasi**, dan **Konfirmasi Semua** hanya memproses alumni dari **sekolah asal koordinator** (lintas semua angkatan; sekolah lain otomatis disembunyikan & ditolak di backend), tanpa akses ke Database, Pengaturan Tampilan, Manajemen Akun PIC, Backup/Restore JSON, ataupun tombol tukar pengguna, serta usulan pengumuman/kategori darinya wajib disetujui Super Admin sebelum tayang ke publik.

---

## 1. Tab `Data_Alumni`
Menyimpan seluruh profil alumni lintas unit sekolah Yayasan Tarakanita, tracer study pendidikan lanjut, karier, serta preferensi privasi kontak (32 kolom A–AF).

| Kolom | Nama Header | Tipe Data | Contoh Isi | Keterangan |
|---|---|---|---|---|
| A | `id_alumni` | String (PK) | `TRK-2005-001` | ID unik otomatis oleh Apps Script |
| B | `unit_sekolah` | String | `SMA Tarakanita Citra Raya` | Asal unit sekolah Yayasan Tarakanita |
| C | `nama_lengkap` | String | `Ignatius Pratama Wijaya` | Nama lengkap saat bersekolah |
| D | `nama_panggilan` | String | `Tama` | Nama akrab / sapaan |
| E | `jenis_kelamin` | Enum | `Laki-laki` | `Laki-laki` / `Perempuan` |
| F | `tempat_lahir` | String | `Tangerang` | Kota kelahiran |
| G | `tanggal_lahir` | Date (`YYYY-MM-DD`) | `1987-05-14` | Disembunyikan dari direktori publik |
| H | `angkatan` | Number | `1` | Angkatan ke-1 hingga angkatan terbaru |
| I | `tahun_lulus` | Number | `2005` | Tahun kelulusan sekolah |
| J | `jurusan_sma` | Enum | `IPA` | `IPA` / `IPS` / `Bahasa` / `Kurikulum Merdeka` |
| K | `no_whatsapp` | String (Text) | `081290011223` | Format teks `@` agar awalan 0 terjaga; kunci anti-duplikat |
| L | `email` | String | `tama.wijaya@alumni-tarki.id` | Kunci anti-duplikat & email konfirmasi |
| M | `alamat_lengkap` | Text | `Jl. Boulevard Citra Raya Blok F2` | Hanya tampil di dashboard admin |
| N | `kota_domisili` | String | `Jakarta Selatan` | Kota domisili saat ini |
| O | `negara_domisili` | String | `Indonesia` | Negara domisili saat ini |
| P | `privasi_kontak` | Enum | `Tampilkan ke Alumni` | `Tampilkan ke Alumni` / `Hanya Admin Sekolah` |
| Q | `linkedin_url` | URL | `https://linkedin.com/in/tama` | Opsional |
| R | `instagram_handle` | String | `@tamawijaya` | Opsional |
| S | `foto_url` | URL | `` | Opsional (link foto profil) |
| T | `status_studi` | Enum | `S2` | `Tidak Kuliah` / `D3` / `S1` / `S2` / `S3` |
| U | `nama_kampus` | String | `Universitas Indonesia` | Perguruan tinggi terakhir/saat ini |
| V | `fakultas_prodi` | String | `FT - Teknik Industri` | Fakultas & Program Studi |
| W | `jalur_masuk` | Enum | `SNBT` | `SNBP` / `SNBT` / `Mandiri` / `Beasiswa` / `Kedinasan` / `-` |
| X | `status_aktivitas` | Enum | `Bekerja` | `Bekerja` / `Wirausaha` / `Studi Lanjut` / `Ibu Rumah Tangga` / `Mencari Kerja` / `Pensiun` |
| Y | `bidang_industri` | String | `Teknologi Informasi` | Sektor pekerjaan / usaha |
| Z | `jabatan_posisi` | String | `VP of Engineering` | Jabatan / peran saat ini |
| AA | `nama_perusahaan` | String | `PT Nusantara Digital` | Perusahaan / instansi / nama usaha |
| AB | `waktu_tunggu_kerja` | Enum | `< 3 bulan` | `< 3 bulan` / `3–6 bulan` / `> 6 bulan` / `Setelah lulus kuliah` / `-` |
| AC | `kesan_pesan` | Text | `Nilai Cc5 Tarakanita selalu menjadi pegangan.` | Pesan untuk sekolah & adik kelas |
| AD | `bersedia_mentor` | Enum | `Ya` | `Ya` / `Belum Saat Ini` |
| AE | `status_verifikasi` | Enum | `Terverifikasi` | `Terverifikasi` / `Menunggu Verifikasi` |
| AF | `updated_at` | ISO Timestamp | `2026-12-08T08:30:00Z` | Waktu pembaruan terakhir |

---

## 2. Tab `Users`
Menyimpan akun pengurus untuk **Super Admin** dan **Koordinator Alumni** (`Koordinator Alumni <Nama Sekolah>`). Apabila kosong saat database baru dihubungkan, aplikasi mengarahkan pembuatan akun Super Admin pertama saat login.

| Kolom | Nama Header | Tipe Data | Contoh Isi | Keterangan |
|---|---|---|---|---|
| A | `user_id` | String (PK) | `USR-001` | ID pengguna |
| B | `nama_lengkap` | String | `Administrator` | Nama pengelola |
| C | `email` | String | `admin@tarakanita.sch.id` | Username / Email login |
| D | `password` | String | *(opsional / kosong)* | Kosong saat dibuat via setup awal (sandi terenkripsi pada `password_hash`) |
| E | `password_hash` | String (SHA-256) | `a4f9...` | Hash SHA-256 tersalt otomatis oleh Code.gs |
| F | `role` | Enum | `Super Admin` | `Super Admin` / `Koordinator Alumni` (ditampilkan lengkap dengan nama sekolah asal pada UI) |
| G | `unit_sekolah` | String | `ALL` atau `SMA Tarakanita Citra Raya` | `ALL` untuk Super Admin, atau nama sekolah asal Koordinator Alumni |
| H | `angkatan_pic` | String | `ALL` | `ALL` (lintas seluruh angkatan sekolah asal koordinator) |
| I | `status_akun` | Enum | `Aktif` | `Aktif` / `Nonaktif` |
| J | `last_login` | ISO Timestamp | `2026-12-08T01:00:00Z` | Waktu login terakhir (termasuk saat Super Admin bertukar pengguna lewat tombol `Login`) |

---

## 3. Tab `Info_Reuni`
Menyimpan pengumuman resmi sekolah/yayasan dan agenda reuni/jejaring dari Super Admin maupun usulan Koordinator Alumni (13 kolom A–M).

| Kolom | Nama Header | Tipe Data | Contoh Isi | Keterangan |
|---|---|---|---|---|
| A | `info_id` | String (PK) | `INF-001` | ID pengumuman |
| B | `judul` | String | `Reuni Akbar Lintas Generasi Sekolah Tarakanita` | Judul pengumuman |
| C | `kategori` | String | `Reuni Akbar` | Kategori bawaan (`Reuni Akbar`, `Reuni Angkatan`, `Bakti Sosial`, `Jejaring Bisnis & Karir`, `Info Sekolah`) atau kategori kustom buatan Admin |
| D | `target_angkatan` | String | `Semua Angkatan` atau `Angkatan 1` | Sasaran audiens |
| E | `tanggal_acara` | Date (`YYYY-MM-DD`) | `2026-08-22` | Tanggal pelaksanaan |
| F | `waktu_lokasi` | String | `16.00 WIB · Kampus Tarakanita Citra Raya` | Jam dan tempat |
| G | `ringkasan` | Text | `Mengundang seluruh alumni lintas unit...` | Detail informasi & agenda |
| H | `kontak_panitia` | String | `6281290011223 (Kak Tama)` | Narahubung resmi |
| I | `dibuat_oleh` | String | `Humas & IT Yayasan Tarakanita Pusat` | Nama pembuat pengumuman |
| J | `created_at` | ISO Timestamp | `2026-12-08T10:00:00Z` | Tanggal posting |
| K | `gambar` | URL / Base64 | `https://...` | Opsional gambar/poster agenda |
| L | `unit_sekolah` | String | `SMA Tarakanita Citra Raya` | Opsional unit penyelenggara |
| M | `status_persetujuan` | Enum | `Disetujui` | `Disetujui` / `Menunggu Persetujuan` / `Ditolak` (usulan Koordinator wajib disetujui Super Admin sebelum tayang publik) |

---

## 4. Tab `Kategori_Agenda`
Menyimpan daftar kategori agenda standar maupun kategori tambahan (**Kustom**) beserta status persetujuannya sehingga tampil konsisten di seluruh perangkat (6 kolom A–F).

| Kolom | Nama Header | Tipe Data | Contoh Isi | Keterangan |
|---|---|---|---|---|
| A | `category_id` | String (PK) | `KAT-001` | ID kategori otomatis |
| B | `nama_kategori` | String | `Turnamen Alumni` | Nama kategori agenda |
| C | `jenis` | Enum | `Kustom` | `Standar` / `Kustom` |
| D | `dibuat_oleh` | String | `Administrator` | Nama pembuat kategori |
| E | `created_at` | ISO Timestamp | `2026-12-08T10:00:00Z` | Waktu dibuat |
| F | `status_persetujuan` | Enum | `Disetujui` | `Disetujui` / `Menunggu Persetujuan` / `Ditolak` (usulan Koordinator wajib disetujui Super Admin) |

---

## 5. Tab `Pengaturan`
Menyimpan seluruh pengaturan aplikasi hingga detail terkecil (**28 kunci lengkap**: identitas & branding logo, nama, tagline, pembuat aplikasi `app_creator` yang dikunci tetap ke **Antonius Seno Pratomo, S.Kom.**, gambar banner dashboard/beranda hasil unggahan sendiri yang disesuaikan otomatis/auto-fit ke `1200×450 px`, preferensi kolom PDF A4, notifikasi, tema, tampilan direktori, status minimize panel alat Data Alumni, `Struktur 5 Tab Google Sheets` per bagian & per tab maupun kartu `Code.gs`, mode tampilan grup/daftar, mode tata letak Tabel/Grid Kartu pada seluruh tabel, pengurutan, koneksi database, dan jejak sinkronisasi) agar tersinkronisasi dua arah ke Google Sheets melalui tombol **Simpan Pengaturan Tampilan** maupun **Kirim Data Ke Database** (selain `PropertiesService`).

| Kolom | Nama Header | Tipe Data | Contoh Isi | Keterangan |
|---|---|---|---|---|
| A | `setting_key` | String (PK) | `app_name` | 28 kunci pengaturan (`app_name`, `app_tagline`, `app_creator`, `app_logo_url`, `app_banner_url`, `pdf_export_columns`, `email_notif_enabled`, `auto_sync_10m`, `theme_mode`, `default_direktori_view`, `alumni_tools_minimized`, `sheets_blueprint_minimized`, `code_gs_minimized`, `minimized_sheet_tabs`, `alumni_view_mode`, `alumni_layout_mode`, `alumni_sort_key`, `alumni_sort_dir`, `users_view_mode`, `users_layout_mode`, `users_sort_key`, `users_sort_dir`, `blueprint_layout_mode`, `spreadsheet_url`, `gas_web_app_url`, `code_gs_version`, `last_sync_at`, `last_sync_by`) |
| B | `setting_value` | String | `ALSTAR` | Nilai pengaturan aktif (gambar auto-fit terkompresi <= 49.500 karakter; `app_creator` terkunci `Antonius Seno Pratomo, S.Kom.`) |
| C | `keterangan` | String | `Nama resmi aplikasi yang tampil di navbar & dokumen` | Penjelasan singkat |
| D | `updated_at` | ISO Timestamp | `2026-12-10T10:00:00Z` | Waktu pembaruan terakhir |
