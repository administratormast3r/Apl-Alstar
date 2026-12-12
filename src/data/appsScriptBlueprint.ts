export interface SheetColumnSpec {
  col: string;
  name: string;
  type: string;
  example: string;
  note: string;
}

export const SHEETS_BLUEPRINT: {
  tabName: string;
  description: string;
  columns: SheetColumnSpec[];
}[] = [
  {
    tabName: 'Data_Alumni',
    description:
      'Bank data utama seluruh alumni lintas unit sekolah Yayasan Tarakanita (Angkatan 1 s.d. terbaru), tracer study pendidikan lanjutan, riwayat karier, serta pengaturan privasi kontak.',
    columns: [
      { col: 'A', name: 'id_alumni', type: 'String (PK)', example: 'TRK-2005-001', note: 'ID unik otomatis' },
      { col: 'B', name: 'unit_sekolah', type: 'String', example: 'SMA Tarakanita Citra Raya', note: 'Asal unit sekolah Tarakanita' },
      { col: 'C', name: 'nama_lengkap', type: 'String', example: 'Ignatius Pratama Wijaya', note: 'Nama saat sekolah' },
      { col: 'D', name: 'nama_panggilan', type: 'String', example: 'Tama', note: 'Sapaan akrab' },
      { col: 'E', name: 'jenis_kelamin', type: 'Enum', example: 'Laki-laki', note: 'Laki-laki / Perempuan' },
      { col: 'F', name: 'tempat_lahir', type: 'String', example: 'Tangerang', note: 'Kota lahir' },
      { col: 'G', name: 'tanggal_lahir', type: 'Date', example: '1987-04-12', note: 'Privat (Admin saja)' },
      { col: 'H', name: 'angkatan', type: 'Number', example: '1', note: 'Angkatan ke-1 s.d. 22' },
      { col: 'I', name: 'tahun_lulus', type: 'Number', example: '2005', note: 'Tahun kelulusan' },
      { col: 'J', name: 'jurusan_sma', type: 'Enum', example: 'IPA', note: 'IPA / IPS / Bahasa / Kurikulum Merdeka' },
      { col: 'K', name: 'no_whatsapp', type: 'String (Text)', example: '081290011223', note: 'Bisa awalan 0, kunci anti-duplikat' },
      { col: 'L', name: 'email', type: 'String', example: 'tama.wijaya@alumni-tarki.id', note: 'Kunci anti-duplikat & Email' },
      { col: 'M', name: 'alamat_lengkap', type: 'Text', example: 'Jl. Taman Alamanda Citra Raya', note: 'Privat (Admin saja)' },
      { col: 'N', name: 'kota_domisili', type: 'String', example: 'Jakarta Selatan', note: 'Filter direktori publik' },
      { col: 'O', name: 'negara_domisili', type: 'String', example: 'Indonesia', note: 'Domisili negara' },
      { col: 'P', name: 'privasi_kontak', type: 'Enum', example: 'Tampilkan ke Alumni', note: 'Tampilkan ke Alumni / Hanya Admin Sekolah' },
      { col: 'Q', name: 'linkedin_url', type: 'URL', example: 'https://linkedin.com/in/...', note: 'Opsional' },
      { col: 'R', name: 'instagram_handle', type: 'String', example: '@tamawijaya', note: 'Opsional' },
      { col: 'S', name: 'foto_url', type: 'URL', example: '', note: 'Opsional' },
      { col: 'T', name: 'status_studi', type: 'Enum', example: 'S2', note: 'Tidak Kuliah / D3 / S1 / S2 / S3' },
      { col: 'U', name: 'nama_kampus', type: 'String', example: 'Universitas Indonesia', note: 'Kampus terakhir' },
      { col: 'V', name: 'fakultas_prodi', type: 'String', example: 'FT — Teknik Industri', note: 'Fakultas & Prodi' },
      { col: 'W', name: 'jalur_masuk', type: 'Enum', example: 'SNBT', note: 'SNBP / SNBT / Mandiri / Beasiswa / Kedinasan' },
      { col: 'X', name: 'status_aktivitas', type: 'Enum', example: 'Bekerja', note: 'Bekerja / Wirausaha / Studi Lanjut / dll' },
      { col: 'Y', name: 'bidang_industri', type: 'String', example: 'Teknologi Informasi', note: 'Sektor profesi' },
      { col: 'Z', name: 'jabatan_posisi', type: 'String', example: 'VP of Engineering', note: 'Posisi saat ini' },
      { col: 'AA', name: 'nama_perusahaan', type: 'String', example: 'PT Nusantara Digital', note: 'Instansi / Usaha' },
      { col: 'AB', name: 'waktu_tunggu_kerja', type: 'Enum', example: '< 3 bulan', note: 'Indikator Tracer Study' },
      { col: 'AC', name: 'kesan_pesan', type: 'Text', example: 'Nilai Cc5 selalu jadi kompas...', note: 'Pesan untuk sekolah' },
      { col: 'AD', name: 'bersedia_mentor', type: 'Enum', example: 'Ya', note: 'Ya / Belum Saat Ini' },
      { col: 'AE', name: 'status_verifikasi', type: 'Enum', example: 'Terverifikasi', note: 'Verifikasi admin/PIC' },
      { col: 'AF', name: 'updated_at', type: 'ISO Date', example: '2026-12-01T08:30:00Z', note: 'Audit timestamp' },
    ],
  },
  {
    tabName: 'Users',
    description:
      'Tabel akun pengurus untuk otentikasi RBAC: Super Admin dan Koordinator Alumni (<Nama Sekolah>). Jika kosong saat koneksi baru, aplikasi mengarahkan pembuatan Super Admin pertama saat login.',
    columns: [
      { col: 'A', name: 'user_id', type: 'String (PK)', example: 'USR-001', note: 'ID pengguna' },
      { col: 'B', name: 'nama_lengkap', type: 'String', example: 'Administrator', note: 'Nama pengelola' },
      { col: 'C', name: 'email', type: 'String', example: 'admin@tarakanita.sch.id', note: 'Username / Email login' },
      { col: 'D', name: 'password', type: 'String', example: 'Opsional (kosong jika terenkripsi)', note: 'Kosong saat dibuat lewat setup awal (terenkripsi di password_hash)' },
      { col: 'E', name: 'password_hash', type: 'SHA-256', example: 'Otomatis oleh Code.gs', note: 'Hash keamanan SHA-256' },
      { col: 'F', name: 'role', type: 'Enum', example: 'Super Admin', note: 'Super Admin / Koordinator Alumni' },
      { col: 'G', name: 'unit_sekolah', type: 'String', example: 'ALL / SMA Tarakanita Citra Raya', note: 'Sekolah asal Tarakanita yang dikelola koordinator' },
      { col: 'H', name: 'angkatan_pic', type: 'String', example: 'ALL', note: 'Selalu ALL (koordinator mengelola seluruh angkatan di sekolah asalnya)' },
      { col: 'I', name: 'status_akun', type: 'Enum', example: 'Aktif', note: 'Aktif / Nonaktif' },
      { col: 'J', name: 'last_login', type: 'ISO Date', example: '2026-12-08T08:00:00Z', note: 'Login terakhir' },
    ],
  },
  {
    tabName: 'Info_Reuni',
    description:
      'Papan informasi resmi sekolah/yayasan dan agenda reuni/jejaring (13 kolom A–M). Usulan dari Koordinator Alumni otomatis berstatus Menunggu Persetujuan hingga disetujui Super Admin.',
    columns: [
      { col: 'A', name: 'info_id', type: 'String (PK)', example: 'INF-001', note: 'ID agenda' },
      { col: 'B', name: 'judul', type: 'String', example: 'Reuni Akbar Tarakanita', note: 'Judul pengumuman' },
      { col: 'C', name: 'kategori', type: 'String', example: 'Reuni Akbar', note: 'Default / kategori kustom agenda' },
      { col: 'D', name: 'target_angkatan', type: 'String', example: 'Semua Angkatan', note: 'Semua / Angkatan N' },
      { col: 'E', name: 'tanggal_acara', type: 'Date', example: '2026-08-22', note: 'Tanggal pelaksanaan' },
      { col: 'F', name: 'waktu_lokasi', type: 'String', example: '16.00 WIB · Aula Sekolah', note: 'Jam & lokasi' },
      { col: 'G', name: 'ringkasan', type: 'Text', example: 'Mengundang seluruh alumni...', note: 'Deskripsi agenda' },
      { col: 'H', name: 'kontak_panitia', type: 'String', example: '081290011223 (Kak Tama)', note: 'Narahubung' },
      { col: 'I', name: 'dibuat_oleh', type: 'String', example: 'Humas Yayasan Tarakanita', note: 'Nama pembuat' },
      { col: 'J', name: 'created_at', type: 'ISO Date', example: '2026-11-28T09:00:00Z', note: 'Tanggal posting' },
      { col: 'K', name: 'gambar', type: 'URL / Base64', example: 'https://...', note: 'Opsional gambar agenda' },
      { col: 'L', name: 'unit_sekolah', type: 'String', example: 'SMA Tarakanita Citra Raya', note: 'Opsional unit penyelenggara' },
      { col: 'M', name: 'status_persetujuan', type: 'Enum', example: 'Disetujui', note: 'Disetujui / Menunggu Persetujuan / Ditolak' },
    ],
  },
  {
    tabName: 'Kategori_Agenda',
    description:
      'Daftar kategori agenda resmi (Standar) dan kategori tambahan (Kustom) beserta status persetujuannya (6 kolom A–F) agar tersinkronisasi ke seluruh perangkat.',
    columns: [
      { col: 'A', name: 'category_id', type: 'String (PK)', example: 'KAT-001', note: 'ID kategori otomatis' },
      { col: 'B', name: 'nama_kategori', type: 'String', example: 'Turnamen Alumni', note: 'Nama kategori agenda' },
      { col: 'C', name: 'jenis', type: 'Enum', example: 'Kustom', note: 'Standar / Kustom' },
      { col: 'D', name: 'dibuat_oleh', type: 'String', example: 'Administrator', note: 'Nama pembuat' },
      { col: 'E', name: 'created_at', type: 'ISO Date', example: '2026-12-08T10:00:00Z', note: 'Waktu pembuatan' },
      { col: 'F', name: 'status_persetujuan', type: 'Enum', example: 'Disetujui', note: 'Disetujui / Menunggu Persetujuan / Ditolak' },
    ],
  },
  {
    tabName: 'Pengaturan',
    description:
      'Menyimpan seluruh konfigurasi aplikasi hingga detail terkecil (30 kunci): identitas & branding (app_name, app_tagline, app_creator terkunci Antonius Seno Pratomo, S.Kom., app_logo_url, app_banner_url kustom hasil auto-fit <= 49.500 karakter), daftar kategori/unit sekolah Tarakanita tambahan (custom_school_units), status minimize masing-masing grafik persebaran alumni (charts_minimized), preferensi ekspor kolom PDF A4 (pdf_export_columns), notifikasi email, auto-kirim 10 menit, tema tampilan (theme_mode), tampilan direktori (default_direktori_view), status minimize panel Code.gs, Struktur 5 Tab & Panel Alat Data Alumni (sheets_blueprint_minimized, code_gs_minimized, alumni_tools_minimized, minimized_sheet_tabs), mode tampilan grup/daftar, mode tata letak Tabel/Grid Kartu pada seluruh tabel (alumni_view_mode, alumni_layout_mode, alumni_sort_key, alumni_sort_dir, users_view_mode, users_layout_mode, users_sort_key, users_sort_dir, blueprint_layout_mode), tautan Web App & Spreadsheet, versi script, serta audit sinkronisasi (last_sync_at & last_sync_by).',
    columns: [
      { col: 'A', name: 'setting_key', type: 'String (PK)', example: 'app_name', note: '30 kunci: app_name, app_tagline, app_creator, app_logo_url, app_banner_url, pdf_export_columns, email_notif_enabled, auto_sync_10m, theme_mode, default_direktori_view, sheets_blueprint_minimized, code_gs_minimized, alumni_tools_minimized, minimized_sheet_tabs, alumni_view_mode, alumni_layout_mode, alumni_sort_key, alumni_sort_dir, users_view_mode, users_layout_mode, users_sort_key, users_sort_dir, blueprint_layout_mode, custom_school_units, charts_minimized, spreadsheet_url, gas_web_app_url, code_gs_version, last_sync_at, last_sync_by' },
      { col: 'B', name: 'setting_value', type: 'String', example: 'ALSTAR', note: 'Nilai pengaturan aktif (gambar auto-fit terkompresi <= 49.500 karakter)' },
      { col: 'C', name: 'keterangan', type: 'String', example: 'Nama resmi aplikasi', note: 'Deskripsi pengaturan' },
      { col: 'D', name: 'updated_at', type: 'ISO Date', example: '2026-12-12T10:00:00Z', note: 'Waktu pembaruan' },
    ],
  },
];

export function extractSpreadsheetIdClient(rawInput: string): string {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) return '';
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) return match[1];
  if (!trimmed.includes('/') && !trimmed.includes('.') && trimmed.length >= 20) {
    return trimmed;
  }
  return '';
}

function escapeSingleQuotedJs(str: string): string {
  return (str || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, '');
}

export function buildCodeGsSource(customSpreadsheetLink?: string): string {
  const embeddedLink = escapeSingleQuotedJs((customSpreadsheetLink || 'https://s.id/db-alstar').trim());

  return `/**
 * ALSTAR (Alumni Sekolah Tarakanita) — Google Apps Script Backend API (Web App)
 * Jaringan Sekolah Yayasan Tarakanita
 *
 * Versi Script : 2.34.0 (2026-12-12)
 * Catatan      : File ini SUDAH LENGKAP dan siap ditempel ke Apps Script.
 *                Menyimpan SELURUH data & pengaturan aplikasi hingga detail terkecil ke 5 tab Spreadsheet:
 *                Data_Alumni, Users, Info_Reuni (13 kolom + status_persetujuan), Kategori_Agenda (6 kolom + status_persetujuan),
 *                dan Pengaturan (30 kunci lengkap termasuk custom_school_units untuk kategori sekolah tambahan, charts_minimized untuk status minimize grafik,
 *                logo resmi Yayasan Tarakanita & banner kustom hasil auto-fit <= 49.500 karakter, pengembang resmi terkunci Antonius Seno Pratomo, S.Kom.,
 *                mode tampilan grup/daftar, mode tata letak Tabel/Grid Kartu pada semua tabel, pengurutan, serta status minimize panel & tab),
 *                fitur Tukar Pengguna (Login) khusus Super Admin, impor Excel langsung ke database (adminImportAlumni),
 *                Reset Data Database selektif (adminResetDatabase: hapus alumni, agenda & koordinator sambil mempertahankan Pengaturan & akun Super Admin),
 *                cek status koneksi online/offline (?action=ping), proteksi akun sesi aktif (anti-hapus & anti-unverifikasi),
 *                cakupan ketat unit Koordinator Alumni, serta endpoint statistik persebaran Angkatan, Unit Sekolah & Bidang Pekerjaan (?action=getStats).
 *                Mendukung penayangan web di root maupun subpath /alstar/ (http://tarakanita.ddns.net/alstar/) dan lokal port 9630 (http://localhost:9630/alstar/).
 *
 * CARA MENGHUBUNGKAN DATABASE SPREADSHEET & DEPLOY WEB APP:
 * - Langkah 1: Buka Google Spreadsheet database Anda > klik Extensions > Apps Script, tempel seluruh script ini.
 * - Langkah 2: Pilih fungsi "setupInitialDatabase" di toolbar atas lalu klik "Run" SEKALI untuk membuat
 *   5 tab (Data_Alumni, Users, Info_Reuni, Kategori_Agenda, Pengaturan), mengunci link DB, dan memberi izin akses Google Sheets.
 *   Jika tab Users masih kosong, aplikasi akan otomatis mengarahkan untuk membuat akun Super Admin pertama saat login.
 * - Langkah 3: Klik Deploy > New deployment > pilih type "Web App".
 *   Setel: Execute as = "Me", Who has access = "Anyone" (Siapa saja), lalu salin URL Web App (/exec).
 *   (Catatan: Jika deploy menggunakan akun Google Workspace sekolah/institusi terkena HTTP 401,
 *   gunakan akun @gmail.com pribadi untuk membuat/deploy script agar akses publik Anyone tidak diblokir.)
 * - Opsional (Standalone): Isi konstanta SPREADSHEET_LINK di bawah hanya jika script tidak dibuat dari dalam Sheets.
 */

const CODE_GS_VERSION = '2.34.0';
const CODE_GS_RELEASE_DATE = '2026-12-12';
const DEFAULT_PDF_COLUMNS_GS = 'no,unit_sekolah,nama_lengkap,angkatan,no_whatsapp,email,kota_domisili,status_studi,status_aktivitas,status_verifikasi';
const DEFAULT_APP_NAME_GS = 'ALSTAR';
const DEFAULT_APP_TAGLINE_GS = 'Alumni Sekolah Tarakanita · Sistem Pendataan, Tracer Study & Jejaring Alumni Sekolah Yayasan Tarakanita';
const DEFAULT_APP_CREATOR_GS = 'Antonius Seno Pratomo, S.Kom.';

// Kosongkan jika script dibuka dari menu Extensions > Apps Script di dalam Google Sheets Anda.
// Isi hanya jika Anda membuat project Apps Script secara terpisah (standalone):
const SPREADSHEET_LINK = '${embeddedLink}';

const SHEET_NAMES = {
  ALUMNI: 'Data_Alumni',
  USERS: 'Users',
  INFO: 'Info_Reuni',
  CATEGORIES: 'Kategori_Agenda',
  SETTINGS: 'Pengaturan',
};

const ALUMNI_HEADERS = [
  'id_alumni', 'unit_sekolah', 'nama_lengkap', 'nama_panggilan', 'jenis_kelamin',
  'tempat_lahir', 'tanggal_lahir', 'angkatan', 'tahun_lulus',
  'jurusan_sma', 'no_whatsapp', 'email', 'alamat_lengkap',
  'kota_domisili', 'negara_domisili', 'privasi_kontak',
  'linkedin_url', 'instagram_handle', 'foto_url',
  'status_studi', 'nama_kampus', 'fakultas_prodi', 'jalur_masuk',
  'status_aktivitas', 'bidang_industri', 'jabatan_posisi',
  'nama_perusahaan', 'waktu_tunggu_kerja', 'kesan_pesan',
  'bersedia_mentor', 'status_verifikasi', 'updated_at'
];

const USER_HEADERS = [
  'user_id', 'nama_lengkap', 'email', 'password', 'password_hash',
  'role', 'unit_sekolah', 'angkatan_pic', 'status_akun', 'last_login'
];

const INFO_HEADERS = [
  'info_id', 'judul', 'kategori', 'target_angkatan',
  'tanggal_acara', 'waktu_lokasi', 'ringkasan',
  'kontak_panitia', 'dibuat_oleh', 'created_at',
  'gambar', 'unit_sekolah', 'status_persetujuan'
];

const CATEGORY_HEADERS = [
  'category_id', 'nama_kategori', 'jenis', 'dibuat_oleh', 'created_at', 'status_persetujuan'
];

const SETTING_HEADERS = [
  'setting_key', 'setting_value', 'keterangan', 'updated_at'
];

const DEFAULT_AGENDA_CATEGORIES_GS = [
  'Reuni Akbar',
  'Reuni Angkatan',
  'Bakti Sosial',
  'Jejaring Bisnis & Karir',
  'Info Sekolah'
];

function parseBoolSetting_(val, defaultBool) {
  if (val === undefined || val === null || val === '') return defaultBool;
  if (typeof val === 'boolean') return val;
  const lower = String(val).toLowerCase().trim();
  if (lower === 'false' || lower === '0' || lower === 'no' || lower === 'nonaktif') return false;
  if (lower === 'true' || lower === '1' || lower === 'yes' || lower === 'aktif') return true;
  return defaultBool;
}

function normalizeUserRole_(role) {
  const clean = String(role || '').replace(/\\s+/g, ' ').trim().toLowerCase();
  if (clean === 'super admin') return 'Super Admin';
  return 'Koordinator Alumni';
}

function normalizeUnitName_(unit) {
  return String(unit || '').replace(/\\s+/g, ' ').trim().toLowerCase();
}

function normalizeApprovalStatus_(val) {
  const raw = String(val || '').trim();
  if (raw === 'Menunggu Persetujuan' || raw === 'Ditolak' || raw === 'Disetujui') return raw;
  return 'Disetujui';
}

function isGlobalUnitScope_(unit) {
  const clean = normalizeUnitName_(unit);
  return !clean || clean === 'all' || clean === 'semua sekolah tarakanita';
}

function formatUserRoleLabel_(role, unitSekolah) {
  const canonical = normalizeUserRole_(role);
  if (canonical === 'Super Admin') return 'Super Admin';
  const cleanUnit = String(unitSekolah || '').replace(/\\s+/g, ' ').trim();
  if (!cleanUnit || isGlobalUnitScope_(cleanUnit)) {
    return 'Koordinator Alumni';
  }
  return 'Koordinator Alumni ' + cleanUnit;
}

function isAlumniInScope_(alumni, session) {
  if (!session || normalizeUserRole_(session.role) === 'Super Admin') return true;
  const picUnit = String(session.unit_sekolah || '').trim();
  if (!isGlobalUnitScope_(picUnit)) {
    return normalizeUnitName_(alumni && alumni.unit_sekolah) === normalizeUnitName_(picUnit);
  }
  return true;
}

function isInfoInScope_(info, session, includePublicApproved) {
  if (!session || normalizeUserRole_(session.role) === 'Super Admin') return true;
  const picUnit = String(session.unit_sekolah || '').trim();
  const picAngkatan = String(session.angkatan_pic || '').trim();
  const infoUnit = String((info && info.unit_sekolah) || '').trim();
  const infoTarget = String((info && info.target_angkatan) || '').trim();
  const isApproved = normalizeApprovalStatus_(info && info.status_persetujuan) === 'Disetujui';

  const hasUnitScope = !isGlobalUnitScope_(picUnit);
  const unitMatch = !hasUnitScope || normalizeUnitName_(infoUnit) === normalizeUnitName_(picUnit);
  const angkatanMatch = hasUnitScope || !picAngkatan || picAngkatan.toUpperCase() === 'ALL' || infoTarget === 'Angkatan ' + picAngkatan;
  if (unitMatch && angkatanMatch) return true;

  if (
    includePublicApproved &&
    isApproved &&
    (!infoTarget || infoTarget === 'Semua Angkatan') &&
    (isGlobalUnitScope_(infoUnit) || unitMatch)
  ) {
    return true;
  }
  return false;
}

function buildAccountDirectory_(usersList) {
  const seen = {};
  const list = [];
  for (let i = 0; i < usersList.length; i++) {
    const u = usersList[i];
    const em = String((u && u.email) || '').toLowerCase().trim();
    if (!em || seen[em]) continue;
    seen[em] = true;
    list.push({
      email: em,
      role: normalizeUserRole_(u.role),
      status_akun: u.status_akun || 'Aktif',
      unit_sekolah: u.unit_sekolah || 'ALL',
      angkatan_pic: 'ALL'
    });
  }
  return list;
}

function getExistingUsers_(usersSheet) {
  if (!usersSheet) return [];
  return sheetToObjects_(usersSheet).filter(function (u) {
    return String(u.email || '').trim() !== '';
  });
}

function isDefaultCategoryName_(name) {
  const lower = String(name || '').trim().toLowerCase();
  for (let i = 0; i < DEFAULT_AGENDA_CATEGORIES_GS.length; i++) {
    if (DEFAULT_AGENDA_CATEGORIES_GS[i].toLowerCase() === lower) return true;
  }
  return false;
}

function ensureCategoriesSeeded_(ss, infoRows, extraNames, authorName, syncOptions) {
  const catSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.CATEGORIES, CATEGORY_HEADERS);
  const headers = getSheetHeaders_(catSheet, CATEGORY_HEADERS);
  let rows = sheetToObjects_(catSheet);
  const nowIso = new Date().toISOString();

  // Jika Super Admin melakukan Push penuh (syncExact = true), sinkronkan daftar & status kategori kustom
  if (syncOptions && syncOptions.syncExact && Array.isArray(syncOptions.customList)) {
    const allowedCustom = {};
    for (let c = 0; c < syncOptions.customList.length; c++) {
      const ck = String(syncOptions.customList[c] || '').trim().toLowerCase();
      if (ck) allowedCustom[ck] = true;
    }
    if (Array.isArray(syncOptions.categoryItems)) {
      for (let ci = 0; ci < syncOptions.categoryItems.length; ci++) {
        const nm = String((syncOptions.categoryItems[ci] && syncOptions.categoryItems[ci].nama_kategori) || '').trim().toLowerCase();
        if (nm) allowedCustom[nm] = true;
      }
    }
    if (Array.isArray(infoRows)) {
      for (let r = 0; r < infoRows.length; r++) {
        const ik = String((infoRows[r] && infoRows[r].kategori) || '').trim().toLowerCase();
        if (ik) allowedCustom[ik] = true;
      }
    }
    for (let delIdx = rows.length - 1; delIdx >= 0; delIdx--) {
      const nm = String(rows[delIdx].nama_kategori || '').trim();
      if (nm && !isDefaultCategoryName_(nm) && !allowedCustom[nm.toLowerCase()]) {
        catSheet.deleteRow(delIdx + 2);
      }
    }
    rows = sheetToObjects_(catSheet);
  }

  const existingByLower = {};
  for (let i = 0; i < rows.length; i++) {
    const nm = String(rows[i].nama_kategori || '').trim();
    if (nm) existingByLower[nm.toLowerCase()] = i;
  }

  let mutatedExisting = false;
  if (syncOptions && Array.isArray(syncOptions.categoryItems)) {
    for (let m = 0; m < syncOptions.categoryItems.length; m++) {
      const incomingItem = syncOptions.categoryItems[m];
      const cleanName = String((incomingItem && incomingItem.nama_kategori) || '').trim();
      if (!cleanName) continue;
      const eIdx = existingByLower[cleanName.toLowerCase()];
      if (eIdx !== undefined && !isDefaultCategoryName_(cleanName)) {
        rows[eIdx].status_persetujuan = normalizeApprovalStatus_(incomingItem.status_persetujuan);
        if (incomingItem.dibuat_oleh) rows[eIdx].dibuat_oleh = String(incomingItem.dibuat_oleh);
        mutatedExisting = true;
      }
    }
  }
  if (mutatedExisting && rows.length > 0) {
    const updated2D = rows.map(function (r) {
      const rec = Object.assign({}, r, {
        status_persetujuan: isDefaultCategoryName_(r.nama_kategori)
          ? 'Disetujui'
          : normalizeApprovalStatus_(r.status_persetujuan)
      });
      return headers.map(function (h) { return rec[h] !== undefined ? rec[h] : ''; });
    });
    catSheet.getRange(2, 1, updated2D.length, headers.length).setValues(updated2D);
  }

  let nextIdx = rows.length + 1;
  let addedCount = 0;
  const rowsToAppend = [];

  function queueIfMissing(catName, jenis, creator, statusPersetujuan, createdAt) {
    const clean = String(catName || '').trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (existingByLower[key] !== undefined) return;
    const finalStatus = isDefaultCategoryName_(clean) ? 'Disetujui' : normalizeApprovalStatus_(statusPersetujuan);
    const rec = {
      category_id: 'KAT-' + String(nextIdx++).padStart(3, '0'),
      nama_kategori: clean,
      jenis: jenis,
      dibuat_oleh: creator,
      created_at: createdAt || nowIso,
      status_persetujuan: finalStatus
    };
    rowsToAppend.push(headers.map(function (h) { return rec[h] !== undefined ? rec[h] : ''; }));
    existingByLower[key] = rows.length + addedCount;
    rows.push(rec);
    addedCount++;
  }

  for (let d = 0; d < DEFAULT_AGENDA_CATEGORIES_GS.length; d++) {
    queueIfMissing(DEFAULT_AGENDA_CATEGORIES_GS[d], 'Standar', 'Sistem ALSTAR', 'Disetujui', nowIso);
  }

  if (syncOptions && Array.isArray(syncOptions.categoryItems)) {
    for (let x = 0; x < syncOptions.categoryItems.length; x++) {
      const ci = syncOptions.categoryItems[x];
      if (!ci || !ci.nama_kategori) continue;
      queueIfMissing(
        ci.nama_kategori,
        isDefaultCategoryName_(ci.nama_kategori) ? 'Standar' : 'Kustom',
        String(ci.dibuat_oleh || authorName || 'Admin'),
        ci.status_persetujuan || 'Disetujui',
        ci.created_at || nowIso
      );
    }
  }

  if (Array.isArray(infoRows)) {
    for (let r = 0; r < infoRows.length; r++) {
      const kat = String((infoRows[r] && infoRows[r].kategori) || '').trim();
      if (kat) {
        queueIfMissing(
          kat,
          isDefaultCategoryName_(kat) ? 'Standar' : 'Kustom',
          String(infoRows[r].dibuat_oleh || 'Admin'),
          normalizeApprovalStatus_(infoRows[r].status_persetujuan),
          nowIso
        );
      }
    }
  }

  const defaultExtraStatus = (syncOptions && syncOptions.defaultStatus)
    ? normalizeApprovalStatus_(syncOptions.defaultStatus)
    : 'Disetujui';
  if (Array.isArray(extraNames)) {
    for (let x = 0; x < extraNames.length; x++) {
      const kat = String(extraNames[x] || '').trim();
      if (kat) {
        queueIfMissing(kat, isDefaultCategoryName_(kat) ? 'Standar' : 'Kustom', authorName || 'Admin', defaultExtraStatus, nowIso);
      }
    }
  }

  if (rowsToAppend.length > 0) {
    const startRow = Math.max(catSheet.getLastRow(), 1) + 1;
    catSheet.getRange(startRow, 1, rowsToAppend.length, headers.length).setValues(rowsToAppend);
  }

  const allCategories = [];
  const customCategories = [];
  const allCategoryItems = [];
  const seen = {};
  for (let k = 0; k < rows.length; k++) {
    const nm = String(rows[k].nama_kategori || '').trim();
    if (!nm) continue;
    const lower = nm.toLowerCase();
    if (seen[lower]) continue;
    seen[lower] = true;
    const st = isDefaultCategoryName_(nm) ? 'Disetujui' : normalizeApprovalStatus_(rows[k].status_persetujuan);
    allCategoryItems.push({
      category_id: String(rows[k].category_id || ('KAT-' + String(k + 1).padStart(3, '0'))),
      nama_kategori: nm,
      jenis: isDefaultCategoryName_(nm) ? 'Standar' : 'Kustom',
      dibuat_oleh: String(rows[k].dibuat_oleh || ''),
      created_at: String(rows[k].created_at || ''),
      status_persetujuan: st
    });
    if (st === 'Disetujui') {
      allCategories.push(nm);
      if (!isDefaultCategoryName_(nm)) {
        customCategories.push(nm);
      }
    }
  }

  return {
    allCategories: allCategories,
    customCategories: customCategories,
    allCategoryItems: allCategoryItems,
    addedCount: addedCount
  };
}

function upsertSettingsBatch_(ss, entries) {
  if (!Array.isArray(entries) || entries.length === 0) return;
  const sheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.SETTINGS, SETTING_HEADERS);
  const headers = getSheetHeaders_(sheet, SETTING_HEADERS);
  const rows = sheetToObjects_(sheet);
  const nowIso = new Date().toISOString();

  const indexByKey = {};
  for (let i = 0; i < rows.length; i++) {
    const k = String(rows[i].setting_key || '').trim();
    if (k) indexByKey[k] = i;
  }

  const matrix = rows.map(function (r) { return Object.assign({}, r); });
  for (let e = 0; e < entries.length; e++) {
    const item = entries[e];
    if (!item || !item.key) continue;
    const key = String(item.key).trim();
    const valStr = String(item.value !== undefined && item.value !== null ? item.value : '');
    if (valStr.length > 49500) {
      throw new Error('Ukuran nilai pengaturan "' + key + '" melebihi batas sel Google Sheets (49.500 karakter). Gunakan gambar lebih kecil atau link URL eksternal.');
    }
    const existingIdx = indexByKey[key];
    const rec = {
      setting_key: key,
      setting_value: valStr,
      keterangan: item.keterangan || (existingIdx !== undefined ? (matrix[existingIdx].keterangan || '') : ''),
      updated_at: nowIso
    };
    if (existingIdx !== undefined) {
      matrix[existingIdx] = Object.assign({}, matrix[existingIdx], rec);
    } else {
      indexByKey[key] = matrix.length;
      matrix.push(rec);
    }
  }

  if (matrix.length > 0) {
    const out = matrix.map(function (r) {
      return headers.map(function (h) { return r[h] !== undefined ? r[h] : ''; });
    });
    sheet.getRange(2, 1, out.length, headers.length).setValues(out);
  }
}

function upsertSetting_(ss, key, value, keterangan) {
  upsertSettingsBatch_(ss, [{ key: key, value: value, keterangan: keterangan }]);
}

function ensureSettingsSeeded_(ss, props) {
  const sheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.SETTINGS, SETTING_HEADERS);
  const rows = sheetToObjects_(sheet);
  const map = {};
  for (let i = 0; i < rows.length; i++) {
    const k = String(rows[i].setting_key || '').trim();
    if (k) map[k] = rows[i].setting_value !== undefined ? rows[i].setting_value : '';
  }

  const toUpsert = [];
  if (map['email_notif_enabled'] === undefined || map['email_notif_enabled'] === '') {
    const initEmail = props.getProperty('DISABLE_EMAIL_NOTIF') === 'true' ? 'false' : 'true';
    toUpsert.push({ key: 'email_notif_enabled', value: initEmail, keterangan: 'Kirim notifikasi email otomatis saat alumni baru mendaftar' });
    map['email_notif_enabled'] = initEmail;
  }
  if (map['auto_sync_10m'] === undefined || map['auto_sync_10m'] === '') {
    const initAuto = props.getProperty('AUTO_SYNC_10M') === 'false' ? 'false' : 'true';
    toUpsert.push({ key: 'auto_sync_10m', value: initAuto, keterangan: 'Sinkronisasi otomatis kirim data ke database setiap 10 menit' });
    map['auto_sync_10m'] = initAuto;
  }
  if (map['theme_mode'] === undefined || map['theme_mode'] === '') {
    const initTheme = props.getProperty('THEME_MODE') === 'dark' ? 'dark' : 'light';
    toUpsert.push({ key: 'theme_mode', value: initTheme, keterangan: 'Tema tampilan default aplikasi (light / dark)' });
    map['theme_mode'] = initTheme;
  }
  if (map['default_direktori_view'] === undefined || map['default_direktori_view'] === '') {
    const initView = props.getProperty('DIREKTORI_VIEW') === 'list' ? 'list' : 'grouped';
    toUpsert.push({ key: 'default_direktori_view', value: initView, keterangan: 'Mode tampilan Direktori Publik (grouped / list)' });
    map['default_direktori_view'] = initView;
  }
  if (map['spreadsheet_url'] === undefined || String(map['spreadsheet_url']) !== ss.getUrl()) {
    toUpsert.push({ key: 'spreadsheet_url', value: ss.getUrl(), keterangan: 'Tautan Google Spreadsheet database aktif' });
    map['spreadsheet_url'] = ss.getUrl();
  }
  const curAppName = String(map['app_name'] || '').trim();
  if (!curAppName || curAppName.toUpperCase() === 'JEJAK TARKI') {
    toUpsert.push({ key: 'app_name', value: DEFAULT_APP_NAME_GS, keterangan: 'Nama resmi aplikasi (ALSTAR — Alumni Sekolah Tarakanita)' });
    map['app_name'] = DEFAULT_APP_NAME_GS;
  }
  const curTagline = String(map['app_tagline'] || '').trim();
  if (!curTagline || curTagline === 'Sistem Pendataan, Tracer Study & Jejaring Alumni Sekolah Yayasan Tarakanita') {
    toUpsert.push({ key: 'app_tagline', value: DEFAULT_APP_TAGLINE_GS, keterangan: 'Tagline / subjudul resmi aplikasi' });
    map['app_tagline'] = DEFAULT_APP_TAGLINE_GS;
  }
  if (String(map['app_creator'] || '').trim() !== DEFAULT_APP_CREATOR_GS) {
    toUpsert.push({ key: 'app_creator', value: DEFAULT_APP_CREATOR_GS, keterangan: 'Nama pembuat / pengembang resmi aplikasi (terkunci sistem)' });
    map['app_creator'] = DEFAULT_APP_CREATOR_GS;
  }
  if (map['app_logo_url'] === undefined) {
    toUpsert.push({ key: 'app_logo_url', value: '', keterangan: 'URL atau Base64 custom logo aplikasi (kosong = logo default)' });
    map['app_logo_url'] = '';
  }
  if (map['app_banner_url'] === undefined) {
    toUpsert.push({ key: 'app_banner_url', value: '', keterangan: 'URL atau preset banner dashboard / beranda (kosong = banner default)' });
    map['app_banner_url'] = '';
  }
  if (map['pdf_export_columns'] === undefined || map['pdf_export_columns'] === '') {
    toUpsert.push({ key: 'pdf_export_columns', value: DEFAULT_PDF_COLUMNS_GS, keterangan: 'Daftar kolom bawaan ekspor Laporan PDF A4' });
    map['pdf_export_columns'] = DEFAULT_PDF_COLUMNS_GS;
  }
  if (map['sheets_blueprint_minimized'] === undefined) {
    toUpsert.push({ key: 'sheets_blueprint_minimized', value: 'false', keterangan: 'Status minimize bagian Struktur 5 Tab Google Sheets di tab Database' });
    map['sheets_blueprint_minimized'] = 'false';
  }
  if (map['code_gs_minimized'] === undefined) {
    toUpsert.push({ key: 'code_gs_minimized', value: 'false', keterangan: 'Status minimize panel Google Apps Script (Code.gs) Lengkap di tab Database' });
    map['code_gs_minimized'] = 'false';
  }
  if (map['alumni_tools_minimized'] === undefined) {
    toUpsert.push({ key: 'alumni_tools_minimized', value: 'true', keterangan: 'Status minimize panel Ekspor, Upload Massal & Koordinator di tab Data Alumni' });
    map['alumni_tools_minimized'] = 'true';
  }
  if (map['minimized_sheet_tabs'] === undefined) {
    toUpsert.push({ key: 'minimized_sheet_tabs', value: '', keterangan: 'Daftar nama tab pada Struktur 5 Tab Google Sheets yang diminimize' });
    map['minimized_sheet_tabs'] = '';
  }
  if (map['alumni_view_mode'] === undefined || map['alumni_view_mode'] === '') {
    toUpsert.push({ key: 'alumni_view_mode', value: 'grouped', keterangan: 'Mode tampilan tabel Data Alumni per Unit Sekolah (grouped / table)' });
    map['alumni_view_mode'] = 'grouped';
  }
  if (map['alumni_layout_mode'] === undefined || map['alumni_layout_mode'] === '') {
    toUpsert.push({ key: 'alumni_layout_mode', value: 'table', keterangan: 'Mode tata letak Data Alumni (table / card)' });
    map['alumni_layout_mode'] = 'table';
  }
  if (map['alumni_sort_key'] === undefined || map['alumni_sort_key'] === '') {
    toUpsert.push({ key: 'alumni_sort_key', value: 'unit_sekolah', keterangan: 'Kolom pengurutan default tabel Data Alumni' });
    map['alumni_sort_key'] = 'unit_sekolah';
  }
  if (map['alumni_sort_dir'] === undefined || map['alumni_sort_dir'] === '') {
    toUpsert.push({ key: 'alumni_sort_dir', value: 'asc', keterangan: 'Arah pengurutan default tabel Data Alumni (asc / desc)' });
    map['alumni_sort_dir'] = 'asc';
  }
  if (map['users_view_mode'] === undefined || map['users_view_mode'] === '') {
    toUpsert.push({ key: 'users_view_mode', value: 'grouped', keterangan: 'Mode tampilan tabel Akun Pengguna per Unit Sekolah (grouped / table)' });
    map['users_view_mode'] = 'grouped';
  }
  if (map['users_layout_mode'] === undefined || map['users_layout_mode'] === '') {
    toUpsert.push({ key: 'users_layout_mode', value: 'table', keterangan: 'Mode tata letak Akun Pengguna (table / card)' });
    map['users_layout_mode'] = 'table';
  }
  if (map['users_sort_key'] === undefined || map['users_sort_key'] === '') {
    toUpsert.push({ key: 'users_sort_key', value: 'role', keterangan: 'Kolom pengurutan default tabel Akun Pengguna' });
    map['users_sort_key'] = 'role';
  }
  if (map['users_sort_dir'] === undefined || map['users_sort_dir'] === '') {
    toUpsert.push({ key: 'users_sort_dir', value: 'asc', keterangan: 'Arah pengurutan default tabel Akun Pengguna (asc / desc)' });
    map['users_sort_dir'] = 'asc';
  }
  if (map['blueprint_layout_mode'] === undefined || map['blueprint_layout_mode'] === '') {
    toUpsert.push({ key: 'blueprint_layout_mode', value: 'table', keterangan: 'Mode tata letak tabel Struktur 5 Tab Google Sheets (table / card)' });
    map['blueprint_layout_mode'] = 'table';
  }
  if (map['custom_school_units'] === undefined || map['custom_school_units'] === '') {
    toUpsert.push({ key: 'custom_school_units', value: '[]', keterangan: 'Daftar kategori/unit sekolah Tarakanita tambahan (JSON array)' });
    map['custom_school_units'] = '[]';
  }
  if (map['charts_minimized'] === undefined || map['charts_minimized'] === '') {
    toUpsert.push({ key: 'charts_minimized', value: '{}', keterangan: 'Status minimize masing-masing grafik persebaran alumni (JSON object)' });
    map['charts_minimized'] = '{}';
  }
  if (map['gas_web_app_url'] === undefined) {
    const initGasUrl = props.getProperty('GAS_WEB_APP_URL') || '';
    toUpsert.push({ key: 'gas_web_app_url', value: initGasUrl, keterangan: 'URL Web App Google Apps Script (/exec) aktif' });
    map['gas_web_app_url'] = initGasUrl;
  }
  if (map['last_sync_at'] === undefined) {
    toUpsert.push({ key: 'last_sync_at', value: '', keterangan: 'Waktu kirim data terakhir ke database' });
    map['last_sync_at'] = '';
  }
  if (map['last_sync_by'] === undefined) {
    toUpsert.push({ key: 'last_sync_by', value: '', keterangan: 'Pengurus yang terakhir melakukan sinkronisasi' });
    map['last_sync_by'] = '';
  }
  if (String(map['code_gs_version'] || '') !== CODE_GS_VERSION) {
    toUpsert.push({ key: 'code_gs_version', value: CODE_GS_VERSION, keterangan: 'Versi backend Google Apps Script ALSTAR' });
  }

  if (toUpsert.length > 0) {
    upsertSettingsBatch_(ss, toUpsert);
  }

  const themeStr = String(map['theme_mode'] || 'light').toLowerCase().trim();
  const viewStr = String(map['default_direktori_view'] || 'grouped').toLowerCase().trim();
  const alumniViewStr = String(map['alumni_view_mode'] || 'grouped').toLowerCase().trim();
  const alumniLayoutStr = String(map['alumni_layout_mode'] || 'table').toLowerCase().trim();
  const sortDirStr = String(map['alumni_sort_dir'] || 'asc').toLowerCase().trim();
  const usersViewStr = String(map['users_view_mode'] || 'grouped').toLowerCase().trim();
  const usersLayoutStr = String(map['users_layout_mode'] || 'table').toLowerCase().trim();
  const userSortDirStr = String(map['users_sort_dir'] || 'asc').toLowerCase().trim();
  const blueprintLayoutStr = String(map['blueprint_layout_mode'] || 'table').toLowerCase().trim();
  return {
    emailNotifEnabled: parseBoolSetting_(map['email_notif_enabled'], true),
    autoSyncEnabled: parseBoolSetting_(map['auto_sync_10m'], true),
    themeMode: themeStr === 'dark' ? 'dark' : 'light',
    defaultDirektoriView: viewStr === 'list' ? 'list' : 'grouped',
    sheetsBlueprintMinimized: parseBoolSetting_(map['sheets_blueprint_minimized'], false),
    codeGsMinimized: parseBoolSetting_(map['code_gs_minimized'], false),
    alumniToolsMinimized: parseBoolSetting_(map['alumni_tools_minimized'], true),
    minimizedSheetTabs: String(map['minimized_sheet_tabs'] || ''),
    alumniViewMode: alumniViewStr === 'table' ? 'table' : 'grouped',
    alumniLayoutMode: alumniLayoutStr === 'card' ? 'card' : 'table',
    alumniSortKey: String(map['alumni_sort_key'] || 'unit_sekolah'),
    alumniSortDir: sortDirStr === 'desc' ? 'desc' : 'asc',
    usersViewMode: usersViewStr === 'table' ? 'table' : 'grouped',
    usersLayoutMode: usersLayoutStr === 'card' ? 'card' : 'table',
    usersSortKey: String(map['users_sort_key'] || 'role'),
    usersSortDir: userSortDirStr === 'desc' ? 'desc' : 'asc',
    blueprintLayoutMode: blueprintLayoutStr === 'card' ? 'card' : 'table',
    customSchoolUnits: String(map['custom_school_units'] || '[]'),
    chartsMinimized: String(map['charts_minimized'] || '{}'),
    lastSyncAt: map['last_sync_at'] ? String(map['last_sync_at']) : '',
    lastSyncBy: map['last_sync_by'] ? String(map['last_sync_by']) : '',
    gasUrl: map['gas_web_app_url'] ? String(map['gas_web_app_url']) : '',
    appName: String(map['app_name'] || DEFAULT_APP_NAME_GS),
    appTagline: String(map['app_tagline'] || DEFAULT_APP_TAGLINE_GS),
    appCreator: DEFAULT_APP_CREATOR_GS,
    logoUrl: String(map['app_logo_url'] || ''),
    bannerUrl: String(map['app_banner_url'] || ''),
    pdfExportColumns: String(map['pdf_export_columns'] || DEFAULT_PDF_COLUMNS_GS)
  };
}

/**
 * Jalankan fungsi ini SEKALI dari editor Apps Script untuk membuat 5 tab
 * (Data_Alumni, Users, Info_Reuni, Kategori_Agenda, Pengaturan)
 * dan mengunci tautan Spreadsheet ke Script Properties.
 */
function setupInitialDatabase() {
  const ss = getSpreadsheet_();
  const props = PropertiesService.getScriptProperties();
  props.setProperty('SPREADSHEET_ID', ss.getId());
  props.setProperty('SPREADSHEET_URL', ss.getUrl());

  ensureSheetWithHeaders_(ss, SHEET_NAMES.ALUMNI, ALUMNI_HEADERS);
  ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
  const infoSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.INFO, INFO_HEADERS);
  const infoRows = sheetToObjects_(infoSheet);
  ensureCategoriesSeeded_(ss, infoRows, [], 'Sistem ALSTAR');
  ensureSettingsSeeded_(ss, props);
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'getPublicData';

    if (action === 'ping') {
      let ssName = '';
      let ssId = '';
      let ssUrl = '';
      try {
        const ss = getSpreadsheet_();
        ssName = ss.getName();
        ssId = ss.getId();
        ssUrl = ss.getUrl();
      } catch (ignore) {}
      return jsonResponse_({
        ok: true,
        status: 'online',
        version: CODE_GS_VERSION,
        releaseDate: CODE_GS_RELEASE_DATE,
        spreadsheetId: ssId,
        spreadsheetUrl: ssUrl || SPREADSHEET_LINK || '',
        spreadsheetName: ssName,
        timestamp: new Date().toISOString()
      });
    }

    if (action === 'getVersion') {
      let ssName = '';
      let ssId = '';
      let ssUrl = '';
      let userCount = 0;
      let hasUsers = false;
      try {
        const ss = getSpreadsheet_();
        ssName = ss.getName();
        ssId = ss.getId();
        ssUrl = ss.getUrl();
        const usersSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
        userCount = getExistingUsers_(usersSheet).length;
        hasUsers = userCount > 0;
      } catch (ignore) {}
      return jsonResponse_({
        ok: true,
        version: CODE_GS_VERSION,
        releaseDate: CODE_GS_RELEASE_DATE,
        spreadsheetId: ssId,
        spreadsheetUrl: ssUrl || SPREADSHEET_LINK || '',
        spreadsheetName: ssName,
        hasUsers: hasUsers,
        userCount: userCount
      });
    }

    if (action === 'checkAuthSetup') {
      return jsonResponse_(handleCheckAuthSetup_());
    }

    if (action === 'getPublicData') {
      return jsonResponse_(handleGetPublicData_());
    }

    if (action === 'getStats') {
      return jsonResponse_(handleGetStats_());
    }

    if (action === 'lookupAlumni') {
      const identifier = (e.parameter.identifier || '').trim();
      return jsonResponse_(handleLookupAlumni_(identifier));
    }

    return jsonResponse_({ ok: false, error: 'Action GET tidak dikenali.' });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message });
  }
}

function doPost(e) {
  try {
    const rawContents = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const body = JSON.parse(rawContents);
    const action = body.action || '';

    switch (action) {
      case 'submitAlumni':
        return jsonResponse_(handleSubmitAlumni_(body.payload || {}));

      case 'login':
        return jsonResponse_(handleLogin_(body.email, body.password));

      case 'setupFirstAdmin':
        return jsonResponse_(handleSetupFirstAdmin_(body.payload || {}));

      case 'getAdminDashboard':
        return jsonResponse_(handleGetAdminDashboard_(body.token));

      case 'adminUpdateAlumni':
        return jsonResponse_(handleAdminUpdateAlumni_(body.token, body.payload || {}));

      case 'adminSaveInfoReuni':
        return jsonResponse_(handleAdminSaveInfoReuni_(body.token, body.payload || {}));

      case 'adminDeleteInfoReuni':
        return jsonResponse_(handleAdminDeleteInfoReuni_(body.token, body.info_id));

      case 'superAdminSaveUser':
        return jsonResponse_(handleSuperAdminSaveUser_(body.token, body.payload || {}));

      case 'superAdminResetPassword':
        return jsonResponse_(handleSuperAdminResetPassword_(body.token, body.user_id, body.new_password));

      case 'adminDeleteAlumni':
        return jsonResponse_(handleAdminDeleteAlumni_(body.token, body.id_alumni));

      case 'adminBatchDeleteAlumni':
        return jsonResponse_(handleAdminBatchDeleteAlumni_(body.token, body.id_alumnis || []));

      case 'adminBatchUpdateAlumni':
        return jsonResponse_(handleAdminBatchUpdateAlumni_(body.token, body.id_alumnis || [], body.payload || {}));

      case 'adminSyncPush':
        return jsonResponse_(handleAdminSyncPush_(
          body.token,
          body.alumni || [],
          body.infoReuni || [],
          body.agendaCategories || [],
          body.settings || null,
          body.users || [],
          body.customAgendaCategories || null,
          Boolean(body.syncCategoriesExact),
          body.agendaCategoryItems || null
        ));

      case 'adminSyncPull':
        return jsonResponse_(handleGetAdminDashboard_(body.token));

      case 'adminApproveInfoReuni':
        return jsonResponse_(handleAdminApproveInfoReuni_(body.token, body.info_id, body.status_persetujuan));

      case 'adminSaveAgendaCategory':
        return jsonResponse_(handleAdminSaveAgendaCategory_(body.token, body.nama_kategori));

      case 'adminApproveAgendaCategory':
        return jsonResponse_(handleAdminApproveAgendaCategory_(body.token, body.nama_kategori, body.status_persetujuan));

      case 'adminDeleteAgendaCategory':
        return jsonResponse_(handleAdminDeleteAgendaCategory_(body.token, body.nama_kategori));

      case 'adminSetEmailNotif':
        return jsonResponse_(handleAdminSetEmailNotif_(body.token, body.enabled));

      case 'adminSetAutoSync':
        return jsonResponse_(handleAdminSetAutoSync_(body.token, body.enabled));

      case 'adminSetSettings':
        return jsonResponse_(handleAdminSetSettings_(body.token, body.settings || {}));

      case 'superAdminDeleteUser':
        return jsonResponse_(handleSuperAdminDeleteUser_(body.token, body.user_id));

      case 'superAdminBatchUpdateUsers':
        return jsonResponse_(handleSuperAdminBatchUpdateUsers_(body.token, body.user_ids || [], body.payload || {}));

      case 'superAdminBatchDeleteUsers':
        return jsonResponse_(handleSuperAdminBatchDeleteUsers_(body.token, body.user_ids || []));

      case 'superAdminSwitchUser':
        return jsonResponse_(handleSuperAdminSwitchUser_(body.token, body.target_user_id));

      case 'adminGenerateAlumniUsers':
        return jsonResponse_(handleAdminGenerateAlumniUsers_(body.token, body.alumni || []));

      case 'adminImportAlumni':
        return jsonResponse_(handleAdminImportAlumni_(body.token, body.alumni || []));

      case 'adminResetDatabase':
        return jsonResponse_(handleAdminResetDatabase_(body.token));

      case 'setSpreadsheetLink':
        return jsonResponse_(handleSetSpreadsheetLink_(body.token, body.spreadsheet_url));

      default:
        return jsonResponse_({ ok: false, error: 'Action POST tidak dikenali.' });
    }
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message });
  }
}

/* =========================================================================
 * PUBLIC ENDPOINTS
 * ========================================================================= */

function handleCheckAuthSetup_() {
  const ss = getSpreadsheet_();
  const usersSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
  const existingUsers = getExistingUsers_(usersSheet);
  return {
    ok: true,
    version: CODE_GS_VERSION,
    hasUsers: existingUsers.length > 0,
    userCount: existingUsers.length,
    spreadsheetName: ss.getName(),
    spreadsheetUrl: ss.getUrl()
  };
}

function handleGetPublicData_() {
  const ss = getSpreadsheet_();
  const props = PropertiesService.getScriptProperties();
  const alumniSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.ALUMNI, ALUMNI_HEADERS);
  const usersSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
  const infoSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.INFO, INFO_HEADERS);

  const existingUsers = getExistingUsers_(usersSheet);
  const alumniRows = sheetToObjects_(alumniSheet);
  const infoRows = sheetToObjects_(infoSheet);
  const catState = ensureCategoriesSeeded_(ss, infoRows, [], 'Sistem ALSTAR');
  const settingsState = ensureSettingsSeeded_(ss, props);

  const publicAlumni = alumniRows.map(function (row) {
    return {
      id_alumni: row.id_alumni,
      unit_sekolah: row.unit_sekolah || 'SMA Tarakanita Citra Raya',
      nama_lengkap: row.nama_lengkap,
      nama_panggilan: row.nama_panggilan,
      jenis_kelamin: row.jenis_kelamin,
      angkatan: Number(row.angkatan),
      tahun_lulus: Number(row.tahun_lulus),
      jurusan_sma: row.jurusan_sma,
      no_whatsapp: '', // disembunyikan dari direktori publik demi privasi
      email: '', // disembunyikan dari direktori publik demi privasi
      kota_domisili: row.kota_domisili,
      negara_domisili: row.negara_domisili,
      privasi_kontak: row.privasi_kontak,
      linkedin_url: row.linkedin_url,
      instagram_handle: row.instagram_handle,
      foto_url: row.foto_url,
      status_studi: row.status_studi,
      nama_kampus: row.nama_kampus,
      fakultas_prodi: row.fakultas_prodi,
      jalur_masuk: row.jalur_masuk,
      status_aktivitas: row.status_aktivitas,
      bidang_industri: row.bidang_industri,
      jabatan_posisi: row.jabatan_posisi,
      nama_perusahaan: row.nama_perusahaan,
      waktu_tunggu_kerja: row.waktu_tunggu_kerja,
      kesan_pesan: row.kesan_pesan,
      bersedia_mentor: row.bersedia_mentor,
      status_verifikasi: row.status_verifikasi,
      updated_at: row.updated_at
    };
  });

  const approvedInfo = infoRows
    .filter(function (item) {
      return normalizeApprovalStatus_(item.status_persetujuan) === 'Disetujui';
    })
    .map(function (item) {
      return Object.assign({}, item, { status_persetujuan: 'Disetujui' });
    });

  return {
    ok: true,
    version: CODE_GS_VERSION,
    releaseDate: CODE_GS_RELEASE_DATE,
    spreadsheetName: ss.getName(),
    spreadsheetUrl: ss.getUrl(),
    hasUsers: existingUsers.length > 0,
    userCount: existingUsers.length,
    emailNotifEnabled: settingsState.emailNotifEnabled,
    autoSyncEnabled: settingsState.autoSyncEnabled,
    themeMode: settingsState.themeMode,
    defaultDirektoriView: settingsState.defaultDirektoriView,
    sheetsBlueprintMinimized: settingsState.sheetsBlueprintMinimized,
    codeGsMinimized: settingsState.codeGsMinimized,
    alumniToolsMinimized: settingsState.alumniToolsMinimized,
    minimizedSheetTabs: settingsState.minimizedSheetTabs,
    alumniViewMode: settingsState.alumniViewMode,
    alumniLayoutMode: settingsState.alumniLayoutMode,
    alumniSortKey: settingsState.alumniSortKey,
    alumniSortDir: settingsState.alumniSortDir,
    usersViewMode: settingsState.usersViewMode,
    usersLayoutMode: settingsState.usersLayoutMode,
    usersSortKey: settingsState.usersSortKey,
    usersSortDir: settingsState.usersSortDir,
    blueprintLayoutMode: settingsState.blueprintLayoutMode,
    customSchoolUnits: settingsState.customSchoolUnits,
    chartsMinimized: settingsState.chartsMinimized,
    lastSyncAt: settingsState.lastSyncAt,
    lastSyncBy: settingsState.lastSyncBy,
    gasUrl: settingsState.gasUrl,
    appName: settingsState.appName,
    appTagline: settingsState.appTagline,
    appCreator: settingsState.appCreator,
    logoUrl: settingsState.logoUrl,
    bannerUrl: settingsState.bannerUrl,
    pdfExportColumns: settingsState.pdfExportColumns,
    agendaCategories: catState.allCategories,
    customAgendaCategories: catState.customCategories,
    statistics: buildAlumniStatistics_(alumniRows),
    alumni: publicAlumni,
    infoReuni: approvedInfo.reverse()
  };
}

function buildAlumniStatistics_(alumniRows) {
  const angkatanMap = {};
  const unitMap = {};
  const bidangMap = {};
  const aktivitasMap = {};

  for (let i = 0; i < alumniRows.length; i++) {
    const r = alumniRows[i] || {};
    const akt = Number(r.angkatan) || 0;
    const unit = String(r.unit_sekolah || 'SMA Tarakanita Citra Raya').trim();
    const act = String(r.status_aktivitas || 'Bekerja').trim() || 'Bekerja';
    const rawBidang = String(r.bidang_industri || '').replace(/\\s+/g, ' ').trim();
    const bidang = rawBidang || ((act === 'Bekerja' || act === 'Wirausaha') ? 'Belum Mengisi Bidang' : 'Studi Lanjut / Belum Bekerja');
    const isVerified = r.status_verifikasi === 'Terverifikasi';

    if (akt > 0) {
      const k = String(akt);
      if (!angkatanMap[k]) angkatanMap[k] = { angkatan: akt, total: 0, terverifikasi: 0, menunggu: 0 };
      angkatanMap[k].total++;
      if (isVerified) angkatanMap[k].terverifikasi++;
      else angkatanMap[k].menunggu++;
    }

    if (!unitMap[unit]) unitMap[unit] = { unit_sekolah: unit, total: 0, terverifikasi: 0, menunggu: 0 };
    unitMap[unit].total++;
    if (isVerified) unitMap[unit].terverifikasi++;
    else unitMap[unit].menunggu++;

    if (!bidangMap[bidang]) bidangMap[bidang] = { bidang_industri: bidang, total: 0, bekerja: 0, wirausaha: 0, lainnya: 0 };
    bidangMap[bidang].total++;
    if (act === 'Bekerja') bidangMap[bidang].bekerja++;
    else if (act === 'Wirausaha') bidangMap[bidang].wirausaha++;
    else bidangMap[bidang].lainnya++;

    aktivitasMap[act] = (aktivitasMap[act] || 0) + 1;
  }

  return {
    totalAlumni: alumniRows.length,
    byAngkatan: Object.keys(angkatanMap)
      .map(function (k) { return angkatanMap[k]; })
      .sort(function (a, b) { return a.angkatan - b.angkatan; }),
    byUnitSekolah: Object.keys(unitMap)
      .map(function (k) { return unitMap[k]; })
      .sort(function (a, b) { return b.total - a.total; }),
    byBidangPekerjaan: Object.keys(bidangMap)
      .map(function (k) { return bidangMap[k]; })
      .sort(function (a, b) { return b.total - a.total; }),
    byStatusAktivitas: aktivitasMap
  };
}

function handleGetStats_() {
  const ss = getSpreadsheet_();
  const alumniSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.ALUMNI, ALUMNI_HEADERS);
  const alumniRows = sheetToObjects_(alumniSheet);
  return {
    ok: true,
    version: CODE_GS_VERSION,
    releaseDate: CODE_GS_RELEASE_DATE,
    statistics: buildAlumniStatistics_(alumniRows)
  };
}

function handleLookupAlumni_(identifier) {
  if (!identifier) {
    return { ok: false, error: 'Masukkan Email atau Nomor WhatsApp terdaftar.' };
  }
  const normalizedPhone = normalizePhone_(identifier);
  const normalizedEmail = identifier.toLowerCase().trim();

  const ss = getSpreadsheet_();
  const alumniRows = sheetToObjects_(ss.getSheetByName(SHEET_NAMES.ALUMNI));

  const found = alumniRows.find(function (row) {
    const rowEmail = String(row.email || '').toLowerCase().trim();
    const rowPhone = normalizePhone_(String(row.no_whatsapp || ''));
    return (normalizedEmail && rowEmail === normalizedEmail) ||
           (normalizedPhone && rowPhone === normalizedPhone);
  });

  if (!found) {
    return { ok: false, error: 'Data alumni tidak ditemukan. Silakan isi sebagai pendaftaran baru.' };
  }

  return { ok: true, alumni: found };
}

function handleSubmitAlumni_(payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    if (!payload.nama_lengkap || !payload.angkatan || !payload.no_whatsapp || !payload.email) {
      return { ok: false, error: 'Nama Lengkap, Angkatan, Nomor WhatsApp, dan Email wajib diisi.' };
    }

    const ss = getSpreadsheet_();
    const sheet = ss.getSheetByName(SHEET_NAMES.ALUMNI);
    const rows = sheetToObjects_(sheet);

    const normEmail = String(payload.email).toLowerCase().trim();
    const normWa = normalizePhone_(String(payload.no_whatsapp));
    const storedPhone = preservePhoneInput_(String(payload.no_whatsapp));
    const nowIso = new Date().toISOString();

    let matchIndex = -1;
    for (let i = 0; i < rows.length; i++) {
      const rEmail = String(rows[i].email || '').toLowerCase().trim();
      const rWa = normalizePhone_(String(rows[i].no_whatsapp || ''));
      if (rEmail === normEmail || (normWa && rWa === normWa)) {
        matchIndex = i;
        break;
      }
    }

    const isUpdate = matchIndex !== -1;
    const idAlumni = isUpdate
      ? rows[matchIndex].id_alumni
      : 'TRK-' + (payload.tahun_lulus || '0000') + '-' + String(rows.length + 1).padStart(3, '0');

    const record = {
      id_alumni: idAlumni,
      unit_sekolah: payload.unit_sekolah || 'SMA Tarakanita Citra Raya',
      nama_lengkap: payload.nama_lengkap,
      nama_panggilan: payload.nama_panggilan || '',
      jenis_kelamin: payload.jenis_kelamin || '',
      tempat_lahir: payload.tempat_lahir || '',
      tanggal_lahir: payload.tanggal_lahir || '',
      angkatan: Number(payload.angkatan),
      tahun_lulus: Number(payload.tahun_lulus),
      jurusan_sma: payload.jurusan_sma || '',
      no_whatsapp: storedPhone,
      email: normEmail,
      alamat_lengkap: payload.alamat_lengkap || '',
      kota_domisili: payload.kota_domisili || '',
      negara_domisili: payload.negara_domisili || 'Indonesia',
      privasi_kontak: payload.privasi_kontak || 'Hanya Admin Sekolah',
      linkedin_url: payload.linkedin_url || '',
      instagram_handle: payload.instagram_handle || '',
      foto_url: payload.foto_url || '',
      status_studi: payload.status_studi || 'Tidak Kuliah',
      nama_kampus: payload.nama_kampus || '',
      fakultas_prodi: payload.fakultas_prodi || '',
      jalur_masuk: payload.jalur_masuk || '-',
      status_aktivitas: payload.status_aktivitas || '',
      bidang_industri: payload.bidang_industri || '',
      jabatan_posisi: payload.jabatan_posisi || '',
      nama_perusahaan: payload.nama_perusahaan || '',
      waktu_tunggu_kerja: payload.waktu_tunggu_kerja || '-',
      kesan_pesan: payload.kesan_pesan || '',
      bersedia_mentor: payload.bersedia_mentor || 'Belum Saat Ini',
      status_verifikasi: isUpdate ? rows[matchIndex].status_verifikasi : 'Menunggu Verifikasi',
      updated_at: nowIso
    };

    const rowArray = ALUMNI_HEADERS.map(function (h) { return record[h] !== undefined ? record[h] : ''; });
    const phoneColIndex = ALUMNI_HEADERS.indexOf('no_whatsapp') + 1;

    if (isUpdate) {
      const targetRow = matchIndex + 2;
      sheet.getRange(targetRow, phoneColIndex).setNumberFormat('@');
      sheet.getRange(targetRow, 1, 1, ALUMNI_HEADERS.length).setValues([rowArray]);
    } else {
      const targetRow = sheet.getLastRow() + 1;
      sheet.getRange(targetRow, phoneColIndex).setNumberFormat('@');
      sheet.getRange(targetRow, 1, 1, ALUMNI_HEADERS.length).setValues([rowArray]);
    }

    sendFonnteNotification_(record, isUpdate);
    sendEmailNotification_(record, isUpdate, payload.send_email === false);

    return {
      ok: true,
      version: CODE_GS_VERSION,
      mode: isUpdate ? 'updated' : 'created',
      id_alumni: idAlumni,
      message: isUpdate
        ? 'Data alumni berhasil diperbarui. Status data Anda tetap tersimpan dan dapat ditinjau oleh Admin.'
        : 'Pendaftaran alumni & Tracer Study berhasil disimpan dengan status "Menunggu Verifikasi". Admin Sekolah / Koordinator Alumni sekolah asal akan mengonfirmasi data Anda sebelum diterbitkan di Direktori Resmi.'
    };
  } finally {
    lock.releaseLock();
  }
}

/* =========================================================================
 * AUTHENTICATION, RBAC & ADMIN SPREADSHEET SYNC ENDPOINTS
 * ========================================================================= */

function handleSetSpreadsheetLink_(token, spreadsheetUrl) {
  const session = verifyToken_(token);
  if (normalizeUserRole_(session.role) !== 'Super Admin') {
    return { ok: false, error: 'Hanya Super Admin yang berwenang mengubah koneksi Database Spreadsheet.' };
  }
  const raw = String(spreadsheetUrl || '').trim();
  if (!raw) {
    return { ok: false, error: 'Link atau ID Google Spreadsheet tidak boleh kosong.' };
  }

  const resolvedId = resolveSpreadsheetId_(raw);
  if (!resolvedId) {
    return { ok: false, error: 'Gagal mengekstrak ID Spreadsheet dari link tersebut. Pastikan link Google Sheets atau shortlink (s.id) mengarah ke Google Sheets yang valid.' };
  }

  const props = PropertiesService.getScriptProperties();
  props.setProperty('SPREADSHEET_ID', resolvedId);
  props.setProperty('SPREADSHEET_URL', raw);

  const ss = SpreadsheetApp.openById(resolvedId);
  ensureSheetWithHeaders_(ss, SHEET_NAMES.ALUMNI, ALUMNI_HEADERS);
  const usersSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
  const infoSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.INFO, INFO_HEADERS);
  const infoRows = sheetToObjects_(infoSheet);
  ensureCategoriesSeeded_(ss, infoRows, [], session.nama_lengkap);
  ensureSettingsSeeded_(ss, props);
  const existingUsers = getExistingUsers_(usersSheet);

  return {
    ok: true,
    version: CODE_GS_VERSION,
    spreadsheetId: resolvedId,
    spreadsheetName: ss.getName(),
    spreadsheetUrl: ss.getUrl(),
    hasUsers: existingUsers.length > 0,
    userCount: existingUsers.length,
    message: 'Database "' + ss.getName() + '" (ID: ' + resolvedId + ') berhasil ditautkan ke Google Apps Script dan seluruh 5 tab siap digunakan!'
  };
}

function handleSetupFirstAdmin_(payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const ss = getSpreadsheet_();
    const usersSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
    const headers = getSheetHeaders_(usersSheet, USER_HEADERS);
    const existingUsers = getExistingUsers_(usersSheet);

    if (existingUsers.length > 0) {
      return {
        ok: false,
        error: 'Database sudah memiliki akun pengurus. Silakan login menggunakan akun yang terdaftar.'
      };
    }

    const namaLengkap = String(payload.nama_lengkap || '').trim();
    const normEmail = String(payload.email || '').toLowerCase().trim();
    const password = String(payload.password || '');

    if (!namaLengkap) {
      return { ok: false, error: 'Nama lengkap Admin wajib diisi.' };
    }
    if (!normEmail || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(normEmail)) {
      return { ok: false, error: 'Format email Admin tidak valid.' };
    }
    if (!password || password.length < 6) {
      return { ok: false, error: 'Kata sandi minimal 6 karakter.' };
    }

    const nowIso = new Date().toISOString();
    const newObj = {
      user_id: 'USR-001',
      nama_lengkap: namaLengkap,
      email: normEmail,
      password: '',
      password_hash: hashPassword_(password),
      role: 'Super Admin',
      unit_sekolah: 'ALL',
      angkatan_pic: 'ALL',
      status_akun: 'Aktif',
      last_login: nowIso
    };

    usersSheet.appendRow(headers.map(function (h) {
      return newObj[h] !== undefined ? newObj[h] : '';
    }));

    const token = issueToken_({
      user_id: newObj.user_id,
      email: newObj.email,
      nama_lengkap: newObj.nama_lengkap,
      role: newObj.role,
      unit_sekolah: 'ALL',
      angkatan_pic: 'ALL'
    });

    return {
      ok: true,
      version: CODE_GS_VERSION,
      token: token,
      user: {
        user_id: newObj.user_id,
        nama_lengkap: newObj.nama_lengkap,
        email: newObj.email,
        role: newObj.role,
        unit_sekolah: 'ALL',
        angkatan_pic: 'ALL'
      }
    };
  } finally {
    lock.releaseLock();
  }
}

function handleLogin_(email, password) {
  if (!email || !password) {
    return { ok: false, error: 'Email dan password wajib diisi.' };
  }

  const ss = getSpreadsheet_();
  const usersSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
  const users = sheetToObjects_(usersSheet);
  const headers = getSheetHeaders_(usersSheet, USER_HEADERS);

  if (getExistingUsers_(usersSheet).length === 0) {
    return { ok: false, error: 'Belum ada akun pengurus di tab Users. Silakan buat akun Admin pertama terlebih dahulu.' };
  }

  const normEmail = String(email).toLowerCase().trim();
  const passHash = hashPassword_(password);

  const userIndex = users.findIndex(function (u) {
    const sameEmail = String(u.email || '').toLowerCase().trim() === normEmail;
    const isActive = u.status_akun === 'Aktif';
    const hashMatch = u.password_hash && u.password_hash === passHash;
    const plainMatch = String(u.password || '') !== '' && String(u.password) === String(password);
    return sameEmail && isActive && (hashMatch || plainMatch);
  });

  if (userIndex === -1) {
    return { ok: false, error: 'Email atau password salah, atau akun tidak aktif.' };
  }

  const user = users[userIndex];
  const nowIso = new Date().toISOString();
  const lastLoginCol = headers.indexOf('last_login') + 1;
  if (lastLoginCol > 0) {
    usersSheet.getRange(userIndex + 2, lastLoginCol).setValue(nowIso);
  }
  const passHashCol = headers.indexOf('password_hash') + 1;
  if (passHashCol > 0 && (!user.password_hash || user.password_hash !== passHash)) {
    usersSheet.getRange(userIndex + 2, passHashCol).setValue(passHash);
  }

  const normalizedRole = normalizeUserRole_(user.role);
  const unitSekolah = normalizedRole === 'Super Admin' ? 'ALL' : (user.unit_sekolah || 'ALL');
  const token = issueToken_({
    user_id: user.user_id,
    email: user.email,
    nama_lengkap: user.nama_lengkap,
    role: normalizedRole,
    unit_sekolah: unitSekolah,
    angkatan_pic: 'ALL'
  });

  return {
    ok: true,
    version: CODE_GS_VERSION,
    token: token,
    user: {
      user_id: user.user_id,
      nama_lengkap: user.nama_lengkap,
      email: user.email,
      role: normalizedRole,
      unit_sekolah: unitSekolah,
      angkatan_pic: 'ALL'
    }
  };
}

function handleGetAdminDashboard_(token) {
  const session = verifyToken_(token);
  const ss = getSpreadsheet_();
  const props = PropertiesService.getScriptProperties();

  const alumniSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.ALUMNI, ALUMNI_HEADERS);
  const usersSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
  const infoSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.INFO, INFO_HEADERS);

  const allAlumni = sheetToObjects_(alumniSheet);
  const allInfo = sheetToObjects_(infoSheet).map(function (i) {
    return Object.assign({}, i, { status_persetujuan: normalizeApprovalStatus_(i.status_persetujuan) });
  });
  const catState = ensureCategoriesSeeded_(ss, allInfo, [], session.nama_lengkap);
  const settingsState = ensureSettingsSeeded_(ss, props);

  const isSuperAdmin = normalizeUserRole_(session.role) === 'Super Admin';
  const filteredAlumni = isSuperAdmin
    ? allAlumni
    : allAlumni.filter(function (a) { return isAlumniInScope_(a, session); });

  const filteredInfo = isSuperAdmin
    ? allInfo
    : allInfo.filter(function (i) { return isInfoInScope_(i, session, true); });

  const rawUsers = sheetToObjects_(usersSheet);
  const accountDirectory = buildAccountDirectory_(rawUsers);

  let usersList = [];
  if (isSuperAdmin) {
    usersList = rawUsers.map(function (u) {
      const uRole = normalizeUserRole_(u.role);
      return {
        user_id: u.user_id,
        nama_lengkap: u.nama_lengkap,
        email: u.email,
        password: u.password !== undefined ? String(u.password) : '',
        role: uRole,
        unit_sekolah: uRole === 'Super Admin' ? 'ALL' : (u.unit_sekolah || 'ALL'),
        angkatan_pic: 'ALL',
        status_akun: u.status_akun,
        last_login: u.last_login
      };
    });
  }

  const visibleCategoryItems = isSuperAdmin
    ? catState.allCategoryItems
    : catState.allCategoryItems.filter(function (c) {
        return c.status_persetujuan === 'Disetujui' || String(c.dibuat_oleh || '') === String(session.nama_lengkap || '');
      });

  return {
    ok: true,
    version: CODE_GS_VERSION,
    spreadsheetName: ss.getName(),
    spreadsheetUrl: ss.getUrl(),
    emailNotifEnabled: settingsState.emailNotifEnabled,
    autoSyncEnabled: settingsState.autoSyncEnabled,
    themeMode: settingsState.themeMode,
    defaultDirektoriView: settingsState.defaultDirektoriView,
    sheetsBlueprintMinimized: settingsState.sheetsBlueprintMinimized,
    codeGsMinimized: settingsState.codeGsMinimized,
    alumniToolsMinimized: settingsState.alumniToolsMinimized,
    minimizedSheetTabs: settingsState.minimizedSheetTabs,
    alumniViewMode: settingsState.alumniViewMode,
    alumniLayoutMode: settingsState.alumniLayoutMode,
    alumniSortKey: settingsState.alumniSortKey,
    alumniSortDir: settingsState.alumniSortDir,
    usersViewMode: settingsState.usersViewMode,
    usersLayoutMode: settingsState.usersLayoutMode,
    usersSortKey: settingsState.usersSortKey,
    usersSortDir: settingsState.usersSortDir,
    blueprintLayoutMode: settingsState.blueprintLayoutMode,
    customSchoolUnits: settingsState.customSchoolUnits,
    chartsMinimized: settingsState.chartsMinimized,
    lastSyncAt: settingsState.lastSyncAt,
    lastSyncBy: settingsState.lastSyncBy,
    gasUrl: settingsState.gasUrl,
    appName: settingsState.appName,
    appTagline: settingsState.appTagline,
    appCreator: settingsState.appCreator,
    logoUrl: settingsState.logoUrl,
    bannerUrl: settingsState.bannerUrl,
    pdfExportColumns: settingsState.pdfExportColumns,
    agendaCategories: catState.allCategories,
    customAgendaCategories: catState.customCategories,
    agendaCategoryItems: visibleCategoryItems,
    alumni: filteredAlumni,
    infoReuni: filteredInfo.reverse(),
    users: usersList,
    accountDirectory: accountDirectory
  };
}

function handleAdminUpdateAlumni_(token, payload) {
  const session = verifyToken_(token);
  const ss = getSpreadsheet_();
  const sheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.ALUMNI, ALUMNI_HEADERS);
  const headers = getSheetHeaders_(sheet, ALUMNI_HEADERS);
  const rows = sheetToObjects_(sheet);

  const idx = rows.findIndex(function (r) { return r.id_alumni === payload.id_alumni; });
  if (idx === -1) {
    return { ok: false, error: 'Data alumni tidak ditemukan.' };
  }

  const existing = rows[idx];
  if (!isAlumniInScope_(existing, session)) {
    const scopeLabel = !isGlobalUnitScope_(session.unit_sekolah)
      ? ('sekolah asal ' + session.unit_sekolah)
      : 'sekolah asal Anda';
    return { ok: false, error: 'Akses ditolak: Anda hanya berwenang mengelola data alumni ' + scopeLabel };
  }

  const picUnit = String(session.unit_sekolah || '').trim();
  const hasUnitScope = !isGlobalUnitScope_(picUnit);
  const safePayload = Object.assign({}, payload);
  if (normalizeUserRole_(session.role) !== 'Super Admin' && hasUnitScope) {
    safePayload.unit_sekolah = existing.unit_sekolah;
  }

  const isActiveSessionRecord =
    Boolean(existing.email && session.email) &&
    String(existing.email).toLowerCase().trim() === String(session.email).toLowerCase().trim();
  if (
    isActiveSessionRecord &&
    existing.status_verifikasi === 'Terverifikasi' &&
    safePayload.status_verifikasi === 'Menunggu Verifikasi'
  ) {
    return { ok: false, error: 'Data alumni tertaut dengan akun aktif Anda saat ini sehingga dilindungi dari penghapusan dan unverifikasi.' };
  }

  const updated = Object.assign({}, existing, safePayload, {
    no_whatsapp: preservePhoneInput_(payload.no_whatsapp !== undefined ? payload.no_whatsapp : existing.no_whatsapp),
    updated_at: new Date().toISOString()
  });

  const rowArray = headers.map(function (h) { return updated[h] !== undefined ? updated[h] : ''; });
  const phoneColIndex = headers.indexOf('no_whatsapp') + 1;
  if (phoneColIndex > 0) sheet.getRange(idx + 2, phoneColIndex).setNumberFormat('@');
  sheet.getRange(idx + 2, 1, 1, headers.length).setValues([rowArray]);

  if (existing.status_verifikasi !== 'Terverifikasi' && updated.status_verifikasi === 'Terverifikasi') {
    sendAdminConfirmationNotification_(updated, session.nama_lengkap);
  }

  return { ok: true, alumni: updated };
}

function handleAdminSaveInfoReuni_(token, payload) {
  const session = verifyToken_(token);
  const isSuperAdmin = normalizeUserRole_(session.role) === 'Super Admin';
  const ss = getSpreadsheet_();
  const sheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.INFO, INFO_HEADERS);
  const headers = getSheetHeaders_(sheet, INFO_HEADERS);
  const rows = sheetToObjects_(sheet);

  const picUnit = String(session.unit_sekolah || '').trim();
  const picAng = String(session.angkatan_pic || '').trim();
  const hasUnitScope = !isGlobalUnitScope_(picUnit);

  const isEdit = Boolean(payload.info_id);
  const infoId = isEdit ? payload.info_id : ('INF-' + String(rows.length + 1).padStart(3, '0'));
  const existingIdx = isEdit ? rows.findIndex(function (r) { return r.info_id === infoId; }) : -1;
  const existingRow = existingIdx !== -1 ? rows[existingIdx] : null;

  const targetAngkatan = isSuperAdmin
    ? (payload.target_angkatan || 'Semua Angkatan')
    : ((!hasUnitScope && picAng && picAng.toUpperCase() !== 'ALL') ? ('Angkatan ' + picAng) : (payload.target_angkatan || 'Semua Angkatan'));

  const resolvedUnit = isSuperAdmin
    ? (payload.unit_sekolah !== undefined ? (payload.unit_sekolah || '') : ((existingRow && existingRow.unit_sekolah) || ''))
    : (hasUnitScope ? picUnit : (payload.unit_sekolah !== undefined ? (payload.unit_sekolah || '') : ((existingRow && existingRow.unit_sekolah) || 'Semua Sekolah Tarakanita')));

  const nextApproval = isSuperAdmin
    ? normalizeApprovalStatus_(payload.status_persetujuan || (existingRow && existingRow.status_persetujuan) || 'Disetujui')
    : 'Menunggu Persetujuan';

  const record = {
    info_id: infoId,
    judul: payload.judul,
    kategori: payload.kategori || 'Reuni Angkatan',
    target_angkatan: targetAngkatan,
    tanggal_acara: payload.tanggal_acara || '',
    waktu_lokasi: payload.waktu_lokasi || '',
    ringkasan: payload.ringkasan || '',
    kontak_panitia: payload.kontak_panitia || '',
    dibuat_oleh: (existingRow && existingRow.dibuat_oleh) ? existingRow.dibuat_oleh : session.nama_lengkap,
    created_at: (existingRow && existingRow.created_at) ? existingRow.created_at : new Date().toISOString(),
    gambar: payload.gambar !== undefined ? (payload.gambar || '') : ((existingRow && existingRow.gambar) || ''),
    unit_sekolah: resolvedUnit,
    status_persetujuan: nextApproval
  };

  const rowArray = headers.map(function (h) { return record[h] !== undefined ? record[h] : ''; });

  if (isEdit && existingIdx !== -1) {
    if (!isSuperAdmin && !isInfoInScope_(existingRow, session, false)) {
      return { ok: false, error: 'Akses ditolak untuk mengubah pengumuman unit sekolah atau angkatan lain.' };
    }
    sheet.getRange(existingIdx + 2, 1, 1, headers.length).setValues([rowArray]);
  } else {
    sheet.appendRow(rowArray);
  }

  if (record.kategori) {
    ensureCategoriesSeeded_(ss, [], [record.kategori], session.nama_lengkap, {
      defaultStatus: isSuperAdmin ? 'Disetujui' : 'Menunggu Persetujuan'
    });
  }

  return { ok: true, info: record };
}

function handleAdminApproveInfoReuni_(token, infoId, nextStatus) {
  const session = verifyToken_(token);
  if (normalizeUserRole_(session.role) !== 'Super Admin') {
    return { ok: false, error: 'Hanya Super Admin yang berwenang menyetujui atau menolak pengumuman & agenda reuni.' };
  }
  const approval = normalizeApprovalStatus_(nextStatus);
  const ss = getSpreadsheet_();
  const sheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.INFO, INFO_HEADERS);
  const headers = getSheetHeaders_(sheet, INFO_HEADERS);
  const rows = sheetToObjects_(sheet);

  const idx = rows.findIndex(function (r) { return r.info_id === infoId; });
  if (idx === -1) return { ok: false, error: 'Pengumuman / agenda tidak ditemukan.' };

  const updated = Object.assign({}, rows[idx], { status_persetujuan: approval });
  const rowArray = headers.map(function (h) { return updated[h] !== undefined ? updated[h] : ''; });
  sheet.getRange(idx + 2, 1, 1, headers.length).setValues([rowArray]);

  if (approval === 'Disetujui' && updated.kategori && !isDefaultCategoryName_(updated.kategori)) {
    const catSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.CATEGORIES, CATEGORY_HEADERS);
    const cHeaders = getSheetHeaders_(catSheet, CATEGORY_HEADERS);
    const cRows = sheetToObjects_(catSheet);
    const lowerKat = String(updated.kategori).trim().toLowerCase();
    for (let c = 0; c < cRows.length; c++) {
      if (String(cRows[c].nama_kategori || '').trim().toLowerCase() === lowerKat && normalizeApprovalStatus_(cRows[c].status_persetujuan) === 'Menunggu Persetujuan') {
        const cUpdated = Object.assign({}, cRows[c], { status_persetujuan: 'Disetujui' });
        catSheet.getRange(c + 2, 1, 1, cHeaders.length).setValues([
          cHeaders.map(function (h) { return cUpdated[h] !== undefined ? cUpdated[h] : ''; })
        ]);
      }
    }
  }

  return {
    ok: true,
    version: CODE_GS_VERSION,
    info: updated,
    message: approval === 'Disetujui'
      ? 'Pengumuman & agenda "' + updated.judul + '" telah DISETUJUI dan tayang ke publik.'
      : 'Status pengumuman "' + updated.judul + '" diubah menjadi "' + approval + '".'
  };
}

function handleAdminDeleteInfoReuni_(token, infoId) {
  const session = verifyToken_(token);
  const ss = getSpreadsheet_();
  const sheet = ss.getSheetByName(SHEET_NAMES.INFO);
  const rows = sheetToObjects_(sheet);

  const idx = rows.findIndex(function (r) { return r.info_id === infoId; });
  if (idx === -1) return { ok: false, error: 'Pengumuman tidak ditemukan.' };

  if (normalizeUserRole_(session.role) !== 'Super Admin' && !isInfoInScope_(rows[idx], session, false)) {
    return { ok: false, error: 'Akses ditolak.' };
  }

  sheet.deleteRow(idx + 2);
  return { ok: true };
}

function nextUserId_(existingRows) {
  let maxNum = 0;
  for (let i = 0; i < existingRows.length; i++) {
    const uid = String((existingRows[i] && existingRows[i].user_id) || '');
    const m = uid.match(/^USR-(\\d+)$/i);
    if (m && m[1]) {
      const n = parseInt(m[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return 'USR-' + String(maxNum + 1).padStart(3, '0');
}

function handleSuperAdminSaveUser_(token, payload) {
  const session = verifyToken_(token);
  if (normalizeUserRole_(session.role) !== 'Super Admin') {
    return { ok: false, error: 'Hanya Super Admin yang dapat mengelola akun pengguna.' };
  }

  const ss = getSpreadsheet_();
  const sheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
  const headers = getSheetHeaders_(sheet, USER_HEADERS);
  const rows = sheetToObjects_(sheet);

  const isEdit = Boolean(payload.user_id);
  const userId = isEdit ? payload.user_id : nextUserId_(rows);

  if (isEdit) {
    const idx = rows.findIndex(function (u) { return u.user_id === userId; });
    if (idx === -1) return { ok: false, error: 'User tidak ditemukan.' };
    const existing = rows[idx];
    const nextRole = normalizeUserRole_(payload.role || existing.role);
    const nextPass = payload.password ? String(payload.password) : (existing.password || '');
    const updated = {
      user_id: userId,
      nama_lengkap: payload.nama_lengkap || existing.nama_lengkap,
      email: String(payload.email || existing.email).toLowerCase().trim(),
      password: nextPass,
      password_hash: payload.password ? hashPassword_(payload.password) : existing.password_hash,
      role: nextRole,
      unit_sekolah: nextRole === 'Super Admin' ? 'ALL' : String(payload.unit_sekolah || existing.unit_sekolah || 'ALL'),
      angkatan_pic: 'ALL',
      status_akun: payload.status_akun || existing.status_akun,
      last_login: existing.last_login
    };
    const rowArray = headers.map(function (h) { return updated[h] !== undefined ? updated[h] : ''; });
    sheet.getRange(idx + 2, 1, 1, headers.length).setValues([rowArray]);
    return { ok: true, user_id: userId };
  } else {
    const exists = rows.some(function (u) {
      return String(u.email).toLowerCase().trim() === String(payload.email).toLowerCase().trim();
    });
    if (exists) return { ok: false, error: 'Email sudah terdaftar sebagai pengurus.' };

    const nextRole = normalizeUserRole_(payload.role);
    const plainPass = String(payload.password || 'Tarki2026!');
    const newObj = {
      user_id: userId,
      nama_lengkap: payload.nama_lengkap,
      email: String(payload.email).toLowerCase().trim(),
      password: plainPass,
      password_hash: hashPassword_(plainPass),
      role: nextRole,
      unit_sekolah: nextRole === 'Super Admin' ? 'ALL' : String(payload.unit_sekolah || 'ALL'),
      angkatan_pic: 'ALL',
      status_akun: payload.status_akun || 'Aktif',
      last_login: ''
    };
    sheet.appendRow(headers.map(function (h) { return newObj[h] !== undefined ? newObj[h] : ''; }));
    return { ok: true, user_id: userId };
  }
}

function handleSuperAdminResetPassword_(token, targetUserId, newPassword) {
  const session = verifyToken_(token);
  if (normalizeUserRole_(session.role) !== 'Super Admin') {
    return { ok: false, error: 'Hanya Super Admin yang berwenang mereset password.' };
  }
  if (!newPassword || newPassword.length < 6) {
    return { ok: false, error: 'Password baru minimal 6 karakter.' };
  }

  const ss = getSpreadsheet_();
  const sheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
  const headers = getSheetHeaders_(sheet, USER_HEADERS);
  const rows = sheetToObjects_(sheet);
  const idx = rows.findIndex(function (u) { return u.user_id === targetUserId; });
  if (idx === -1) return { ok: false, error: 'Akun tidak ditemukan.' };

  const hashCol = headers.indexOf('password_hash') + 1;
  if (hashCol > 0) {
    sheet.getRange(idx + 2, hashCol).setValue(hashPassword_(newPassword));
  }
  const plainCol = headers.indexOf('password') + 1;
  if (plainCol > 0) {
    sheet.getRange(idx + 2, plainCol).setValue(String(newPassword));
  }
  return { ok: true, message: 'Password berhasil direset.' };
}

function handleAdminDeleteAlumni_(token, idAlumni) {
  const session = verifyToken_(token);
  const ss = getSpreadsheet_();
  const sheet = ss.getSheetByName(SHEET_NAMES.ALUMNI);
  const rows = sheetToObjects_(sheet);

  const idx = rows.findIndex(function (r) { return r.id_alumni === idAlumni; });
  if (idx === -1) return { ok: false, error: 'Data alumni tidak ditemukan.' };

  const existing = rows[idx];
  if (!isAlumniInScope_(existing, session)) {
    const scopeLabel = !isGlobalUnitScope_(session.unit_sekolah)
      ? ('sekolah asal ' + session.unit_sekolah)
      : 'sekolah asal Anda';
    return { ok: false, error: 'Akses ditolak: Anda hanya berwenang menghapus data alumni ' + scopeLabel };
  }
  if (
    existing.email &&
    session.email &&
    String(existing.email).toLowerCase().trim() === String(session.email).toLowerCase().trim()
  ) {
    return { ok: false, error: 'Data alumni tertaut dengan akun aktif Anda saat ini sehingga otomatis dilindungi dari penghapusan.' };
  }

  sheet.deleteRow(idx + 2);
  return { ok: true };
}

function handleAdminBatchDeleteAlumni_(token, idAlumnis) {
  const session = verifyToken_(token);
  if (!idAlumnis || !idAlumnis.length) return { ok: true, deletedCount: 0 };

  const ss = getSpreadsheet_();
  const sheet = ss.getSheetByName(SHEET_NAMES.ALUMNI);
  const rows = sheetToObjects_(sheet);
  const toDeleteMap = {};
  for (let k = 0; k < idAlumnis.length; k++) {
    toDeleteMap[idAlumnis[k]] = true;
  }

  let deletedCount = 0;
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i];
    if (toDeleteMap[r.id_alumni]) {
      if (!isAlumniInScope_(r, session)) {
        continue;
      }
      if (
        r.email &&
        session.email &&
        String(r.email).toLowerCase().trim() === String(session.email).toLowerCase().trim()
      ) {
        continue; // Lindungi akun aktif
      }
      sheet.deleteRow(i + 2);
      deletedCount++;
    }
  }
  return { ok: true, deletedCount: deletedCount };
}

function handleAdminBatchUpdateAlumni_(token, idAlumnis, patch) {
  const session = verifyToken_(token);
  if (!idAlumnis || !idAlumnis.length) return { ok: true, updatedCount: 0 };

  const ss = getSpreadsheet_();
  const sheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.ALUMNI, ALUMNI_HEADERS);
  const headers = getSheetHeaders_(sheet, ALUMNI_HEADERS);
  const rows = sheetToObjects_(sheet);
  const phoneColIndex = headers.indexOf('no_whatsapp') + 1;

  const targetMap = {};
  for (let k = 0; k < idAlumnis.length; k++) {
    targetMap[idAlumnis[k]] = true;
  }

  const picUnit = String(session.unit_sekolah || '').trim();
  const cleanPatch = {};
  const allowedKeys = [
    'unit_sekolah', 'jurusan_sma', 'kota_domisili', 'negara_domisili',
    'status_verifikasi', 'status_studi', 'status_aktivitas', 'bersedia_mentor'
  ];
  for (let a = 0; a < allowedKeys.length; a++) {
    const key = allowedKeys[a];
    if (normalizeUserRole_(session.role) !== 'Super Admin' && key === 'unit_sekolah' && !isGlobalUnitScope_(picUnit)) {
      continue;
    }
    if (patch[key] !== undefined && String(patch[key]).trim() !== '') {
      cleanPatch[key] = patch[key];
    }
  }

  let updatedCount = 0;
  const nowIso = new Date().toISOString();
  for (let i = 0; i < rows.length; i++) {
    const existing = rows[i];
    if (!targetMap[existing.id_alumni]) continue;
    if (!isAlumniInScope_(existing, session)) {
      continue;
    }

    const isActiveSessionRecord =
      Boolean(existing.email && session.email) &&
      String(existing.email).toLowerCase().trim() === String(session.email).toLowerCase().trim();
    const rowPatch = Object.assign({}, cleanPatch);
    if (
      isActiveSessionRecord &&
      existing.status_verifikasi === 'Terverifikasi' &&
      rowPatch.status_verifikasi === 'Menunggu Verifikasi'
    ) {
      delete rowPatch.status_verifikasi;
    }
    if (Object.keys(rowPatch).length === 0) {
      continue;
    }

    const updated = Object.assign({}, existing, rowPatch, {
      no_whatsapp: preservePhoneInput_(existing.no_whatsapp),
      updated_at: nowIso
    });
    const rowArray = headers.map(function (h) { return updated[h] !== undefined ? updated[h] : ''; });
    const sheetRow = i + 2;
    if (phoneColIndex > 0) sheet.getRange(sheetRow, phoneColIndex).setNumberFormat('@');
    sheet.getRange(sheetRow, 1, 1, headers.length).setValues([rowArray]);
    updatedCount++;
  }

  return { ok: true, updatedCount: updatedCount, version: CODE_GS_VERSION };
}

function handleAdminSyncPush_(token, incomingList, incomingInfoList, incomingCategories, incomingSettings, incomingUsers, incomingCustomCategories, syncCategoriesExact, incomingCategoryItems) {
  const session = verifyToken_(token);
  if (normalizeUserRole_(session.role) !== 'Super Admin') {
    return { ok: false, error: 'Hanya Super Admin yang berwenang melakukan Kirim Data Ke Database.' };
  }
  const alumniInput = Array.isArray(incomingList) ? incomingList : [];
  const infoInput = Array.isArray(incomingInfoList) ? incomingInfoList : [];
  const catInput = Array.isArray(incomingCategories) ? incomingCategories : [];
  const catItemsInput = Array.isArray(incomingCategoryItems) ? incomingCategoryItems : null;
  const userInput = Array.isArray(incomingUsers) ? incomingUsers : [];
  const settingsInput = (incomingSettings && typeof incomingSettings === 'object') ? incomingSettings : null;

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = getSpreadsheet_();
    const props = PropertiesService.getScriptProperties();
    const nowIso = new Date().toISOString();

    // 1. Tab Data_Alumni (batch matrix write)
    const sheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.ALUMNI, ALUMNI_HEADERS);
    const headers = getSheetHeaders_(sheet, ALUMNI_HEADERS);
    const existingRows = sheetToObjects_(sheet);
    const alumniMatrix = existingRows.map(function (r) { return Object.assign({}, r); });
    const phoneColIndex = headers.indexOf('no_whatsapp') + 1;

    const existingById = {};
    const existingByEmail = {};
    const existingByPhone = {};
    for (let i = 0; i < alumniMatrix.length; i++) {
      const r = alumniMatrix[i];
      if (r.id_alumni) existingById[String(r.id_alumni)] = i;
      const rEmail = String(r.email || '').toLowerCase().trim();
      if (rEmail) existingByEmail[rEmail] = i;
      const rPhone = normalizePhone_(String(r.no_whatsapp || ''));
      if (rPhone.length >= 8) existingByPhone[rPhone] = i;
    }

    let updatedCount = 0;
    let addedCount = 0;

    for (let j = 0; j < alumniInput.length; j++) {
      const item = alumniInput[j];
      if (!item || !item.nama_lengkap || !item.angkatan) continue;
      if (!isAlumniInScope_(item, session)) {
        continue;
      }

      const normEmail = String(item.email || '').toLowerCase().trim();
      const normPhone = normalizePhone_(String(item.no_whatsapp || ''));
      let targetRowIndex = -1;
      if (item.id_alumni && existingById[String(item.id_alumni)] !== undefined) {
        targetRowIndex = existingById[String(item.id_alumni)];
      } else if (normEmail && existingByEmail[normEmail] !== undefined) {
        targetRowIndex = existingByEmail[normEmail];
      } else if (normPhone.length >= 8 && existingByPhone[normPhone] !== undefined) {
        targetRowIndex = existingByPhone[normPhone];
      }

      const cleanPhone = preservePhoneInput_(item.no_whatsapp || '');
      const idAlumni = item.id_alumni || ('TRK-' + (item.tahun_lulus || '0000') + '-' + String(alumniMatrix.length + 1).padStart(3, '0'));
      const baseRec = targetRowIndex !== -1 ? alumniMatrix[targetRowIndex] : {};
      const record = Object.assign({}, baseRec, item, {
        id_alumni: idAlumni,
        unit_sekolah: item.unit_sekolah || baseRec.unit_sekolah || 'SMA Tarakanita Citra Raya',
        no_whatsapp: cleanPhone,
        email: normEmail,
        updated_at: item.updated_at || nowIso
      });

      if (targetRowIndex !== -1) {
        alumniMatrix[targetRowIndex] = record;
        updatedCount++;
      } else {
        const newIdx = alumniMatrix.length;
        alumniMatrix.push(record);
        existingById[String(idAlumni)] = newIdx;
        if (normEmail) existingByEmail[normEmail] = newIdx;
        if (normPhone.length >= 8) existingByPhone[normPhone] = newIdx;
        addedCount++;
      }
    }

    if (alumniMatrix.length > 0 && (updatedCount > 0 || addedCount > 0)) {
      const values2D = alumniMatrix.map(function (rec) {
        return headers.map(function (h) { return rec[h] !== undefined ? rec[h] : ''; });
      });
      if (phoneColIndex > 0) {
        sheet.getRange(2, phoneColIndex, values2D.length, 1).setNumberFormat('@');
      }
      sheet.getRange(2, 1, values2D.length, headers.length).setValues(values2D);
    }

    // 2. Tab Info_Reuni (batch matrix write)
    let infoSyncedCount = 0;
    const infoSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.INFO, INFO_HEADERS);
    const infoHeaders = getSheetHeaders_(infoSheet, INFO_HEADERS);
    const infoRows = sheetToObjects_(infoSheet);
    if (infoInput.length > 0) {
      const infoMatrix = infoRows.map(function (r) { return Object.assign({}, r); });
      const infoById = {};
      for (let m = 0; m < infoMatrix.length; m++) {
        if (infoMatrix[m].info_id) infoById[String(infoMatrix[m].info_id)] = m;
      }
      for (let n = 0; n < infoInput.length; n++) {
        const inf = infoInput[n];
        if (!inf || !inf.judul) continue;
        if (!isInfoInScope_(inf, session, false)) {
          continue;
        }
        const infoId = inf.info_id || ('INF-' + String(infoMatrix.length + 1).padStart(3, '0'));
        const existingIdx = infoById[String(infoId)];
        const existingInf = existingIdx !== undefined ? infoMatrix[existingIdx] : {};
        const infoRec = Object.assign({}, existingInf, inf, {
          info_id: infoId,
          created_at: inf.created_at || existingInf.created_at || nowIso,
          gambar: inf.gambar !== undefined ? (inf.gambar || '') : (existingInf.gambar || ''),
          unit_sekolah: inf.unit_sekolah !== undefined ? (inf.unit_sekolah || '') : (existingInf.unit_sekolah || ''),
          status_persetujuan: normalizeApprovalStatus_(inf.status_persetujuan || existingInf.status_persetujuan)
        });
        if (existingIdx !== undefined) {
          infoMatrix[existingIdx] = infoRec;
        } else {
          infoById[String(infoId)] = infoMatrix.length;
          infoMatrix.push(infoRec);
        }
        infoSyncedCount++;
      }
      if (infoMatrix.length > 0 && infoSyncedCount > 0) {
        const info2D = infoMatrix.map(function (rec) {
          return infoHeaders.map(function (h) { return rec[h] !== undefined ? rec[h] : ''; });
        });
        infoSheet.getRange(2, 1, info2D.length, infoHeaders.length).setValues(info2D);
      }
    }

    // 3. Tab Users (Super Admin: tambah pengguna baru & perbarui metadata akun yang ada tanpa menghapus password_hash)
    let userAddedCount = 0;
    let userUpdatedCount = 0;
    if (normalizeUserRole_(session.role) === 'Super Admin' && userInput.length > 0) {
      const usersSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
      const uHeaders = getSheetHeaders_(usersSheet, USER_HEADERS);
      const existingUsers = sheetToObjects_(usersSheet);
      const userMatrix = existingUsers.map(function (u) { return Object.assign({}, u); });
      const existingEmailIdx = {};
      const existingIdIdx = {};
      for (let uIdx = 0; uIdx < userMatrix.length; uIdx++) {
        const em = String(userMatrix[uIdx].email || '').toLowerCase().trim();
        if (em) existingEmailIdx[em] = uIdx;
        if (userMatrix[uIdx].user_id) existingIdIdx[String(userMatrix[uIdx].user_id)] = uIdx;
      }

      for (let k = 0; k < userInput.length; k++) {
        const u = userInput[k];
        if (!u || !u.email || !u.nama_lengkap) continue;
        const em = String(u.email).toLowerCase().trim();
        const matchIdx = existingEmailIdx[em] !== undefined
          ? existingEmailIdx[em]
          : (u.user_id && existingIdIdx[String(u.user_id)] !== undefined ? existingIdIdx[String(u.user_id)] : -1);

        const rawPass = String(u.password || '').trim();
        if (matchIdx !== -1) {
          const prevU = userMatrix[matchIdx];
          const nextRole = normalizeUserRole_(u.role || prevU.role);
          userMatrix[matchIdx] = Object.assign({}, prevU, {
            nama_lengkap: u.nama_lengkap || prevU.nama_lengkap,
            email: em,
            role: nextRole,
            unit_sekolah: nextRole === 'Super Admin' ? 'ALL' : String(u.unit_sekolah || prevU.unit_sekolah || 'ALL'),
            angkatan_pic: 'ALL',
            status_akun: u.status_akun || prevU.status_akun || 'Aktif',
            last_login: u.last_login || prevU.last_login || '',
            password: rawPass !== '' ? rawPass : (prevU.password !== undefined ? prevU.password : ''),
            password_hash: rawPass !== '' ? hashPassword_(rawPass) : (prevU.password_hash || '')
          });
          userUpdatedCount++;
        } else {
          const finalHash = u.password_hash || (rawPass ? hashPassword_(rawPass) : '');
          if (!finalHash) continue;
          const nextRole = normalizeUserRole_(u.role);
          const newU = {
            user_id: u.user_id || nextUserId_(userMatrix),
            nama_lengkap: u.nama_lengkap,
            email: em,
            password: rawPass,
            password_hash: finalHash,
            role: nextRole,
            unit_sekolah: nextRole === 'Super Admin' ? 'ALL' : String(u.unit_sekolah || 'ALL'),
            angkatan_pic: 'ALL',
            status_akun: u.status_akun || 'Aktif',
            last_login: u.last_login || ''
          };
          existingEmailIdx[em] = userMatrix.length;
          existingIdIdx[String(newU.user_id)] = userMatrix.length;
          userMatrix.push(newU);
          userAddedCount++;
        }
      }

      if (userMatrix.length > 0 && (userAddedCount > 0 || userUpdatedCount > 0)) {
        const users2D = userMatrix.map(function (uRec) {
          return uHeaders.map(function (h) { return uRec[h] !== undefined ? uRec[h] : ''; });
        });
        usersSheet.getRange(2, 1, users2D.length, uHeaders.length).setValues(users2D);
      }
    }

    // 4. Tab Kategori_Agenda
    const finalInfoForCat = infoInput.length > 0 ? infoInput : infoRows;
    const catState = ensureCategoriesSeeded_(
      ss,
      finalInfoForCat,
      catInput,
      session.nama_lengkap,
      syncCategoriesExact
        ? {
            syncExact: true,
            customList: Array.isArray(incomingCustomCategories) ? incomingCustomCategories : catInput,
            categoryItems: catItemsInput
          }
        : (catItemsInput ? { categoryItems: catItemsInput } : null)
    );

    // 5. Tab Pengaturan & Script Properties
    ensureSettingsSeeded_(ss, props);
    const syncRoleLabel = formatUserRoleLabel_(session.role, session.unit_sekolah);
    const settingsBatch = [
      { key: 'last_sync_at', value: nowIso, keterangan: 'Waktu kirim data terakhir oleh ' + session.nama_lengkap },
      { key: 'last_sync_by', value: session.nama_lengkap + ' (' + syncRoleLabel + ')', keterangan: 'Pengurus yang terakhir melakukan sinkronisasi' },
      { key: 'code_gs_version', value: CODE_GS_VERSION, keterangan: 'Versi backend Google Apps Script ALSTAR' }
    ];
    if (settingsInput) {
      if (typeof settingsInput.emailNotifEnabled === 'boolean') {
        props.setProperty('DISABLE_EMAIL_NOTIF', settingsInput.emailNotifEnabled ? 'false' : 'true');
        settingsBatch.push({ key: 'email_notif_enabled', value: settingsInput.emailNotifEnabled ? 'true' : 'false', keterangan: 'Kirim notifikasi email otomatis saat alumni baru mendaftar' });
      }
      if (typeof settingsInput.autoSyncEnabled === 'boolean') {
        props.setProperty('AUTO_SYNC_10M', settingsInput.autoSyncEnabled ? 'true' : 'false');
        settingsBatch.push({ key: 'auto_sync_10m', value: settingsInput.autoSyncEnabled ? 'true' : 'false', keterangan: 'Sinkronisasi otomatis kirim data ke database setiap 10 menit' });
      }
      if (settingsInput.themeMode === 'dark' || settingsInput.themeMode === 'light') {
        props.setProperty('THEME_MODE', settingsInput.themeMode);
        settingsBatch.push({ key: 'theme_mode', value: settingsInput.themeMode, keterangan: 'Tema tampilan default aplikasi (light / dark)' });
      }
      if (settingsInput.defaultDirektoriView === 'list' || settingsInput.defaultDirektoriView === 'grouped') {
        props.setProperty('DIREKTORI_VIEW', settingsInput.defaultDirektoriView);
        settingsBatch.push({ key: 'default_direktori_view', value: settingsInput.defaultDirektoriView, keterangan: 'Mode tampilan Direktori Publik (grouped / list)' });
      }
      if (settingsInput.gasUrl && String(settingsInput.gasUrl).trim() !== '') {
        const cleanGas = String(settingsInput.gasUrl).trim();
        props.setProperty('GAS_WEB_APP_URL', cleanGas);
        settingsBatch.push({ key: 'gas_web_app_url', value: cleanGas, keterangan: 'URL Web App Google Apps Script (/exec) aktif' });
      }
      if (settingsInput.spreadsheetUrl && String(settingsInput.spreadsheetUrl).trim() !== '') {
        settingsBatch.push({ key: 'spreadsheet_url', value: ss.getUrl() || String(settingsInput.spreadsheetUrl).trim(), keterangan: 'Tautan Google Spreadsheet database aktif' });
      }
      if (settingsInput.appName !== undefined) {
        settingsBatch.push({ key: 'app_name', value: String(settingsInput.appName || '').trim(), keterangan: 'Nama resmi aplikasi' });
      }
      if (settingsInput.appTagline !== undefined) {
        settingsBatch.push({ key: 'app_tagline', value: String(settingsInput.appTagline || '').trim(), keterangan: 'Tagline / subjudul resmi aplikasi' });
      }
      if (settingsInput.appCreator !== undefined) {
        settingsBatch.push({ key: 'app_creator', value: DEFAULT_APP_CREATOR_GS, keterangan: 'Nama pembuat / pengembang resmi aplikasi (terkunci sistem)' });
      }
      if (settingsInput.logoUrl !== undefined) {
        settingsBatch.push({ key: 'app_logo_url', value: String(settingsInput.logoUrl || '').trim(), keterangan: 'URL atau Base64 custom logo aplikasi' });
      }
      if (settingsInput.bannerUrl !== undefined) {
        settingsBatch.push({ key: 'app_banner_url', value: String(settingsInput.bannerUrl || '').trim(), keterangan: 'URL atau preset banner dashboard / beranda' });
      }
      if (settingsInput.pdfExportColumns !== undefined) {
        const colsVal = Array.isArray(settingsInput.pdfExportColumns)
          ? settingsInput.pdfExportColumns.join(',')
          : String(settingsInput.pdfExportColumns || '').trim();
        if (colsVal) {
          settingsBatch.push({ key: 'pdf_export_columns', value: colsVal, keterangan: 'Daftar kolom bawaan ekspor Laporan PDF A4' });
        }
      }
      if (settingsInput.sheetsBlueprintMinimized !== undefined) {
        const isMin = settingsInput.sheetsBlueprintMinimized === true || String(settingsInput.sheetsBlueprintMinimized).toLowerCase() === 'true';
        settingsBatch.push({ key: 'sheets_blueprint_minimized', value: isMin ? 'true' : 'false', keterangan: 'Status minimize bagian Struktur 5 Tab Google Sheets di tab Database' });
      }
      if (settingsInput.codeGsMinimized !== undefined) {
        const isCodeMin = settingsInput.codeGsMinimized === true || String(settingsInput.codeGsMinimized).toLowerCase() === 'true';
        settingsBatch.push({ key: 'code_gs_minimized', value: isCodeMin ? 'true' : 'false', keterangan: 'Status minimize panel Google Apps Script (Code.gs) Lengkap di tab Database' });
      }
      if (settingsInput.alumniToolsMinimized !== undefined) {
        const isToolsMin = settingsInput.alumniToolsMinimized === true || String(settingsInput.alumniToolsMinimized).toLowerCase() === 'true';
        settingsBatch.push({ key: 'alumni_tools_minimized', value: isToolsMin ? 'true' : 'false', keterangan: 'Status minimize panel Ekspor, Upload Massal & Koordinator di tab Data Alumni' });
      }
      if (settingsInput.minimizedSheetTabs !== undefined) {
        const tabsVal = Array.isArray(settingsInput.minimizedSheetTabs)
          ? settingsInput.minimizedSheetTabs.join(',')
          : String(settingsInput.minimizedSheetTabs || '').trim();
        settingsBatch.push({ key: 'minimized_sheet_tabs', value: tabsVal, keterangan: 'Daftar nama tab pada Struktur 5 Tab Google Sheets yang diminimize' });
      }
      if (settingsInput.alumniViewMode === 'grouped' || settingsInput.alumniViewMode === 'table') {
        settingsBatch.push({ key: 'alumni_view_mode', value: settingsInput.alumniViewMode, keterangan: 'Mode tampilan tabel Data Alumni per Unit Sekolah (grouped / table)' });
      }
      if (settingsInput.alumniLayoutMode === 'table' || settingsInput.alumniLayoutMode === 'card') {
        settingsBatch.push({ key: 'alumni_layout_mode', value: settingsInput.alumniLayoutMode, keterangan: 'Mode tata letak Data Alumni (table / card)' });
      }
      if (settingsInput.alumniSortKey !== undefined && String(settingsInput.alumniSortKey).trim() !== '') {
        settingsBatch.push({ key: 'alumni_sort_key', value: String(settingsInput.alumniSortKey).trim(), keterangan: 'Kolom pengurutan default tabel Data Alumni' });
      }
      if (settingsInput.alumniSortDir === 'asc' || settingsInput.alumniSortDir === 'desc') {
        settingsBatch.push({ key: 'alumni_sort_dir', value: settingsInput.alumniSortDir, keterangan: 'Arah pengurutan default tabel Data Alumni (asc / desc)' });
      }
      if (settingsInput.usersViewMode === 'grouped' || settingsInput.usersViewMode === 'table') {
        settingsBatch.push({ key: 'users_view_mode', value: settingsInput.usersViewMode, keterangan: 'Mode tampilan tabel Akun Pengguna per Unit Sekolah (grouped / table)' });
      }
      if (settingsInput.usersLayoutMode === 'table' || settingsInput.usersLayoutMode === 'card') {
        settingsBatch.push({ key: 'users_layout_mode', value: settingsInput.usersLayoutMode, keterangan: 'Mode tata letak Akun Pengguna (table / card)' });
      }
      if (settingsInput.usersSortKey !== undefined && String(settingsInput.usersSortKey).trim() !== '') {
        settingsBatch.push({ key: 'users_sort_key', value: String(settingsInput.usersSortKey).trim(), keterangan: 'Kolom pengurutan default tabel Akun Pengguna' });
      }
      if (settingsInput.usersSortDir === 'asc' || settingsInput.usersSortDir === 'desc') {
        settingsBatch.push({ key: 'users_sort_dir', value: settingsInput.usersSortDir, keterangan: 'Arah pengurutan default tabel Akun Pengguna (asc / desc)' });
      }
      if (settingsInput.blueprintLayoutMode === 'table' || settingsInput.blueprintLayoutMode === 'card') {
        settingsBatch.push({ key: 'blueprint_layout_mode', value: settingsInput.blueprintLayoutMode, keterangan: 'Mode tata letak tabel Struktur 5 Tab Google Sheets (table / card)' });
      }
      const rawCustomSchoolsPush = settingsInput.customSchoolUnits !== undefined
        ? settingsInput.customSchoolUnits
        : settingsInput.custom_school_units;
      if (rawCustomSchoolsPush !== undefined) {
        const valStr = Array.isArray(rawCustomSchoolsPush)
          ? JSON.stringify(rawCustomSchoolsPush)
          : String(rawCustomSchoolsPush || '[]').trim();
        settingsBatch.push({ key: 'custom_school_units', value: valStr, keterangan: 'Daftar kategori/unit sekolah Tarakanita tambahan (JSON array)' });
      }
      const rawChartsMinPush = settingsInput.chartsMinimized !== undefined
        ? settingsInput.chartsMinimized
        : settingsInput.charts_minimized;
      if (rawChartsMinPush !== undefined) {
        const valStr = (rawChartsMinPush && typeof rawChartsMinPush === 'object')
          ? JSON.stringify(rawChartsMinPush)
          : String(rawChartsMinPush || '{}').trim();
        settingsBatch.push({ key: 'charts_minimized', value: valStr, keterangan: 'Status minimize masing-masing grafik persebaran alumni (JSON object)' });
      }
    }
    upsertSettingsBatch_(ss, settingsBatch);

    return {
      ok: true,
      version: CODE_GS_VERSION,
      lastSyncAt: nowIso,
      lastSyncBy: session.nama_lengkap + ' (' + syncRoleLabel + ')',
      syncedCount: updatedCount + addedCount,
      updatedCount: updatedCount,
      addedCount: addedCount,
      infoSyncedCount: infoSyncedCount,
      categoryCount: catState.allCategories.length,
      categoryAddedCount: catState.addedCount,
      userAddedCount: userAddedCount,
      userUpdatedCount: userUpdatedCount,
      agendaCategories: catState.allCategories,
      customAgendaCategories: catState.customCategories,
      agendaCategoryItems: catState.allCategoryItems,
      message: 'Kirim semua data ke database berhasil! ' +
        (updatedCount + addedCount) + ' alumni, ' +
        infoSyncedCount + ' agenda, ' +
        catState.allCategories.length + ' kategori agenda' +
        ((userAddedCount + userUpdatedCount) > 0 ? ', ' + (userAddedCount + userUpdatedCount) + ' akun' : '') +
        ' & seluruh pengaturan aplikasi tersinkronisasi.'
    };
  } finally {
    lock.releaseLock();
  }
}

function handleAdminSaveAgendaCategory_(token, categoryName) {
  const session = verifyToken_(token);
  const isSuperAdmin = normalizeUserRole_(session.role) === 'Super Admin';
  const clean = String(categoryName || '').trim();
  if (!clean) {
    return { ok: false, error: 'Nama kategori agenda tidak boleh kosong.' };
  }
  const ss = getSpreadsheet_();
  const infoSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.INFO, INFO_HEADERS);
  const infoRows = sheetToObjects_(infoSheet);
  const catState = ensureCategoriesSeeded_(ss, infoRows, [clean], session.nama_lengkap, {
    defaultStatus: isSuperAdmin ? 'Disetujui' : 'Menunggu Persetujuan'
  });
  const visibleItems = isSuperAdmin
    ? catState.allCategoryItems
    : catState.allCategoryItems.filter(function (c) {
        return c.status_persetujuan === 'Disetujui' || String(c.dibuat_oleh || '') === String(session.nama_lengkap || '');
      });
  return {
    ok: true,
    version: CODE_GS_VERSION,
    category: clean,
    agendaCategories: catState.allCategories,
    customAgendaCategories: catState.customCategories,
    agendaCategoryItems: visibleItems,
    message: isSuperAdmin
      ? 'Kategori agenda "' + clean + '" berhasil disimpan & disetujui ke Spreadsheet.'
      : 'Usulan kategori agenda "' + clean + '" disimpan (Menunggu Persetujuan Super Admin).'
  };
}

function handleAdminApproveAgendaCategory_(token, categoryName, nextStatus) {
  const session = verifyToken_(token);
  if (normalizeUserRole_(session.role) !== 'Super Admin') {
    return { ok: false, error: 'Hanya Super Admin yang berwenang menyetujui atau menolak kategori agenda.' };
  }
  const clean = String(categoryName || '').trim();
  if (!clean) return { ok: false, error: 'Nama kategori tidak valid.' };
  const approval = normalizeApprovalStatus_(nextStatus);

  const ss = getSpreadsheet_();
  const catSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.CATEGORIES, CATEGORY_HEADERS);
  const cHeaders = getSheetHeaders_(catSheet, CATEGORY_HEADERS);
  const rows = sheetToObjects_(catSheet);
  const lower = clean.toLowerCase();
  let matched = false;
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i].nama_kategori || '').trim().toLowerCase() === lower) {
      const updated = Object.assign({}, rows[i], {
        status_persetujuan: isDefaultCategoryName_(clean) ? 'Disetujui' : approval
      });
      catSheet.getRange(i + 2, 1, 1, cHeaders.length).setValues([
        cHeaders.map(function (h) { return updated[h] !== undefined ? updated[h] : ''; })
      ]);
      matched = true;
    }
  }
  if (!matched) {
    return { ok: false, error: 'Kategori "' + clean + '" tidak ditemukan.' };
  }
  const infoSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.INFO, INFO_HEADERS);
  const infoRows = sheetToObjects_(infoSheet);
  const catState = ensureCategoriesSeeded_(ss, infoRows, [], session.nama_lengkap);
  return {
    ok: true,
    version: CODE_GS_VERSION,
    agendaCategories: catState.allCategories,
    customAgendaCategories: catState.customCategories,
    agendaCategoryItems: catState.allCategoryItems,
    message: approval === 'Disetujui'
      ? 'Kategori "' + clean + '" telah DISETUJUI dan aktif di pilihan publik.'
      : 'Status kategori "' + clean + '" diubah menjadi "' + approval + '".'
  };
}

function handleAdminDeleteAgendaCategory_(token, categoryName) {
  const session = verifyToken_(token);
  const isSuperAdmin = normalizeUserRole_(session.role) === 'Super Admin';
  const clean = String(categoryName || '').trim();
  if (!clean) {
    return { ok: false, error: 'Nama kategori tidak valid.' };
  }
  if (isDefaultCategoryName_(clean)) {
    return { ok: false, error: 'Kategori bawaan sistem tidak dapat dihapus.' };
  }

  const ss = getSpreadsheet_();
  const catSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.CATEGORIES, CATEGORY_HEADERS);
  const rows = sheetToObjects_(catSheet);
  const lower = clean.toLowerCase();
  let deleted = false;
  for (let i = rows.length - 1; i >= 0; i--) {
    if (String(rows[i].nama_kategori || '').trim().toLowerCase() === lower) {
      const rowStatus = normalizeApprovalStatus_(rows[i].status_persetujuan);
      const isCreator = String(rows[i].dibuat_oleh || '') === String(session.nama_lengkap || '');
      if (!isSuperAdmin && (!isCreator || rowStatus === 'Disetujui')) {
        return { ok: false, error: 'Koordinator hanya dapat membatalkan kategori usulan sendiri yang belum disetujui.' };
      }
      catSheet.deleteRow(i + 2);
      deleted = true;
    }
  }
  if (!deleted) {
    return { ok: false, error: 'Kategori tidak ditemukan.' };
  }
  const infoSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.INFO, INFO_HEADERS);
  const infoRows = sheetToObjects_(infoSheet);
  const catState = ensureCategoriesSeeded_(ss, infoRows, [], '');
  const visibleItems = isSuperAdmin
    ? catState.allCategoryItems
    : catState.allCategoryItems.filter(function (c) {
        return c.status_persetujuan === 'Disetujui' || String(c.dibuat_oleh || '') === String(session.nama_lengkap || '');
      });
  return {
    ok: true,
    version: CODE_GS_VERSION,
    agendaCategories: catState.allCategories,
    customAgendaCategories: catState.customCategories,
    agendaCategoryItems: visibleItems,
    message: 'Kategori kustom "' + clean + '" berhasil dihapus dari Spreadsheet.'
  };
}

function handleAdminSetEmailNotif_(token, enabled) {
  const session = verifyToken_(token);
  if (normalizeUserRole_(session.role) !== 'Super Admin') {
    return { ok: false, error: 'Hanya Super Admin yang berwenang mengubah pengaturan notifikasi email.' };
  }
  const ss = getSpreadsheet_();
  const props = PropertiesService.getScriptProperties();
  props.setProperty('DISABLE_EMAIL_NOTIF', enabled ? 'false' : 'true');
  upsertSetting_(ss, 'email_notif_enabled', enabled ? 'true' : 'false', 'Kirim notifikasi email otomatis saat alumni baru mendaftar');
  return {
    ok: true,
    enabled: Boolean(enabled),
    message: enabled
      ? 'Notifikasi email otomatis pendaftaran alumni baru telah DIAKTIFKAN (tersimpan di Spreadsheet).'
      : 'Notifikasi email otomatis pendaftaran alumni baru telah DINONAKTIFKAN (tersimpan di Spreadsheet).'
  };
}

function handleAdminSetAutoSync_(token, enabled) {
  const session = verifyToken_(token);
  if (normalizeUserRole_(session.role) !== 'Super Admin') {
    return { ok: false, error: 'Hanya Super Admin yang berwenang mengubah pengaturan Auto-Kirim 10 Menit.' };
  }
  const ss = getSpreadsheet_();
  const props = PropertiesService.getScriptProperties();
  props.setProperty('AUTO_SYNC_10M', enabled ? 'true' : 'false');
  upsertSetting_(ss, 'auto_sync_10m', enabled ? 'true' : 'false', 'Sinkronisasi otomatis kirim data ke database setiap 10 menit');
  return {
    ok: true,
    enabled: Boolean(enabled),
    message: enabled
      ? 'Auto-Kirim 10 Menit telah DIAKTIFKAN (tersimpan di Spreadsheet).'
      : 'Auto-Kirim 10 Menit telah DINONAKTIFKAN (tersimpan di Spreadsheet).'
  };
}

function handleAdminSetSettings_(token, settings) {
  const session = verifyToken_(token);
  if (normalizeUserRole_(session.role) !== 'Super Admin') {
    return { ok: false, error: 'Hanya Super Admin yang berwenang mengubah pengaturan tampilan & sistem.' };
  }
  const ss = getSpreadsheet_();
  const props = PropertiesService.getScriptProperties();
  const entries = [];
  if (settings && typeof settings === 'object') {
    if (settings.theme_mode === 'dark' || settings.theme_mode === 'light') {
      props.setProperty('THEME_MODE', settings.theme_mode);
      entries.push({ key: 'theme_mode', value: settings.theme_mode, keterangan: 'Tema tampilan default aplikasi (light / dark)' });
    }
    if (settings.default_direktori_view === 'grouped' || settings.default_direktori_view === 'list') {
      props.setProperty('DIREKTORI_VIEW', settings.default_direktori_view);
      entries.push({ key: 'default_direktori_view', value: settings.default_direktori_view, keterangan: 'Mode tampilan Direktori Publik (grouped / list)' });
    }
    if (typeof settings.email_notif_enabled === 'boolean') {
      props.setProperty('DISABLE_EMAIL_NOTIF', settings.email_notif_enabled ? 'false' : 'true');
      entries.push({ key: 'email_notif_enabled', value: settings.email_notif_enabled ? 'true' : 'false', keterangan: 'Kirim notifikasi email otomatis saat alumni baru mendaftar' });
    }
    if (typeof settings.auto_sync_10m === 'boolean') {
      props.setProperty('AUTO_SYNC_10M', settings.auto_sync_10m ? 'true' : 'false');
      entries.push({ key: 'auto_sync_10m', value: settings.auto_sync_10m ? 'true' : 'false', keterangan: 'Sinkronisasi otomatis kirim data ke database setiap 10 menit' });
    }
    if (settings.app_name !== undefined) {
      entries.push({ key: 'app_name', value: String(settings.app_name || '').trim(), keterangan: 'Nama resmi aplikasi' });
    }
    if (settings.app_tagline !== undefined) {
      entries.push({ key: 'app_tagline', value: String(settings.app_tagline || '').trim(), keterangan: 'Tagline / subjudul resmi aplikasi' });
    }
    if (settings.app_creator !== undefined) {
      entries.push({ key: 'app_creator', value: DEFAULT_APP_CREATOR_GS, keterangan: 'Nama pembuat / pengembang resmi aplikasi (terkunci sistem)' });
    }
    if (settings.app_logo_url !== undefined) {
      entries.push({ key: 'app_logo_url', value: String(settings.app_logo_url || '').trim(), keterangan: 'URL atau Base64 custom logo aplikasi' });
    }
    if (settings.app_banner_url !== undefined) {
      entries.push({ key: 'app_banner_url', value: String(settings.app_banner_url || '').trim(), keterangan: 'URL atau preset banner dashboard / beranda' });
    }
    if (settings.gas_web_app_url !== undefined && String(settings.gas_web_app_url).trim() !== '') {
      const cleanGas = String(settings.gas_web_app_url).trim();
      props.setProperty('GAS_WEB_APP_URL', cleanGas);
      entries.push({ key: 'gas_web_app_url', value: cleanGas, keterangan: 'URL Web App Google Apps Script (/exec) aktif' });
    }
    if (settings.spreadsheet_url !== undefined && String(settings.spreadsheet_url).trim() !== '') {
      entries.push({ key: 'spreadsheet_url', value: ss.getUrl() || String(settings.spreadsheet_url).trim(), keterangan: 'Tautan Google Spreadsheet database aktif' });
    }
    if (settings.pdf_export_columns !== undefined && String(settings.pdf_export_columns).trim() !== '') {
      entries.push({ key: 'pdf_export_columns', value: String(settings.pdf_export_columns).trim(), keterangan: 'Daftar kolom bawaan ekspor Laporan PDF A4' });
    }
    if (settings.sheets_blueprint_minimized !== undefined) {
      const isMin = settings.sheets_blueprint_minimized === true || String(settings.sheets_blueprint_minimized).toLowerCase() === 'true';
      entries.push({ key: 'sheets_blueprint_minimized', value: isMin ? 'true' : 'false', keterangan: 'Status minimize bagian Struktur 5 Tab Google Sheets di tab Database' });
    }
    if (settings.code_gs_minimized !== undefined) {
      const isCodeMin = settings.code_gs_minimized === true || String(settings.code_gs_minimized).toLowerCase() === 'true';
      entries.push({ key: 'code_gs_minimized', value: isCodeMin ? 'true' : 'false', keterangan: 'Status minimize panel Google Apps Script (Code.gs) Lengkap di tab Database' });
    }
    if (settings.alumni_tools_minimized !== undefined) {
      const isToolsMin = settings.alumni_tools_minimized === true || String(settings.alumni_tools_minimized).toLowerCase() === 'true';
      entries.push({ key: 'alumni_tools_minimized', value: isToolsMin ? 'true' : 'false', keterangan: 'Status minimize panel Ekspor, Upload Massal & Koordinator di tab Data Alumni' });
    }
    if (settings.minimized_sheet_tabs !== undefined) {
      entries.push({ key: 'minimized_sheet_tabs', value: String(settings.minimized_sheet_tabs || '').trim(), keterangan: 'Daftar nama tab pada Struktur 5 Tab Google Sheets yang diminimize' });
    }
    if (settings.alumni_view_mode === 'grouped' || settings.alumni_view_mode === 'table') {
      entries.push({ key: 'alumni_view_mode', value: settings.alumni_view_mode, keterangan: 'Mode tampilan tabel Data Alumni per Unit Sekolah (grouped / table)' });
    }
    if (settings.alumni_layout_mode === 'table' || settings.alumni_layout_mode === 'card') {
      entries.push({ key: 'alumni_layout_mode', value: settings.alumni_layout_mode, keterangan: 'Mode tata letak Data Alumni (table / card)' });
    }
    if (settings.alumni_sort_key !== undefined && String(settings.alumni_sort_key).trim() !== '') {
      entries.push({ key: 'alumni_sort_key', value: String(settings.alumni_sort_key).trim(), keterangan: 'Kolom pengurutan default tabel Data Alumni' });
    }
    if (settings.alumni_sort_dir === 'asc' || settings.alumni_sort_dir === 'desc') {
      entries.push({ key: 'alumni_sort_dir', value: settings.alumni_sort_dir, keterangan: 'Arah pengurutan default tabel Data Alumni (asc / desc)' });
    }
    if (settings.users_view_mode === 'grouped' || settings.users_view_mode === 'table') {
      entries.push({ key: 'users_view_mode', value: settings.users_view_mode, keterangan: 'Mode tampilan tabel Akun Pengguna per Unit Sekolah (grouped / table)' });
    }
    if (settings.users_layout_mode === 'table' || settings.users_layout_mode === 'card') {
      entries.push({ key: 'users_layout_mode', value: settings.users_layout_mode, keterangan: 'Mode tata letak Akun Pengguna (table / card)' });
    }
    if (settings.users_sort_key !== undefined && String(settings.users_sort_key).trim() !== '') {
      entries.push({ key: 'users_sort_key', value: String(settings.users_sort_key).trim(), keterangan: 'Kolom pengurutan default tabel Akun Pengguna' });
    }
    if (settings.users_sort_dir === 'asc' || settings.users_sort_dir === 'desc') {
      entries.push({ key: 'users_sort_dir', value: settings.users_sort_dir, keterangan: 'Arah pengurutan default tabel Akun Pengguna (asc / desc)' });
    }
    if (settings.blueprint_layout_mode === 'table' || settings.blueprint_layout_mode === 'card') {
      entries.push({ key: 'blueprint_layout_mode', value: settings.blueprint_layout_mode, keterangan: 'Mode tata letak tabel Struktur 5 Tab Google Sheets (table / card)' });
    }
    const rawCustomSchools = settings.custom_school_units !== undefined
      ? settings.custom_school_units
      : settings.customSchoolUnits;
    if (rawCustomSchools !== undefined) {
      const valStr = Array.isArray(rawCustomSchools)
        ? JSON.stringify(rawCustomSchools)
        : String(rawCustomSchools || '[]').trim();
      entries.push({ key: 'custom_school_units', value: valStr, keterangan: 'Daftar kategori/unit sekolah Tarakanita tambahan (JSON array)' });
    }
    const rawChartsMin = settings.charts_minimized !== undefined
      ? settings.charts_minimized
      : settings.chartsMinimized;
    if (rawChartsMin !== undefined) {
      const valStr = (rawChartsMin && typeof rawChartsMin === 'object')
        ? JSON.stringify(rawChartsMin)
        : String(rawChartsMin || '{}').trim();
      entries.push({ key: 'charts_minimized', value: valStr, keterangan: 'Status minimize masing-masing grafik persebaran alumni (JSON object)' });
    }
  }
  if (entries.length > 0) {
    upsertSettingsBatch_(ss, entries);
  }
  return { ok: true, version: CODE_GS_VERSION };
}

function handleSuperAdminDeleteUser_(token, userId) {
  const session = verifyToken_(token);
  if (normalizeUserRole_(session.role) !== 'Super Admin') {
    return { ok: false, error: 'Hanya Super Admin yang dapat menghapus akun pengguna.' };
  }

  const ss = getSpreadsheet_();
  const sheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
  const rows = sheetToObjects_(sheet);

  const idx = rows.findIndex(function (u) { return u.user_id === userId; });
  if (idx === -1) return { ok: false, error: 'User tidak ditemukan.' };

  const existing = rows[idx];
  if (String(existing.user_id || '') === String(session.user_id || '')) {
    return { ok: false, error: 'Akun yang sedang aktif login tidak dapat dihapus.' };
  }
  if (normalizeUserRole_(existing.role) === 'Super Admin') {
    const activeSuperAdmins = rows.filter(function (u) {
      return normalizeUserRole_(u.role) === 'Super Admin' && u.status_akun === 'Aktif';
    });
    if (activeSuperAdmins.length <= 1) {
      return { ok: false, error: 'Minimal harus tersisa satu akun Super Admin aktif.' };
    }
  }

  sheet.deleteRow(idx + 2);
  return { ok: true };
}

function handleSuperAdminBatchUpdateUsers_(token, userIds, patch) {
  const session = verifyToken_(token);
  if (normalizeUserRole_(session.role) !== 'Super Admin') {
    return { ok: false, error: 'Hanya Super Admin yang berwenang melakukan update massal akun.' };
  }
  if (!Array.isArray(userIds) || userIds.length === 0) return { ok: true, updatedCount: 0 };

  const ss = getSpreadsheet_();
  const sheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
  const headers = getSheetHeaders_(sheet, USER_HEADERS);
  const rows = sheetToObjects_(sheet);
  const targetMap = {};
  for (let k = 0; k < userIds.length; k++) {
    targetMap[userIds[k]] = true;
  }

  let updatedCount = 0;
  for (let i = 0; i < rows.length; i++) {
    const existing = rows[i];
    if (!targetMap[existing.user_id]) continue;
    const nextRole = patch.role !== undefined ? normalizeUserRole_(patch.role) : normalizeUserRole_(existing.role);
    const updated = Object.assign({}, existing);
    updated.role = nextRole;
    if (patch.unit_sekolah !== undefined) updated.unit_sekolah = nextRole === 'Super Admin' ? 'ALL' : patch.unit_sekolah;
    updated.angkatan_pic = 'ALL';
    if (patch.status_akun !== undefined) updated.status_akun = patch.status_akun;
    const rowArray = headers.map(function (h) { return updated[h] !== undefined ? updated[h] : ''; });
    sheet.getRange(i + 2, 1, 1, headers.length).setValues([rowArray]);
    updatedCount++;
  }
  return { ok: true, updatedCount: updatedCount };
}

function handleSuperAdminBatchDeleteUsers_(token, userIds) {
  const session = verifyToken_(token);
  if (normalizeUserRole_(session.role) !== 'Super Admin') {
    return { ok: false, error: 'Hanya Super Admin yang berwenang menghapus massal akun.' };
  }
  if (!Array.isArray(userIds) || userIds.length === 0) return { ok: true, deletedCount: 0 };

  const ss = getSpreadsheet_();
  const sheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
  const rows = sheetToObjects_(sheet);

  const targetMap = {};
  for (let k = 0; k < userIds.length; k++) {
    targetMap[userIds[k]] = true;
  }
  targetMap[session.user_id] = false;

  const activeSuperAdmins = rows.filter(function (u) {
    return normalizeUserRole_(u.role) === 'Super Admin' && u.status_akun === 'Aktif';
  });
  const idsToDelete = rows
    .filter(function (u) { return targetMap[u.user_id]; })
    .map(function (u) { return u.user_id; });

  const remainingSuperAdmins = activeSuperAdmins.filter(function (u) {
    return idsToDelete.indexOf(u.user_id) === -1;
  });
  if (remainingSuperAdmins.length === 0) {
    return { ok: false, error: 'Minimal harus tersisa satu akun Super Admin aktif.' };
  }

  let deletedCount = 0;
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i];
    if (targetMap[r.user_id]) {
      sheet.deleteRow(i + 2);
      deletedCount++;
    }
  }
  return { ok: true, deletedCount: deletedCount };
}

function handleSuperAdminSwitchUser_(token, targetUserId) {
  const session = verifyToken_(token);
  if (normalizeUserRole_(session.role) !== 'Super Admin') {
    return { ok: false, error: 'Hanya Super Admin yang berwenang bertukar pengguna (Login ke akun lain).' };
  }

  const cleanTargetId = String(targetUserId || '').trim();
  if (!cleanTargetId) {
    return { ok: false, error: 'ID akun tujuan wajib diisi.' };
  }

  const ss = getSpreadsheet_();
  const usersSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
  const headers = getSheetHeaders_(usersSheet, USER_HEADERS);
  const users = sheetToObjects_(usersSheet);

  const idx = users.findIndex(function (u) {
    return String(u.user_id || '').trim() === cleanTargetId;
  });
  if (idx === -1) {
    return { ok: false, error: 'Akun tujuan tidak ditemukan di tab Users.' };
  }

  const target = users[idx];
  if (target.status_akun !== 'Aktif') {
    return { ok: false, error: 'Akun tujuan sedang Nonaktif. Aktifkan akun terlebih dahulu sebelum bertukar pengguna.' };
  }

  const nowIso = new Date().toISOString();
  const lastLoginCol = headers.indexOf('last_login') + 1;
  if (lastLoginCol > 0) {
    usersSheet.getRange(idx + 2, lastLoginCol).setValue(nowIso);
  }

  const normalizedRole = normalizeUserRole_(target.role);
  const unitSekolah = normalizedRole === 'Super Admin' ? 'ALL' : (target.unit_sekolah || 'ALL');
  const angkatanPic = 'ALL';
  const nextToken = issueToken_({
    user_id: target.user_id,
    email: target.email,
    nama_lengkap: target.nama_lengkap,
    role: normalizedRole,
    unit_sekolah: unitSekolah,
    angkatan_pic: angkatanPic
  });

  return {
    ok: true,
    version: CODE_GS_VERSION,
    token: nextToken,
    switchedFrom: session.email,
    user: {
      user_id: target.user_id,
      nama_lengkap: target.nama_lengkap,
      email: target.email,
      role: normalizedRole,
      unit_sekolah: unitSekolah,
      angkatan_pic: angkatanPic,
      status_akun: target.status_akun,
      last_login: nowIso
    }
  };
}

function handleAdminGenerateAlumniUsers_(token, incomingAlumni) {
  const session = verifyToken_(token);
  if (normalizeUserRole_(session.role) !== 'Super Admin') {
    return { ok: false, error: 'Hanya Super Admin yang berwenang menetapkan Koordinator Alumni dan membuat akun alumni.' };
  }
  const alumniInput = Array.isArray(incomingAlumni) ? incomingAlumni : [];
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    const ss = getSpreadsheet_();
    const usersSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
    const uHeaders = getSheetHeaders_(usersSheet, USER_HEADERS);
    const existingRows = sheetToObjects_(usersSheet);
    const userMatrix = existingRows.map(function (u) { return Object.assign({}, u); });

    const existingEmails = {};
    for (let i = 0; i < userMatrix.length; i++) {
      const em = String(userMatrix[i].email || '').toLowerCase().trim();
      if (em) existingEmails[em] = true;
    }

    const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
    const isSuperAdmin = normalizeUserRole_(session.role) === 'Super Admin';
    const defaultPass = 'tarki123';
    const defaultHash = hashPassword_(defaultPass);

    let createdCount = 0;
    let skippedExistingCount = 0;
    let skippedNoEmailCount = 0;
    let skippedScopeCount = 0;
    const createdUsers = [];

    for (let j = 0; j < alumniInput.length; j++) {
      const alum = alumniInput[j];
      if (!alum) continue;

      if (!isSuperAdmin && !isAlumniInScope_(alum, session)) {
        skippedScopeCount++;
        continue;
      }

      const normEmail = String(alum.email || '').toLowerCase().trim();
      if (!normEmail || !emailRegex.test(normEmail)) {
        skippedNoEmailCount++;
        continue;
      }

      // Jika akun dengan email tersebut sudah ada, lewati saja (tidak menimpa/membuat ulang)
      if (existingEmails[normEmail]) {
        skippedExistingCount++;
        continue;
      }

      const newUser = {
        user_id: nextUserId_(userMatrix),
        nama_lengkap: String(alum.nama_lengkap || normEmail),
        email: normEmail,
        password: defaultPass,
        password_hash: defaultHash,
        role: 'Koordinator Alumni',
        unit_sekolah: !isGlobalUnitScope_(alum.unit_sekolah) ? String(alum.unit_sekolah).trim() : 'SMA Tarakanita Citra Raya',
        angkatan_pic: 'ALL',
        status_akun: 'Aktif',
        last_login: ''
      };

      existingEmails[normEmail] = true;
      userMatrix.push(newUser);
      createdUsers.push({
        user_id: newUser.user_id,
        nama_lengkap: newUser.nama_lengkap,
        email: newUser.email,
        password: newUser.password,
        role: newUser.role,
        unit_sekolah: newUser.unit_sekolah,
        angkatan_pic: newUser.angkatan_pic,
        status_akun: newUser.status_akun,
        last_login: newUser.last_login
      });
      createdCount++;
    }

    if (createdCount > 0 && userMatrix.length > 0) {
      const users2D = userMatrix.map(function (uRec) {
        return uHeaders.map(function (h) { return uRec[h] !== undefined ? uRec[h] : ''; });
      });
      usersSheet.getRange(2, 1, users2D.length, uHeaders.length).setValues(users2D);
    }

    const nowIso = new Date().toISOString();
    const syncBy = session.nama_lengkap + ' (' + formatUserRoleLabel_(session.role, session.unit_sekolah) + ')';
    upsertSettingsBatch_(ss, [
      { key: 'last_sync_at', value: nowIso, keterangan: 'Waktu sinkronisasi terakhir oleh ' + session.nama_lengkap },
      { key: 'last_sync_by', value: syncBy, keterangan: 'Pengurus yang terakhir melakukan sinkronisasi' },
      { key: 'code_gs_version', value: CODE_GS_VERSION, keterangan: 'Versi backend Google Apps Script ALSTAR' }
    ]);

    const parts = [];
    if (createdCount > 0) {
      parts.push(createdCount + ' akun baru dibuat (sandi awal: tarki123)');
    } else {
      parts.push('0 akun baru dibuat');
    }
    if (skippedExistingCount > 0) {
      parts.push(skippedExistingCount + ' alumni dilewati karena sudah memiliki akun');
    }
    if (skippedNoEmailCount > 0) {
      parts.push(skippedNoEmailCount + ' alumni dilewati (email kosong/tidak valid)');
    }
    if (skippedScopeCount > 0) {
      parts.push(skippedScopeCount + ' di luar cakupan sekolah asal Anda');
    }

    const usersPayload = isSuperAdmin
      ? userMatrix.map(function (u) {
          const uRole = normalizeUserRole_(u.role);
          return {
            user_id: u.user_id,
            nama_lengkap: u.nama_lengkap,
            email: u.email,
            password: u.password !== undefined ? String(u.password) : '',
            role: uRole,
            unit_sekolah: uRole === 'Super Admin' ? 'ALL' : (u.unit_sekolah || 'ALL'),
            angkatan_pic: 'ALL',
            status_akun: u.status_akun || 'Aktif',
            last_login: u.last_login || ''
          };
        })
      : undefined;

    return {
      ok: true,
      version: CODE_GS_VERSION,
      createdCount: createdCount,
      skippedExistingCount: skippedExistingCount,
      skippedNoEmailCount: skippedNoEmailCount,
      skippedScopeCount: skippedScopeCount,
      createdUsers: createdUsers,
      users: usersPayload,
      accountDirectory: buildAccountDirectory_(userMatrix),
      lastSyncAt: nowIso,
      lastSyncBy: syncBy,
      message: 'Generate Akun Alumni selesai: ' + parts.join(', ') + '.'
    };
  } finally {
    lock.releaseLock();
  }
}

function handleAdminImportAlumni_(token, incomingAlumni) {
  const session = verifyToken_(token);
  const alumniInput = Array.isArray(incomingAlumni) ? incomingAlumni : [];
  if (alumniInput.length === 0) {
    return {
      ok: true,
      version: CODE_GS_VERSION,
      addedCount: 0,
      updatedCount: 0,
      skippedCount: 0,
      message: 'Tidak ada data alumni yang dikirim untuk diimpor.'
    };
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = getSpreadsheet_();
    const sheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.ALUMNI, ALUMNI_HEADERS);
    const headers = getSheetHeaders_(sheet, ALUMNI_HEADERS);
    const existingRows = sheetToObjects_(sheet);
    const alumniMatrix = existingRows.map(function (r) { return Object.assign({}, r); });
    const phoneColIndex = headers.indexOf('no_whatsapp') + 1;
    const isSuperAdmin = normalizeUserRole_(session.role) === 'Super Admin';
    const picUnit = String(session.unit_sekolah || '').trim();
    const hasUnitScope = !isGlobalUnitScope_(picUnit);
    const nowIso = new Date().toISOString();

    const existingById = {};
    const existingByEmail = {};
    const existingByPhone = {};
    for (let i = 0; i < alumniMatrix.length; i++) {
      const r = alumniMatrix[i];
      if (r.id_alumni) existingById[String(r.id_alumni)] = i;
      const rEmail = String(r.email || '').toLowerCase().trim();
      if (rEmail) existingByEmail[rEmail] = i;
      const rPhone = normalizePhone_(String(r.no_whatsapp || ''));
      if (rPhone.length >= 8) existingByPhone[rPhone] = i;
    }

    let addedCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;

    for (let j = 0; j < alumniInput.length; j++) {
      const item = alumniInput[j];
      if (!item || !item.nama_lengkap || !item.angkatan) {
        skippedCount++;
        continue;
      }
      if (!isSuperAdmin && !isAlumniInScope_(item, session)) {
        skippedCount++;
        continue;
      }

      const normEmail = String(item.email || '').toLowerCase().trim();
      const normPhone = normalizePhone_(String(item.no_whatsapp || ''));
      let targetRowIndex = -1;
      if (item.id_alumni && existingById[String(item.id_alumni)] !== undefined) {
        targetRowIndex = existingById[String(item.id_alumni)];
      } else if (normEmail && existingByEmail[normEmail] !== undefined) {
        targetRowIndex = existingByEmail[normEmail];
      } else if (normPhone.length >= 8 && existingByPhone[normPhone] !== undefined) {
        targetRowIndex = existingByPhone[normPhone];
      }

      const baseRec = targetRowIndex !== -1 ? alumniMatrix[targetRowIndex] : {};
      if (targetRowIndex !== -1 && !isSuperAdmin && !isAlumniInScope_(baseRec, session)) {
        skippedCount++;
        continue;
      }

      const cleanPhone = preservePhoneInput_(item.no_whatsapp !== undefined ? item.no_whatsapp : (baseRec.no_whatsapp || ''));
      const idAlumni = (targetRowIndex !== -1 && baseRec.id_alumni)
        ? baseRec.id_alumni
        : (item.id_alumni || ('TRK-' + (item.tahun_lulus || '0000') + '-' + String(alumniMatrix.length + 1).padStart(3, '0')));
      const resolvedUnit = (!isSuperAdmin && hasUnitScope)
        ? picUnit
        : (item.unit_sekolah || baseRec.unit_sekolah || 'SMA Tarakanita Citra Raya');

      const record = Object.assign({}, baseRec, item, {
        id_alumni: idAlumni,
        unit_sekolah: resolvedUnit,
        no_whatsapp: cleanPhone,
        email: normEmail || baseRec.email || '',
        updated_at: nowIso
      });

      if (targetRowIndex !== -1) {
        alumniMatrix[targetRowIndex] = record;
        updatedCount++;
      } else {
        const newIdx = alumniMatrix.length;
        alumniMatrix.push(record);
        existingById[String(idAlumni)] = newIdx;
        if (normEmail) existingByEmail[normEmail] = newIdx;
        if (normPhone.length >= 8) existingByPhone[normPhone] = newIdx;
        addedCount++;
      }
    }

    if (alumniMatrix.length > 0 && (addedCount > 0 || updatedCount > 0)) {
      const values2D = alumniMatrix.map(function (rec) {
        return headers.map(function (h) { return rec[h] !== undefined ? rec[h] : ''; });
      });
      if (phoneColIndex > 0) {
        sheet.getRange(2, phoneColIndex, values2D.length, 1).setNumberFormat('@');
      }
      sheet.getRange(2, 1, values2D.length, headers.length).setValues(values2D);
    }

    const syncBy = session.nama_lengkap + ' (' + formatUserRoleLabel_(session.role, session.unit_sekolah) + ')';
    upsertSettingsBatch_(ss, [
      { key: 'last_sync_at', value: nowIso, keterangan: 'Waktu impor Excel & sinkronisasi terakhir oleh ' + session.nama_lengkap },
      { key: 'last_sync_by', value: syncBy, keterangan: 'Pengurus yang terakhir melakukan sinkronisasi' },
      { key: 'code_gs_version', value: CODE_GS_VERSION, keterangan: 'Versi backend Google Apps Script ALSTAR' }
    ]);

    return {
      ok: true,
      version: CODE_GS_VERSION,
      addedCount: addedCount,
      updatedCount: updatedCount,
      skippedCount: skippedCount,
      lastSyncAt: nowIso,
      lastSyncBy: syncBy,
      message: 'Impor Excel langsung tersimpan ke Google Sheets! (' + addedCount + ' data baru, ' + updatedCount + ' diperbarui' + (skippedCount > 0 ? ', ' + skippedCount + ' dilewati' : '') + ').'
    };
  } finally {
    lock.releaseLock();
  }
}

function handleAdminResetDatabase_(token) {
  const session = verifyToken_(token);
  if (normalizeUserRole_(session.role) !== 'Super Admin') {
    return { ok: false, error: 'Hanya Super Admin yang berwenang melakukan Reset Data Database.' };
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = getSpreadsheet_();
    const props = PropertiesService.getScriptProperties();

    // 1. Bersihkan semua baris data di tab Data_Alumni (pertahankan header baris 1)
    const alumniSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.ALUMNI, ALUMNI_HEADERS);
    const alumniRows = sheetToObjects_(alumniSheet);
    const deletedAlumniCount = alumniRows.length;
    if (alumniSheet.getLastRow() > 1) {
      alumniSheet.deleteRows(2, alumniSheet.getLastRow() - 1);
    }

    // 2. Bersihkan semua baris data di tab Info_Reuni (pertahankan header baris 1)
    const infoSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.INFO, INFO_HEADERS);
    const infoRows = sheetToObjects_(infoSheet);
    const deletedInfoCount = infoRows.length;
    if (infoSheet.getLastRow() > 1) {
      infoSheet.deleteRows(2, infoSheet.getLastRow() - 1);
    }

    // 3. Hapus kategori agenda kustom di Kategori_Agenda, pertahankan kategori standar bawaan
    const catSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.CATEGORIES, CATEGORY_HEADERS);
    const catRows = sheetToObjects_(catSheet);
    for (let c = catRows.length - 1; c >= 0; c--) {
      if (!isDefaultCategoryName_(catRows[c].nama_kategori)) {
        catSheet.deleteRow(c + 2);
      }
    }
    ensureCategoriesSeeded_(ss, [], [], 'Sistem ALSTAR');

    // 4. Hapus seluruh akun Koordinator Alumni di tab Users, PERTAHANKAN akun Super Admin
    const usersSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
    const userRows = sheetToObjects_(usersSheet);
    let deletedCoordinatorCount = 0;
    for (let u = userRows.length - 1; u >= 0; u--) {
      const rowRole = normalizeUserRole_(userRows[u].role);
      const isActiveActor = String(userRows[u].user_id || '') === String(session.user_id || '');
      if (rowRole !== 'Super Admin' && !isActiveActor) {
        usersSheet.deleteRow(u + 2);
        deletedCoordinatorCount++;
      }
    }

    // 5. PERTAHANKAN seluruh tab Pengaturan (logo, banner, kategori sekolah kustom, preferensi tampilan, dll.)
    ensureSettingsSeeded_(ss, props);
    const nowIso = new Date().toISOString();
    const syncBy = session.nama_lengkap + ' (' + formatUserRoleLabel_(session.role, session.unit_sekolah) + ')';
    upsertSettingsBatch_(ss, [
      { key: 'last_sync_at', value: nowIso, keterangan: 'Reset Data Database oleh ' + session.nama_lengkap },
      { key: 'last_sync_by', value: syncBy, keterangan: 'Pengurus yang terakhir melakukan sinkronisasi' },
      { key: 'code_gs_version', value: CODE_GS_VERSION, keterangan: 'Versi backend Google Apps Script ALSTAR' }
    ]);

    return {
      ok: true,
      version: CODE_GS_VERSION,
      deletedAlumniCount: deletedAlumniCount,
      deletedInfoCount: deletedInfoCount,
      deletedCoordinatorCount: deletedCoordinatorCount,
      lastSyncAt: nowIso,
      lastSyncBy: syncBy,
      message: 'Reset Data Database selesai! Menghapus ' + deletedAlumniCount + ' alumni, ' + deletedInfoCount + ' agenda reuni, dan ' + deletedCoordinatorCount + ' akun Koordinator Alumni. Pengaturan tampilan & akun Super Admin tetap dipertahankan.'
    };
  } finally {
    lock.releaseLock();
  }
}

/* =========================================================================
 * NOTIFICATION HOOKS (FONNTE WHATSAPP GATEWAY & EMAIL)
 * ========================================================================= */

function sendFonnteNotification_(alumni, isUpdate) {
  const token = PropertiesService.getScriptProperties().getProperty('FONNTE_TOKEN');
  const waNumber = normalizePhone_(alumni.no_whatsapp);
  if (!token || !waNumber) return;

  const actionText = isUpdate ? 'pembaruan data' : 'pendaftaran';
  const pesan =
    'Salam Tarakanita! ✨\\n\\n' +
    'Terima kasih Kak *' + alumni.nama_lengkap + '* (' + (alumni.unit_sekolah || 'Sekolah Tarakanita') + ' · Angkatan ' + alumni.angkatan + ') ' +
    'telah melakukan ' + actionText + ' pada *ALSTAR (Alumni Sekolah Tarakanita)*.\\n\\n' +
    '• ID Alumni: ' + alumni.id_alumni + '\\n' +
    '• Domisili: ' + alumni.kota_domisili + '\\n' +
    '• Status: ' + alumni.status_aktivitas + '\\n\\n' +
    'Tuhan memberkati.';

  try {
    UrlFetchApp.fetch('https://api.fonnte.com/send', {
      method: 'post',
      headers: { Authorization: token },
      payload: { target: waNumber, message: pesan, countryCode: '62' },
      muteHttpExceptions: true
    });
  } catch (e) {
    Logger.log('Fonnte error: ' + e.message);
  }
}

function sendEmailNotification_(alumni, isUpdate, isForceDisabled) {
  if (isForceDisabled) {
    Logger.log('Pengiriman email dilewati karena parameter send_email bernilai false.');
    return;
  }
  const notifDisabled = PropertiesService.getScriptProperties().getProperty('DISABLE_EMAIL_NOTIF');
  if (notifDisabled === 'true') {
    Logger.log('Notifikasi email alumni dinonaktifkan oleh pengaturan Admin.');
    return;
  }
  if (!alumni.email) return;
  const subject = isUpdate
    ? '[ALSTAR] Konfirmasi Pembaruan Data Alumni — ' + alumni.nama_lengkap
    : '[ALSTAR] Selamat Datang di Jejaring Alumni Sekolah Yayasan Tarakanita';

  const body =
    'Salam Tarakanita,\\n\\n' +
    'Terima kasih Kak ' + alumni.nama_lengkap + ' (' + (alumni.unit_sekolah || 'Sekolah Tarakanita') + ' · Angkatan ' + alumni.angkatan + ') ' +
    'telah melengkapi data pada portal ALSTAR (Alumni Sekolah Tarakanita).\\n\\n' +
    'ID Alumni: ' + alumni.id_alumni + '\\n' +
    'Domisili: ' + alumni.kota_domisili + ', ' + alumni.negara_domisili + '\\n\\n' +
    'Hormat kami,\\nTim Humas & Pengurus Alumni Yayasan Tarakanita';

  try {
    MailApp.sendEmail(alumni.email, subject, body);
  } catch (e) {
    Logger.log('Email error: ' + e.message);
  }
}

function sendAdminConfirmationNotification_(alumni, adminName) {
  const fonnteToken = PropertiesService.getScriptProperties().getProperty('FONNTE_TOKEN');
  const waNumber = normalizePhone_(alumni.no_whatsapp);
  if (fonnteToken && waNumber) {
    const pesan =
      'Salam Tarakanita! ✨\\n\\n' +
      'Data profil Anda pada *ALSTAR (Alumni Sekolah Tarakanita)* telah *RESMI DIKONFIRMASI* oleh ' + (adminName || 'Admin Sekolah') + '.\\n' +
      '• ID Alumni: ' + alumni.id_alumni + '\\n' +
      '• Unit: ' + (alumni.unit_sekolah || 'Sekolah Tarakanita') + '\\n' +
      'Profil Anda kini aktif di Direktori Publik.';

    try {
      UrlFetchApp.fetch('https://api.fonnte.com/send', {
        method: 'post',
        headers: { Authorization: fonnteToken },
        payload: { target: waNumber, message: pesan, countryCode: '62' },
        muteHttpExceptions: true
      });
    } catch (e) {
      Logger.log('Fonnte confirm error: ' + e.message);
    }
  }

  if (alumni.email) {
    try {
      MailApp.sendEmail(
        alumni.email,
        '[ALSTAR] Data Alumni Anda Telah Terverifikasi',
        'Halo Kak ' + alumni.nama_lengkap + ', data Anda di ALSTAR — Alumni Sekolah Tarakanita (ID: ' + alumni.id_alumni + ') telah dikonfirmasi oleh ' + (adminName || 'Admin Tarakanita') + '.'
      );
    } catch (e) {
      Logger.log('Email confirm error: ' + e.message);
    }
  }
}

/* =========================================================================
 * HELPERS, SHORTLINK RESOLVER & SECURITY UTILITIES
 * ========================================================================= */

function resolveSpreadsheetId_(rawInput) {
  let target = String(rawInput || '').trim();
  if (!target) return '';

  const directMatch = target.match(/\\/spreadsheets\\/d\\/([a-zA-Z0-9-_]+)/);
  if (directMatch && directMatch[1]) return directMatch[1];
  if (target.indexOf('/') === -1 && target.indexOf('.') === -1 && target.length >= 20) {
    return target;
  }

  if (target.indexOf('http://') !== 0 && target.indexOf('https://') !== 0) {
    target = 'https://' + target;
  }

  let currentUrl = target;
  for (let hop = 0; hop < 5; hop++) {
    try {
      const resp = UrlFetchApp.fetch(currentUrl, {
        followRedirects: false,
        muteHttpExceptions: true
      });
      const headers = resp.getAllHeaders();
      const location = headers['Location'] || headers['location'];
      if (location) {
        currentUrl = String(location);
        const m = currentUrl.match(/\\/spreadsheets\\/d\\/([a-zA-Z0-9-_]+)/);
        if (m && m[1]) return m[1];
      } else {
        const bodyMatch = resp.getContentText().match(/\\/spreadsheets\\/d\\/([a-zA-Z0-9-_]+)/);
        if (bodyMatch && bodyMatch[1]) return bodyMatch[1];
        break;
      }
    } catch (e) {
      Logger.log('Resolve shortlink hop error: ' + e.message);
      break;
    }
  }
  return '';
}

function getSpreadsheet_() {
  const props = PropertiesService.getScriptProperties();

  const codeLink = String(SPREADSHEET_LINK || '').trim();
  if (codeLink) {
    const lastCodeLink = props.getProperty('CODE_SPREADSHEET_LINK') || '';
    let idFromCode = props.getProperty('SPREADSHEET_ID') || '';
    if (!idFromCode || codeLink !== lastCodeLink) {
      idFromCode = resolveSpreadsheetId_(codeLink);
      if (idFromCode) {
        props.setProperty('SPREADSHEET_ID', idFromCode);
        props.setProperty('SPREADSHEET_URL', codeLink);
        props.setProperty('CODE_SPREADSHEET_LINK', codeLink);
      }
    }
    if (idFromCode) {
      return SpreadsheetApp.openById(idFromCode);
    }
  }

  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) {
    props.setProperty('SPREADSHEET_ID', active.getId());
    props.setProperty('SPREADSHEET_URL', active.getUrl());
    return active;
  }

  let id = props.getProperty('SPREADSHEET_ID') || '';
  if (!id) {
    const linkCandidate = props.getProperty('SPREADSHEET_URL') || '';
    if (linkCandidate) {
      id = resolveSpreadsheetId_(linkCandidate);
      if (id) {
        props.setProperty('SPREADSHEET_ID', id);
      }
    }
  }
  if (id) {
    return SpreadsheetApp.openById(id);
  }

  throw new Error(
    'Spreadsheet belum terhubung di Google Apps Script. Buat script ini dari menu Extensions > Apps Script di dalam Google Sheets lalu jalankan setupInitialDatabase(), atau isi link Spreadsheet di konstanta SPREADSHEET_LINK pada baris atas Code.gs.'
  );
}

function getSheetHeaders_(sheet, defaultHeaders) {
  if (!sheet || sheet.getLastRow() === 0) return defaultHeaders;
  const lastCol = sheet.getLastColumn();
  if (lastCol <= 0) return defaultHeaders;
  const raw = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) {
    return String(h || '').trim();
  });
  while (raw.length > 0 && raw[raw.length - 1] === '') {
    raw.pop();
  }
  return raw.length > 0 ? raw : defaultHeaders;
}

function ensureSheetWithHeaders_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#0A2463').setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
    if (name === SHEET_NAMES.ALUMNI) {
      const phoneCol = headers.indexOf('no_whatsapp') + 1;
      if (phoneCol > 0) {
        sheet.getRange(2, phoneCol, 1000, 1).setNumberFormat('@');
      }
    }
  } else {
    const existingHeaders = getSheetHeaders_(sheet, headers);
    const missing = headers.filter(function (h) {
      return existingHeaders.indexOf(h) === -1;
    });
    if (missing.length > 0) {
      const startCol = existingHeaders.length + 1;
      sheet.getRange(1, startCol, 1, missing.length)
        .setValues([missing])
        .setFontWeight('bold')
        .setBackground('#0A2463')
        .setFontColor('#FFFFFF');
    }
  }
  return sheet;
}

function sheetToObjects_(sheet) {
  if (!sheet || sheet.getLastRow() <= 1) return [];
  const data = sheet.getDataRange().getValues();
  const headers = data[0].map(function (h) { return String(h || '').trim(); });
  const tz = Session.getScriptTimeZone() || 'Asia/Jakarta';
  const result = [];
  for (let i = 1; i < data.length; i++) {
    const obj = {};
    let hasAnyValue = false;
    for (let j = 0; j < headers.length; j++) {
      const key = headers[j];
      if (!key) continue;
      let val = data[i][j];
      if (val !== '' && val !== null && val !== undefined) hasAnyValue = true;
      if (val instanceof Date) {
        if (key === 'tanggal_lahir' || key === 'tanggal_acara') {
          val = Utilities.formatDate(val, tz, 'yyyy-MM-dd');
        } else {
          val = val.toISOString();
        }
      } else if (key === 'no_whatsapp' && val !== '' && val !== null && val !== undefined) {
        let strWa = String(val).trim();
        if (/^8[0-9]{7,}$/.test(strWa)) {
          strWa = '0' + strWa;
        }
        val = strWa;
      }
      obj[key] = val;
    }
    if (hasAnyValue) result.push(obj);
  }
  return result;
}

function preservePhoneInput_(phone) {
  const raw = String(phone || '').trim();
  const digits = raw.replace(/[^0-9]/g, '');
  return digits || raw;
}

function normalizePhone_(phone) {
  let digits = String(phone || '').replace(/\\D/g, '');
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  } else if (digits.startsWith('8')) {
    digits = '62' + digits;
  }
  return digits;
}

function hashPassword_(plain) {
  const salt = PropertiesService.getScriptProperties().getProperty('PASSWORD_SALT') || 'TARKI_SALT_2026';
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + ':' + plain);
  return bytes.map(function (b) {
    const v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

function issueToken_(claims) {
  const secret = PropertiesService.getScriptProperties().getProperty('AUTH_SECRET') || 'TARKI_SECRET_CHANGE_ME';
  const payload = Object.assign({}, claims, { exp: Date.now() + (1000 * 60 * 60 * 12) });
  const encoded = Utilities.base64EncodeWebSafe(JSON.stringify(payload));
  const sigBytes = Utilities.computeHmacSha256Signature(encoded, secret);
  const sig = Utilities.base64EncodeWebSafe(sigBytes);
  return encoded + '.' + sig;
}

function verifyToken_(token) {
  if (!token || token.indexOf('.') === -1) {
    throw new Error('Sesi tidak valid. Silakan login ulang.');
  }
  const parts = token.split('.');
  const encoded = parts[0];
  const sig = parts[1];
  const secret = PropertiesService.getScriptProperties().getProperty('AUTH_SECRET') || 'TARKI_SECRET_CHANGE_ME';
  const expectedSig = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(encoded, secret));

  if (sig !== expectedSig) {
    throw new Error('Tanda tangan sesi tidak valid.');
  }
  const claims = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(encoded)).getDataAsString());
  if (Date.now() > claims.exp) {
    throw new Error('Sesi berakhir. Silakan login kembali.');
  }
  claims.role = normalizeUserRole_(claims.role);
  return claims;
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
`;
}

export const CODE_GS_SOURCE = buildCodeGsSource();
