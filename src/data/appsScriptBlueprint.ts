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
      'Tabel akun pengurus untuk otentikasi RBAC: Super Admin (default: Administrator / admin@tarakanita.sch.id) dan Koordinator Angkatan (PIC).',
    columns: [
      { col: 'A', name: 'user_id', type: 'String (PK)', example: 'USR-001', note: 'ID pengguna' },
      { col: 'B', name: 'nama_lengkap', type: 'String', example: 'Administrator', note: 'Nama pengelola' },
      { col: 'C', name: 'email', type: 'String', example: 'admin@tarakanita.sch.id', note: 'Username / Email login' },
      { col: 'D', name: 'password', type: 'String', example: '@Admin123456', note: 'Sandi terlihat di Panel Admin' },
      { col: 'E', name: 'password_hash', type: 'SHA-256', example: 'Otomatis oleh Code.gs', note: 'Hash keamanan SHA-256' },
      { col: 'F', name: 'role', type: 'Enum', example: 'Super Admin', note: 'Super Admin / Koordinator Angkatan' },
      { col: 'G', name: 'angkatan_pic', type: 'String', example: 'ALL / 1 / 12', note: 'Pembatas akses data' },
      { col: 'H', name: 'status_akun', type: 'Enum', example: 'Aktif', note: 'Aktif / Nonaktif' },
      { col: 'I', name: 'last_login', type: 'ISO Date', example: '2026-12-08T08:00:00Z', note: 'Login terakhir' },
    ],
  },
  {
    tabName: 'Info_Reuni',
    description:
      'Papan informasi resmi sekolah/yayasan dan agenda reuni/jejaring karier lintas angkatan maupun unit Tarakanita.',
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
  const embeddedLink = escapeSingleQuotedJs((customSpreadsheetLink || '').trim());

  return `/**
 * JEJAK TARKI — Google Apps Script Backend API (Web App)
 * Jaringan Sekolah Yayasan Tarakanita
 *
 * Catatan : File ini SUDAH LENGKAP dan siap ditempel ke Apps Script.
 *
 * CARA MENGHUBUNGKAN DATABASE SPREADSHEET & DEPLOY WEB APP:
 * - Langkah 1: Buka Google Spreadsheet database Anda > klik Extensions > Apps Script, tempel seluruh script ini.
 * - Langkah 2: Pilih fungsi "setupInitialDatabase" di toolbar atas lalu klik "Run" SEKALI untuk membuat
 *   3 tab (Data_Alumni, Users, Info_Reuni), mengunci link DB, memberi izin akses Google Sheets, dan membuat
 *   akun Super Admin otomatis (admin@tarakanita.sch.id | @Admin123456).
 * - Langkah 3: Klik Deploy > New deployment > pilih type "Web App".
 *   Setel: Execute as = "Me", Who has access = "Anyone" (Siapa saja), lalu salin URL Web App (/exec).
 *   (Catatan: Jika deploy menggunakan akun Google Workspace sekolah/institusi terkena HTTP 401,
 *   gunakan akun @gmail.com pribadi untuk membuat/deploy script agar akses publik Anyone tidak diblokir.)
 * - Opsional (Standalone): Isi konstanta SPREADSHEET_LINK di bawah hanya jika script tidak dibuat dari dalam Sheets.
 */

const CODE_GS_VERSION = '2.9.0';
const CODE_GS_RELEASE_DATE = '2026-12-08';

// Kosongkan jika script dibuka dari menu Extensions > Apps Script di dalam Google Sheets Anda.
// Isi hanya jika Anda membuat project Apps Script secara terpisah (standalone):
const SPREADSHEET_LINK = '${embeddedLink}';

const SHEET_NAMES = {
  ALUMNI: 'Data_Alumni',
  USERS: 'Users',
  INFO: 'Info_Reuni',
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
  'role', 'angkatan_pic', 'status_akun', 'last_login'
];

const INFO_HEADERS = [
  'info_id', 'judul', 'kategori', 'target_angkatan',
  'tanggal_acara', 'waktu_lokasi', 'ringkasan',
  'kontak_panitia', 'dibuat_oleh', 'created_at'
];

function ensureDefaultAdminRow_(usersSheet) {
  if (!usersSheet) return;
  const defaultEmail = 'admin@tarakanita.sch.id';
  const defaultPass = '@Admin123456';
  const defaultPassHash = hashPassword_(defaultPass);
  const headers = getSheetHeaders_(usersSheet, USER_HEADERS);
  const rows = sheetToObjects_(usersSheet);

  let adminIdx = -1;
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i].email || '').toLowerCase().trim() === defaultEmail) {
      adminIdx = i;
      break;
    }
  }

  if (adminIdx === -1) {
    const usedIds = {};
    for (let j = 0; j < rows.length; j++) {
      if (rows[j].user_id) usedIds[String(rows[j].user_id)] = true;
    }
    let userId = 'USR-001';
    if (usedIds[userId]) {
      let seq = rows.length + 1;
      while (usedIds['USR-' + String(seq).padStart(3, '0')]) {
        seq++;
      }
      userId = 'USR-' + String(seq).padStart(3, '0');
    }

    const rowObj = {
      user_id: userId,
      nama_lengkap: 'Administrator',
      email: defaultEmail,
      password: defaultPass,
      password_hash: defaultPassHash,
      role: 'Super Admin',
      angkatan_pic: 'ALL',
      status_akun: 'Aktif',
      last_login: new Date().toISOString()
    };
    usersSheet.appendRow(headers.map(function (h) {
      return rowObj[h] !== undefined ? rowObj[h] : '';
    }));
    return;
  }

  const existing = rows[adminIdx];
  const sheetRow = adminIdx + 2;
  const hasPlain = String(existing.password || '').trim() !== '';
  const hasHash = String(existing.password_hash || '').trim() !== '';

  const setCell = function (colName, value) {
    const colIdx = headers.indexOf(colName) + 1;
    if (colIdx > 0) {
      usersSheet.getRange(sheetRow, colIdx).setValue(value);
    }
  };

  if (!existing.user_id) setCell('user_id', 'USR-001');
  if (!existing.nama_lengkap) setCell('nama_lengkap', 'Administrator');
  if (existing.role !== 'Super Admin') setCell('role', 'Super Admin');
  if (String(existing.angkatan_pic || '') !== 'ALL') setCell('angkatan_pic', 'ALL');
  if (existing.status_akun !== 'Aktif') setCell('status_akun', 'Aktif');

  if (!hasPlain && !hasHash) {
    setCell('password', defaultPass);
    setCell('password_hash', defaultPassHash);
  } else if (!hasPlain && String(existing.password_hash || '').trim() === defaultPassHash) {
    setCell('password', defaultPass);
  } else if (hasPlain && !hasHash) {
    setCell('password_hash', hashPassword_(String(existing.password)));
  }
}

/**
 * Jalankan fungsi ini SEKALI dari editor Apps Script untuk membuat 3 tab,
 * mengunci tautan Spreadsheet ke Script Properties, & membuat akun Super Admin default.
 */
function setupInitialDatabase() {
  const ss = getSpreadsheet_();
  const props = PropertiesService.getScriptProperties();
  props.setProperty('SPREADSHEET_ID', ss.getId());
  props.setProperty('SPREADSHEET_URL', ss.getUrl());

  ensureSheetWithHeaders_(ss, SHEET_NAMES.ALUMNI, ALUMNI_HEADERS);
  const usersSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
  ensureSheetWithHeaders_(ss, SHEET_NAMES.INFO, INFO_HEADERS);
  ensureDefaultAdminRow_(usersSheet);
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'getPublicData';

    if (action === 'getVersion') {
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
        version: CODE_GS_VERSION,
        releaseDate: CODE_GS_RELEASE_DATE,
        spreadsheetId: ssId,
        spreadsheetUrl: ssUrl || SPREADSHEET_LINK || '',
        spreadsheetName: ssName
      });
    }

    if (action === 'getPublicData') {
      return jsonResponse_(handleGetPublicData_());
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
        return jsonResponse_(handleAdminSyncPush_(body.token, body.alumni || [], body.infoReuni || []));

      case 'adminSyncPull':
        return jsonResponse_(handleGetAdminDashboard_(body.token));

      case 'adminSetEmailNotif':
        return jsonResponse_(handleAdminSetEmailNotif_(body.token, body.enabled));

      case 'superAdminDeleteUser':
        return jsonResponse_(handleSuperAdminDeleteUser_(body.token, body.user_id));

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

function handleGetPublicData_() {
  const ss = getSpreadsheet_();
  const alumniSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.ALUMNI, ALUMNI_HEADERS);
  const usersSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
  const infoSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.INFO, INFO_HEADERS);
  ensureDefaultAdminRow_(usersSheet);

  const alumniRows = sheetToObjects_(alumniSheet);
  const infoRows = sheetToObjects_(infoSheet);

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

  return {
    ok: true,
    version: CODE_GS_VERSION,
    releaseDate: CODE_GS_RELEASE_DATE,
    spreadsheetName: ss.getName(),
    spreadsheetUrl: ss.getUrl(),
    alumni: publicAlumni,
    infoReuni: infoRows.reverse()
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
        : 'Pendaftaran alumni & Tracer Study berhasil disimpan dengan status "Menunggu Verifikasi". Admin Sekolah / Koordinator Angkatan akan mengonfirmasi data Anda sebelum diterbitkan di Direktori Resmi.'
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
  if (session.role !== 'Super Admin') {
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
  ensureSheetWithHeaders_(ss, SHEET_NAMES.INFO, INFO_HEADERS);
  ensureDefaultAdminRow_(usersSheet);

  return {
    ok: true,
    version: CODE_GS_VERSION,
    spreadsheetId: resolvedId,
    spreadsheetName: ss.getName(),
    spreadsheetUrl: ss.getUrl(),
    message: 'Database "' + ss.getName() + '" (ID: ' + resolvedId + ') berhasil ditautkan ke Google Apps Script, 3 tab siap, dan akun Administrator default tersedia!'
  };
}

function handleLogin_(email, password) {
  if (!email || !password) {
    return { ok: false, error: 'Email dan password wajib diisi.' };
  }

  const ss = getSpreadsheet_();
  const usersSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
  ensureDefaultAdminRow_(usersSheet);
  const users = sheetToObjects_(usersSheet);
  const headers = getSheetHeaders_(usersSheet, USER_HEADERS);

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
  const passPlainCol = headers.indexOf('password') + 1;
  if (passPlainCol > 0 && !user.password) {
    usersSheet.getRange(userIndex + 2, passPlainCol).setValue(String(password));
  }

  const token = issueToken_({
    user_id: user.user_id,
    email: user.email,
    nama_lengkap: user.nama_lengkap,
    role: user.role,
    angkatan_pic: String(user.angkatan_pic)
  });

  return {
    ok: true,
    version: CODE_GS_VERSION,
    token: token,
    user: {
      user_id: user.user_id,
      nama_lengkap: user.nama_lengkap,
      email: user.email,
      role: user.role,
      angkatan_pic: String(user.angkatan_pic)
    }
  };
}

function handleGetAdminDashboard_(token) {
  const session = verifyToken_(token);
  const ss = getSpreadsheet_();

  const alumniSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.ALUMNI, ALUMNI_HEADERS);
  const usersSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
  const infoSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.INFO, INFO_HEADERS);
  ensureDefaultAdminRow_(usersSheet);

  const allAlumni = sheetToObjects_(alumniSheet);
  const allInfo = sheetToObjects_(infoSheet);

  const isSuperAdmin = session.role === 'Super Admin';
  const filteredAlumni = isSuperAdmin
    ? allAlumni
    : allAlumni.filter(function (a) { return String(a.angkatan) === String(session.angkatan_pic); });

  const filteredInfo = isSuperAdmin
    ? allInfo
    : allInfo.filter(function (i) {
        return i.target_angkatan === 'Semua Angkatan' ||
               i.target_angkatan === 'Angkatan ' + session.angkatan_pic;
      });

  let usersList = [];
  if (isSuperAdmin) {
    const defaultPassHash = hashPassword_('@Admin123456');
    usersList = sheetToObjects_(usersSheet).map(function (u) {
      let plainPass = u.password !== undefined ? String(u.password) : '';
      if (!plainPass && String(u.email || '').toLowerCase().trim() === 'admin@tarakanita.sch.id' && String(u.password_hash || '') === defaultPassHash) {
        plainPass = '@Admin123456';
      }
      return {
        user_id: u.user_id,
        nama_lengkap: u.nama_lengkap,
        email: u.email,
        password: plainPass,
        role: u.role,
        angkatan_pic: String(u.angkatan_pic),
        status_akun: u.status_akun,
        last_login: u.last_login
      };
    });
  }

  const props = PropertiesService.getScriptProperties();
  const emailNotifEnabled = props.getProperty('DISABLE_EMAIL_NOTIF') !== 'true';

  return {
    ok: true,
    version: CODE_GS_VERSION,
    spreadsheetName: ss.getName(),
    spreadsheetUrl: ss.getUrl(),
    emailNotifEnabled: emailNotifEnabled,
    alumni: filteredAlumni,
    infoReuni: filteredInfo.reverse(),
    users: usersList
  };
}

function handleAdminUpdateAlumni_(token, payload) {
  const session = verifyToken_(token);
  const ss = getSpreadsheet_();
  const sheet = ss.getSheetByName(SHEET_NAMES.ALUMNI);
  const rows = sheetToObjects_(sheet);

  const idx = rows.findIndex(function (r) { return r.id_alumni === payload.id_alumni; });
  if (idx === -1) {
    return { ok: false, error: 'Data alumni tidak ditemukan.' };
  }

  const existing = rows[idx];
  if (session.role !== 'Super Admin' && String(existing.angkatan) !== String(session.angkatan_pic)) {
    return { ok: false, error: 'Akses ditolak: Anda hanya berwenang mengelola Angkatan ' + session.angkatan_pic };
  }

  const updated = Object.assign({}, existing, payload, {
    no_whatsapp: preservePhoneInput_(payload.no_whatsapp !== undefined ? payload.no_whatsapp : existing.no_whatsapp),
    updated_at: new Date().toISOString()
  });

  const rowArray = ALUMNI_HEADERS.map(function (h) { return updated[h] !== undefined ? updated[h] : ''; });
  const phoneColIndex = ALUMNI_HEADERS.indexOf('no_whatsapp') + 1;
  sheet.getRange(idx + 2, phoneColIndex).setNumberFormat('@');
  sheet.getRange(idx + 2, 1, 1, ALUMNI_HEADERS.length).setValues([rowArray]);

  if (existing.status_verifikasi !== 'Terverifikasi' && updated.status_verifikasi === 'Terverifikasi') {
    sendAdminConfirmationNotification_(updated, session.nama_lengkap);
  }

  return { ok: true, alumni: updated };
}

function handleAdminSaveInfoReuni_(token, payload) {
  const session = verifyToken_(token);
  const ss = getSpreadsheet_();
  const sheet = ss.getSheetByName(SHEET_NAMES.INFO);
  const rows = sheetToObjects_(sheet);

  const targetAngkatan = session.role === 'Super Admin'
    ? (payload.target_angkatan || 'Semua Angkatan')
    : ('Angkatan ' + session.angkatan_pic);

  const isEdit = Boolean(payload.info_id);
  const infoId = isEdit ? payload.info_id : ('INF-' + String(rows.length + 1).padStart(3, '0'));

  const record = {
    info_id: infoId,
    judul: payload.judul,
    kategori: payload.kategori || 'Reuni Angkatan',
    target_angkatan: targetAngkatan,
    tanggal_acara: payload.tanggal_acara || '',
    waktu_lokasi: payload.waktu_lokasi || '',
    ringkasan: payload.ringkasan || '',
    kontak_panitia: payload.kontak_panitia || '',
    dibuat_oleh: session.nama_lengkap,
    created_at: new Date().toISOString()
  };

  const rowArray = INFO_HEADERS.map(function (h) { return record[h] !== undefined ? record[h] : ''; });

  if (isEdit) {
    const idx = rows.findIndex(function (r) { return r.info_id === infoId; });
    if (idx !== -1) {
      if (session.role !== 'Super Admin' && rows[idx].target_angkatan !== 'Angkatan ' + session.angkatan_pic) {
        return { ok: false, error: 'Akses ditolak untuk mengubah pengumuman angkatan lain.' };
      }
      sheet.getRange(idx + 2, 1, 1, INFO_HEADERS.length).setValues([rowArray]);
    }
  } else {
    sheet.appendRow(rowArray);
  }

  return { ok: true, info: record };
}

function handleAdminDeleteInfoReuni_(token, infoId) {
  const session = verifyToken_(token);
  const ss = getSpreadsheet_();
  const sheet = ss.getSheetByName(SHEET_NAMES.INFO);
  const rows = sheetToObjects_(sheet);

  const idx = rows.findIndex(function (r) { return r.info_id === infoId; });
  if (idx === -1) return { ok: false, error: 'Pengumuman tidak ditemukan.' };

  if (session.role !== 'Super Admin' && rows[idx].target_angkatan !== 'Angkatan ' + session.angkatan_pic) {
    return { ok: false, error: 'Akses ditolak.' };
  }

  sheet.deleteRow(idx + 2);
  return { ok: true };
}

function handleSuperAdminSaveUser_(token, payload) {
  const session = verifyToken_(token);
  if (session.role !== 'Super Admin') {
    return { ok: false, error: 'Hanya Super Admin yang dapat mengelola akun pengguna.' };
  }

  const ss = getSpreadsheet_();
  const sheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
  const headers = getSheetHeaders_(sheet, USER_HEADERS);
  const rows = sheetToObjects_(sheet);

  const isEdit = Boolean(payload.user_id);
  const userId = isEdit ? payload.user_id : ('USR-' + String(rows.length + 1).padStart(3, '0'));

  if (isEdit) {
    const idx = rows.findIndex(function (u) { return u.user_id === userId; });
    if (idx === -1) return { ok: false, error: 'User tidak ditemukan.' };
    const existing = rows[idx];
    const nextPass = payload.password ? String(payload.password) : (existing.password || '');
    const updated = {
      user_id: userId,
      nama_lengkap: payload.nama_lengkap || existing.nama_lengkap,
      email: String(payload.email || existing.email).toLowerCase().trim(),
      password: nextPass,
      password_hash: payload.password ? hashPassword_(payload.password) : existing.password_hash,
      role: payload.role || existing.role,
      angkatan_pic: payload.role === 'Super Admin' ? 'ALL' : String(payload.angkatan_pic || existing.angkatan_pic),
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

    const plainPass = String(payload.password || 'Tarki2026!');
    const newObj = {
      user_id: userId,
      nama_lengkap: payload.nama_lengkap,
      email: String(payload.email).toLowerCase().trim(),
      password: plainPass,
      password_hash: hashPassword_(plainPass),
      role: payload.role || 'Koordinator Angkatan',
      angkatan_pic: payload.role === 'Super Admin' ? 'ALL' : String(payload.angkatan_pic || '1'),
      status_akun: payload.status_akun || 'Aktif',
      last_login: ''
    };
    sheet.appendRow(headers.map(function (h) { return newObj[h] !== undefined ? newObj[h] : ''; }));
    return { ok: true, user_id: userId };
  }
}

function handleSuperAdminResetPassword_(token, targetUserId, newPassword) {
  const session = verifyToken_(token);
  if (session.role !== 'Super Admin') {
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
  if (session.role !== 'Super Admin' && String(existing.angkatan) !== String(session.angkatan_pic)) {
    return { ok: false, error: 'Akses ditolak: Anda hanya berwenang menghapus data Angkatan ' + session.angkatan_pic };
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
      if (session.role !== 'Super Admin' && String(r.angkatan) !== String(session.angkatan_pic)) {
        continue;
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

  const cleanPatch = {};
  const allowedKeys = [
    'unit_sekolah', 'jurusan_sma', 'kota_domisili', 'negara_domisili',
    'status_verifikasi', 'status_studi', 'status_aktivitas', 'bersedia_mentor'
  ];
  for (let a = 0; a < allowedKeys.length; a++) {
    const key = allowedKeys[a];
    if (patch[key] !== undefined && String(patch[key]).trim() !== '') {
      cleanPatch[key] = patch[key];
    }
  }

  let updatedCount = 0;
  const nowIso = new Date().toISOString();
  for (let i = 0; i < rows.length; i++) {
    const existing = rows[i];
    if (!targetMap[existing.id_alumni]) continue;
    if (session.role !== 'Super Admin' && String(existing.angkatan) !== String(session.angkatan_pic)) {
      continue;
    }

    const updated = Object.assign({}, existing, cleanPatch, {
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

function handleAdminSyncPush_(token, incomingList, incomingInfoList) {
  const session = verifyToken_(token);
  const alumniInput = Array.isArray(incomingList) ? incomingList : [];
  const infoInput = Array.isArray(incomingInfoList) ? incomingInfoList : [];
  if (!alumniInput.length && !infoInput.length) {
    return { ok: true, syncedCount: 0, addedCount: 0, updatedCount: 0, infoSyncedCount: 0, message: 'Tidak ada data untuk dikirim.' };
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = getSpreadsheet_();
    const sheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.ALUMNI, ALUMNI_HEADERS);
    const headers = getSheetHeaders_(sheet, ALUMNI_HEADERS);
    const rows = sheetToObjects_(sheet);
    const phoneColIndex = headers.indexOf('no_whatsapp') + 1;

    const existingById = {};
    const existingByEmail = {};
    const existingByPhone = {};
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (r.id_alumni) existingById[String(r.id_alumni)] = i;
      const rEmail = String(r.email || '').toLowerCase().trim();
      if (rEmail) existingByEmail[rEmail] = i;
      const rPhone = normalizePhone_(String(r.no_whatsapp || ''));
      if (rPhone.length >= 8) existingByPhone[rPhone] = i;
    }

    let updatedCount = 0;
    let addedCount = 0;
    let nextAppendRow = Math.max(sheet.getLastRow(), rows.length + 1) + 1;
    let nextVirtualIdx = rows.length;
    const nowIso = new Date().toISOString();

    for (let j = 0; j < alumniInput.length; j++) {
      const item = alumniInput[j];
      if (!item || !item.nama_lengkap || !item.angkatan) continue;
      if (session.role !== 'Super Admin' && String(item.angkatan) !== String(session.angkatan_pic)) {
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
      const idAlumni = item.id_alumni || ('TRK-' + (item.tahun_lulus || '0000') + '-' + String(nextVirtualIdx + 1).padStart(3, '0'));
      const record = Object.assign({}, item, {
        id_alumni: idAlumni,
        unit_sekolah: item.unit_sekolah || 'SMA Tarakanita Citra Raya',
        no_whatsapp: cleanPhone,
        email: normEmail,
        updated_at: item.updated_at || nowIso
      });

      const rowArray = headers.map(function (h) { return record[h] !== undefined ? record[h] : ''; });

      if (targetRowIndex !== -1) {
        const sheetRow = targetRowIndex + 2;
        if (phoneColIndex > 0) sheet.getRange(sheetRow, phoneColIndex).setNumberFormat('@');
        sheet.getRange(sheetRow, 1, 1, headers.length).setValues([rowArray]);
        updatedCount++;
      } else {
        const sheetRow = nextAppendRow++;
        if (phoneColIndex > 0) sheet.getRange(sheetRow, phoneColIndex).setNumberFormat('@');
        sheet.getRange(sheetRow, 1, 1, headers.length).setValues([rowArray]);
        existingById[String(idAlumni)] = nextVirtualIdx;
        if (normEmail) existingByEmail[normEmail] = nextVirtualIdx;
        if (normPhone.length >= 8) existingByPhone[normPhone] = nextVirtualIdx;
        nextVirtualIdx++;
        addedCount++;
      }
    }

    let infoSyncedCount = 0;
    if (infoInput.length > 0) {
      const infoSheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.INFO, INFO_HEADERS);
      const infoHeaders = getSheetHeaders_(infoSheet, INFO_HEADERS);
      const infoRows = sheetToObjects_(infoSheet);
      const infoById = {};
      for (let m = 0; m < infoRows.length; m++) {
        if (infoRows[m].info_id) infoById[String(infoRows[m].info_id)] = m;
      }
      let nextInfoRow = Math.max(infoSheet.getLastRow(), infoRows.length + 1) + 1;
      for (let n = 0; n < infoInput.length; n++) {
        const inf = infoInput[n];
        if (!inf || !inf.judul) continue;
        if (session.role !== 'Super Admin' && inf.target_angkatan !== ('Angkatan ' + session.angkatan_pic)) {
          continue;
        }
        const infoId = inf.info_id || ('INF-' + String(infoRows.length + infoSyncedCount + 1).padStart(3, '0'));
        const infoRec = Object.assign({}, inf, {
          info_id: infoId,
          created_at: inf.created_at || nowIso
        });
        const infoRowArr = infoHeaders.map(function (h) { return infoRec[h] !== undefined ? infoRec[h] : ''; });
        if (infoById[String(infoId)] !== undefined) {
          const sRow = infoById[String(infoId)] + 2;
          infoSheet.getRange(sRow, 1, 1, infoHeaders.length).setValues([infoRowArr]);
        } else {
          const sRow = nextInfoRow++;
          infoSheet.getRange(sRow, 1, 1, infoHeaders.length).setValues([infoRowArr]);
          infoById[String(infoId)] = infoRows.length + infoSyncedCount;
        }
        infoSyncedCount++;
      }
    }

    return {
      ok: true,
      version: CODE_GS_VERSION,
      syncedCount: updatedCount + addedCount,
      updatedCount: updatedCount,
      addedCount: addedCount,
      infoSyncedCount: infoSyncedCount,
      message: 'Kirim data ke database berhasil! ' + (updatedCount + addedCount) + ' data alumni (' + addedCount + ' baru, ' + updatedCount + ' diperbarui)' + (infoSyncedCount > 0 ? ' & ' + infoSyncedCount + ' agenda reuni' : '') + ' tersinkronisasi.'
    };
  } finally {
    lock.releaseLock();
  }
}

function handleAdminSetEmailNotif_(token, enabled) {
  verifyToken_(token);
  const props = PropertiesService.getScriptProperties();
  props.setProperty('DISABLE_EMAIL_NOTIF', enabled ? 'false' : 'true');
  return {
    ok: true,
    enabled: Boolean(enabled),
    message: enabled
      ? 'Notifikasi email otomatis pendaftaran alumni baru telah DIAKTIFKAN.'
      : 'Notifikasi email otomatis pendaftaran alumni baru telah DINONAKTIFKAN.'
  };
}

function handleSuperAdminDeleteUser_(token, userId) {
  const session = verifyToken_(token);
  if (session.role !== 'Super Admin') {
    return { ok: false, error: 'Hanya Super Admin yang dapat menghapus akun pengguna.' };
  }

  const ss = getSpreadsheet_();
  const sheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.USERS, USER_HEADERS);
  const rows = sheetToObjects_(sheet);

  const idx = rows.findIndex(function (u) { return u.user_id === userId; });
  if (idx === -1) return { ok: false, error: 'User tidak ditemukan.' };

  const existing = rows[idx];
  if (String(existing.email || '').toLowerCase().trim() === 'admin@tarakanita.sch.id') {
    return { ok: false, error: 'Akun Administrator utama tidak dapat dihapus.' };
  }

  sheet.deleteRow(idx + 2);
  return { ok: true };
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
    'telah melakukan ' + actionText + ' pada *JEJAK TARKI*.\\n\\n' +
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
    ? '[JEJAK TARKI] Konfirmasi Pembaruan Data Alumni — ' + alumni.nama_lengkap
    : '[JEJAK TARKI] Selamat Datang di Jejaring Alumni Sekolah Yayasan Tarakanita';

  const body =
    'Salam Tarakanita,\\n\\n' +
    'Terima kasih Kak ' + alumni.nama_lengkap + ' (' + (alumni.unit_sekolah || 'Sekolah Tarakanita') + ' · Angkatan ' + alumni.angkatan + ') ' +
    'telah melengkapi data pada portal JEJAK TARKI.\\n\\n' +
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
      'Data profil Anda pada *JEJAK TARKI* telah *RESMI DIKONFIRMASI* oleh ' + (adminName || 'Admin Sekolah') + '.\\n' +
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
        '[JEJAK TARKI] Data Alumni Anda Telah Terverifikasi',
        'Halo Kak ' + alumni.nama_lengkap + ', data Anda di JEJAK TARKI (ID: ' + alumni.id_alumni + ') telah dikonfirmasi oleh ' + (adminName || 'Admin Tarakanita') + '.'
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

  // Cek langsung apakah sudah berupa URL Google Sheets atau ID mentah
  const directMatch = target.match(/\\/spreadsheets\\/d\\/([a-zA-Z0-9-_]+)/);
  if (directMatch && directMatch[1]) return directMatch[1];
  if (target.indexOf('/') === -1 && target.indexOf('.') === -1 && target.length >= 20) {
    return target;
  }

  // Jika menggunakan shortlink seperti s.id/..., bit.ly/..., dll., ikuti redirect hingga 5 kali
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

  // 1. Jika admin menulis SPREADSHEET_LINK secara manual di Code.gs (Standalone), ikuti link tersebut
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

  // 2. Jika script dibuka dari menu Extensions > Apps Script di dalam Google Sheets (Container-bound)
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) {
    props.setProperty('SPREADSHEET_ID', active.getId());
    props.setProperty('SPREADSHEET_URL', active.getUrl());
    return active;
  }

  // 3. Gunakan SPREADSHEET_ID atau SPREADSHEET_URL yang tersimpan di Script Properties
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
  return sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) {
    return String(h || '').trim();
  });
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
