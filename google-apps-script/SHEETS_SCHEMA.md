# Struktur Database Google Sheets — JEJAK TARKI (SMA Tarakanita Citra Raya)

Buat 1 file Google Sheets baru (misal: `DB_Alumni_SMA_Tarakanita_Citra_Raya`) dengan tepat **3 tab (worksheet)** berikut:

---

## 1. Tab `Data_Alumni`
Menyimpan seluruh profil alumni, tracer study pendidikan lanjut, karier, serta preferensi privasi kontak.

| Kolom | Nama Header | Tipe Data | Contoh Isi | Keterangan |
|---|---|---|---|---|
| A | `id_alumni` | String (PK) | `TRK-2005-001` | ID unik otomatis oleh Apps Script |
| B | `nama_lengkap` | String | `Ignatius Pratama Wijaya` | Nama lengkap saat bersekolah |
| C | `nama_panggilan` | String | `Tama` | Nama akrab / sapaan |
| D | `jenis_kelamin` | Enum | `Laki-laki` | `Laki-laki` / `Perempuan` |
| E | `tempat_lahir` | String | `Tangerang` | Kota kelahiran |
| F | `tanggal_lahir` | Date (`YYYY-MM-DD`) | `1987-05-14` | Disembunyikan dari direktori publik |
| G | `angkatan` | Number | `1` | Angkatan ke-1 hingga angkatan terbaru |
| H | `tahun_lulus` | Number | `2005` | Tahun kelulusan SMA |
| I | `jurusan_sma` | Enum | `IPA` | `IPA` / `IPS` / `Bahasa` / `Kurikulum Merdeka` |
| J | `no_whatsapp` | String (`628...`) | `6281290011223` | Kunci anti-duplikat & target Fonnte WA |
| K | `email` | String | `tama.wijaya@example.com` | Kunci anti-duplikat & email konfirmasi |
| L | `alamat_lengkap` | Text | `Jl. Boulevard Citra Raya Blok F2` | Hanya tampil di dashboard admin |
| M | `kota_domisili` | String | `Jakarta Selatan` | Kota domisili saat ini |
| N | `negara_domisili` | String | `Indonesia` | Negara domisili saat ini |
| O | `privasi_kontak` | Enum | `Tampilkan ke Alumni` | `Tampilkan ke Alumni` / `Hanya Admin Sekolah` |
| P | `linkedin_url` | URL | `https://linkedin.com/in/tama` | Opsional |
| Q | `instagram_handle` | String | `@tamawijaya` | Opsional |
| R | `foto_url` | URL | `` | Opsional (link foto profil) |
| S | `status_studi` | Enum | `S2` | `Tidak Kuliah` / `D3` / `S1` / `S2` / `S3` |
| T | `nama_kampus` | String | `Universitas Indonesia` | Perguruan tinggi terakhir/saat ini |
| U | `fakultas_prodi` | String | `FT - Teknik Industri` | Fakultas & Program Studi |
| V | `jalur_masuk` | Enum | `SNBT` | `SNBP` / `SNBT` / `Mandiri` / `Beasiswa` / `Kedinasan` / `-` |
| W | `status_aktivitas` | Enum | `Bekerja` | `Bekerja` / `Wirausaha` / `Studi Lanjut` / `Ibu Rumah Tangga` / `Mencari Kerja` / `Pensiun` |
| X | `bidang_industri` | String | `Teknologi Informasi` | Sektor pekerjaan / usaha |
| Y | `jabatan_posisi` | String | `VP of Engineering` | Jabatan / peran saat ini |
| Z | `nama_perusahaan` | String | `PT Nusantara Digital` | Perusahaan / instansi / nama usaha |
| AA | `waktu_tunggu_kerja` | Enum | `< 3 bulan` | `< 3 bulan` / `3–6 bulan` / `> 6 bulan` / `Setelah lulus kuliah` / `-` |
| AB | `kesan_pesan` | Text | `Nilai Cc5 Tarakanita selalu menjadi pegangan.` | Pesan untuk sekolah & adik kelas |
| AC | `bersedia_mentor` | Enum | `Ya` | `Ya` / `Belum Saat Ini` |
| AD | `status_verifikasi` | Enum | `Terverifikasi` | `Terverifikasi` / `Menunggu Verifikasi` |
| AE | `updated_at` | ISO Timestamp | `2026-12-01T08:30:00Z` | Waktu pembaruan terakhir |

---

## 2. Tab `Users`
Menyimpan akun pengurus untuk **Super Admin** (Pihak Sekolah / Humas / IT) dan **Koordinator Angkatan** (PIC per angkatan).

| Kolom | Nama Header | Tipe Data | Contoh Isi | Keterangan |
|---|---|---|---|---|
| A | `user_id` | String (PK) | `USR-001` | ID pengguna |
| B | `nama_lengkap` | String | `Sr. Maria Clara, CB` | Nama pengelola |
| C | `email` | String | `admin@tarakanitacitraraya.sch.id` | Email login |
| D | `password_hash` | String (SHA-256) | `a4f9...` | Hash SHA-256 tersalt |
| E | `role` | Enum | `Super Admin` | `Super Admin` / `Koordinator Angkatan` |
| F | `angkatan_pic` | String | `ALL` atau `1` | `ALL` untuk Super Admin, angka angkatan untuk Koordinator |
| G | `status_akun` | Enum | `Aktif` | `Aktif` / `Nonaktif` |
| H | `last_login` | ISO Timestamp | `2026-12-08T01:00:00Z` | Waktu login terakhir |

---

## 3. Tab `Info_Reuni`
Menyimpan pengumuman resmi sekolah dan agenda reuni/jejaring dari Koordinator Angkatan.

| Kolom | Nama Header | Tipe Data | Contoh Isi | Keterangan |
|---|---|---|---|---|
| A | `info_id` | String (PK) | `INF-001` | ID pengumuman |
| B | `judul` | String | `Reuni Akbar 20 Tahun SMA Tarakanita Citra Raya` | Judul pengumuman |
| C | `kategori` | Enum | `Reuni Akbar` | `Reuni Akbar` / `Reuni Angkatan` / `Bakti Sosial` / `Jejaring Bisnis & Karir` / `Info Sekolah` |
| D | `target_angkatan` | String | `Semua Angkatan` atau `Angkatan 1` | Sasaran audiens |
| E | `tanggal_acara` | Date (`YYYY-MM-DD`) | `2026-08-15` | Tanggal pelaksanaan |
| F | `waktu_lokasi` | String | `09.00 WIB · Aula SMA Tarakanita Citra Raya` | Jam dan tempat |
| G | `ringkasan` | Text | `Temu kangen lintas Angkatan 1 s.d. 22...` | Detail informasi & agenda |
| H | `kontak_panitia` | String | `6281290011223 (Kak Tama)` | Narahubung resmi |
| I | `dibuat_oleh` | String | `Humas SMA Tarakanita` | Nama pembuat pengumuman |
| J | `created_at` | ISO Timestamp | `2026-11-20T10:00:00Z` | Tanggal posting |
