import * as XLSX from 'xlsx';
import { getStoredBranding } from '../context/BrandingContext';
import { SHEETS_BLUEPRINT } from '../data/appsScriptBlueprint';
import {
  getAllSchoolUnits,
  getAlumniLayoutModeLocal,
  getAlumniSortLocal,
  getAlumniToolsMinimizedLocal,
  getAlumniViewModeLocal,
  getAutoSyncEnabled,
  getBlueprintLayoutModeLocal,
  getChartsMinimizedLocal,
  getCodeGsMinimizedLocal,
  getCustomSchoolUnits,
  getDirektoriGroupByUnit,
  getEmailNotifEnabled,
  getGasUrl,
  getMinimizedSheetTabsLocal,
  getPdfExportColumns,
  getSheetsBlueprintMinimizedLocal,
  getSpreadsheetUrl,
  getThemeModeLocal,
  getUsersLayoutModeLocal,
  getUsersSortLocal,
  getUsersViewModeLocal,
  normalizePhone,
} from '../services/alumniService';
import { AlumniRecord, DEFAULT_AGENDA_CATEGORIES } from '../types/alumni';

export function downloadDatabaseTemplateXlsx(
  spreadsheetUrlOverride?: string,
  gasUrlOverride?: string
): void {
  const wb = XLSX.utils.book_new();
  const nowIso = new Date().toISOString();

  SHEETS_BLUEPRINT.forEach((sheet) => {
    const headers = sheet.columns.map((c) => c.name);
    const rows: (string | number)[][] = [headers];

    if (sheet.tabName === 'Kategori_Agenda') {
      DEFAULT_AGENDA_CATEGORIES.forEach((cat, idx) => {
        rows.push([
          `CAT-STD-${String(idx + 1).padStart(2, '0')}`,
          cat,
          'Standar',
          'Sistem',
          nowIso,
          'Disetujui',
        ]);
      });
    } else if (sheet.tabName === 'Pengaturan') {
      const branding = getStoredBranding();
      const minTabsList = Object.entries(getMinimizedSheetTabsLocal())
        .filter(([, v]) => Boolean(v))
        .map(([k]) => k)
        .join(',');
      const alumniSort = getAlumniSortLocal();
      const usersSort = getUsersSortLocal();
      rows.push(
        ['app_name', branding.appName, 'Judul utama aplikasi di header & dokumen', nowIso],
        ['app_tagline', branding.appTagline, 'Tagline resmi aplikasi di bawah logo', nowIso],
        ['app_creator', branding.appCreator, 'Nama pembuat / pengembang resmi aplikasi', nowIso],
        ['app_logo_url', branding.logoUrl, 'URL atau data gambar logo aplikasi', nowIso],
        ['app_banner_url', branding.bannerUrl, 'URL atau data gambar banner utama Beranda', nowIso],
        [
          'pdf_export_columns',
          getPdfExportColumns().join(','),
          'Daftar kolom bawaan ekspor Laporan PDF A4',
          nowIso,
        ],
        [
          'email_notif_enabled',
          getEmailNotifEnabled() ? 'true' : 'false',
          'Notifikasi email otomatis saat alumni baru mendaftar',
          nowIso,
        ],
        [
          'auto_sync_10m',
          getAutoSyncEnabled() ? 'true' : 'false',
          'Auto-Kirim data ke database setiap 10 menit pada Dashboard Admin',
          nowIso,
        ],
        [
          'theme_mode',
          getThemeModeLocal(),
          'Tema tampilan default aplikasi (light / dark)',
          nowIso,
        ],
        [
          'default_direktori_view',
          getDirektoriGroupByUnit() ? 'grouped' : 'list',
          'Mode tampilan Direktori Publik (grouped / list)',
          nowIso,
        ],
        [
          'sheets_blueprint_minimized',
          getSheetsBlueprintMinimizedLocal() ? 'true' : 'false',
          'Status minimize bagian Struktur 5 Tab Google Sheets di tab Database',
          nowIso,
        ],
        [
          'code_gs_minimized',
          getCodeGsMinimizedLocal() ? 'true' : 'false',
          'Status minimize panel Google Apps Script (Code.gs) Lengkap di tab Database',
          nowIso,
        ],
        [
          'alumni_tools_minimized',
          getAlumniToolsMinimizedLocal() ? 'true' : 'false',
          'Status minimize panel Ekspor, Upload Massal & Koordinator di tab Data Alumni',
          nowIso,
        ],
        [
          'minimized_sheet_tabs',
          minTabsList,
          'Daftar nama tab pada Struktur 5 Tab Google Sheets yang diminimize',
          nowIso,
        ],
        [
          'alumni_sort_key',
          alumniSort.key,
          'Kolom pengurutan default tabel Data Alumni',
          nowIso,
        ],
        [
          'alumni_sort_dir',
          alumniSort.dir,
          'Arah pengurutan default tabel Data Alumni (asc / desc)',
          nowIso,
        ],
        [
          'alumni_view_mode',
          getAlumniViewModeLocal(),
          'Mode pengelompokan Data Alumni (grouped per Unit Sekolah / table)',
          nowIso,
        ],
        [
          'alumni_layout_mode',
          getAlumniLayoutModeLocal(),
          'Bentuk tampilan Data Alumni (table / card)',
          nowIso,
        ],
        [
          'users_sort_key',
          usersSort.key,
          'Kolom pengurutan default tabel Akun Pengguna',
          nowIso,
        ],
        [
          'users_sort_dir',
          usersSort.dir,
          'Arah pengurutan default tabel Akun Pengguna (asc / desc)',
          nowIso,
        ],
        [
          'users_view_mode',
          getUsersViewModeLocal(),
          'Mode pengelompokan Manajemen Akun PIC (grouped per Unit Sekolah / table)',
          nowIso,
        ],
        [
          'users_layout_mode',
          getUsersLayoutModeLocal(),
          'Bentuk tampilan Manajemen Akun PIC (table / card)',
          nowIso,
        ],
        [
          'blueprint_layout_mode',
          getBlueprintLayoutModeLocal(),
          'Bentuk tampilan tabel Struktur 5 Tab Google Sheets (table / card)',
          nowIso,
        ],
        [
          'spreadsheet_url',
          (spreadsheetUrlOverride || '').trim() || getSpreadsheetUrl(),
          'Tautan Google Spreadsheet database aktif',
          nowIso,
        ],
        [
          'gas_web_app_url',
          (gasUrlOverride || '').trim() || getGasUrl(),
          'Link Web App Google Apps Script (/exec atau shortlink)',
          nowIso,
        ],
        [
          'custom_school_units',
          JSON.stringify(getCustomSchoolUnits()),
          'Daftar kategori unit sekolah tambahan (JSON array)',
          nowIso,
        ],
        [
          'charts_minimized',
          JSON.stringify(getChartsMinimizedLocal()),
          'Status minimize masing-masing grafik pada Data Alumni (JSON)',
          nowIso,
        ],
        ['code_gs_version', '2.34.0', 'Versi skrip backend Google Apps Script aktif', nowIso],
        ['last_sync_at', '', 'Waktu sinkronisasi database terakhir (ISO)', nowIso],
        ['last_sync_by', '', 'Nama pengurus terakhir yang menyinkronkan database', nowIso]
      );
    }

    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, sheet.tabName);
  });

  XLSX.writeFile(wb, 'Database_Alumni_Sekolah_Tarakanita.xlsx');
}

export function downloadExcelTemplate(): void {
  const wb = XLSX.utils.book_new();

  // 1. Sheet Utama: Data_Alumni
  const templateRows = [
    {
      nama_lengkap: 'Ignatius Pratama Wijaya',
      unit_sekolah: 'SMA Tarakanita Citra Raya',
      angkatan: 1,
      tahun_lulus: 2005,
      jenis_kelamin: 'Laki-laki',
      no_whatsapp: '081290011223',
      email: 'tama.wijaya@alumni-tarki.id',
      kota_domisili: 'Jakarta Selatan',
      jurusan_sma: 'IPA',
      status_studi: 'S1',
      nama_kampus: 'Universitas Indonesia',
      fakultas_prodi: 'FT - Teknik Industri',
      jalur_masuk: 'SNBT',
      status_aktivitas: 'Bekerja',
      bidang_industri: 'Teknologi Informasi',
      jabatan_posisi: 'Software Engineer',
      nama_perusahaan: 'PT Nusantara Digital',
      waktu_tunggu_kerja: '< 3 bulan',
      kesan_pesan: 'Nilai Cc5 selalu menjadi kompas hidup.',
      bersedia_mentor: 'Ya',
      status_verifikasi: 'Terverifikasi',
    },
    {
      nama_lengkap: 'Maria Angela Kusuma',
      unit_sekolah: 'SMA Tarakanita 1 Jakarta',
      angkatan: 5,
      tahun_lulus: 2010,
      jenis_kelamin: 'Perempuan',
      no_whatsapp: '081388877665',
      email: 'maria.kusuma@alumni-tarki.id',
      kota_domisili: 'Tangerang',
      jurusan_sma: 'IPS',
      status_studi: 'S2',
      nama_kampus: 'Universitas Gadjah Mada',
      fakultas_prodi: 'FEB - Ilmu Ekonomi',
      jalur_masuk: 'SNBP',
      status_aktivitas: 'Bekerja',
      bidang_industri: 'Keuangan / Perbankan',
      jabatan_posisi: 'Senior Financial Analyst',
      nama_perusahaan: 'Bank Central Asia',
      waktu_tunggu_kerja: '3–6 bulan',
      kesan_pesan: 'Bangga menjadi bagian dari keluarga besar Tarakanita.',
      bersedia_mentor: 'Ya',
      status_verifikasi: 'Terverifikasi',
    },
  ];

  const wsAlumni = XLSX.utils.json_to_sheet(templateRows);

  wsAlumni['!cols'] = [
    { wch: 28 },
    { wch: 30 },
    { wch: 10 },
    { wch: 12 },
    { wch: 14 },
    { wch: 16 },
    { wch: 30 },
    { wch: 18 },
    { wch: 12 },
    { wch: 14 },
    { wch: 26 },
    { wch: 24 },
    { wch: 12 },
    { wch: 18 },
    { wch: 22 },
    { wch: 22 },
    { wch: 24 },
    { wch: 18 },
    { wch: 35 },
    { wch: 16 },
    { wch: 18 },
  ];

  XLSX.utils.book_append_sheet(wb, wsAlumni, 'Data_Alumni');

  // 2. Sheet Referensi: Daftar Unit Sekolah Resmi
  const unitRows = getAllSchoolUnits().map((unit, idx) => ({
    No: idx + 1,
    'Nama Unit Sekolah Resmi Yayasan Tarakanita': unit,
    Keterangan: 'Salin persis teks ini ke kolom unit_sekolah',
  }));
  const wsUnits = XLSX.utils.json_to_sheet(unitRows);
  wsUnits['!cols'] = [{ wch: 6 }, { wch: 36 }, { wch: 45 }];
  XLSX.utils.book_append_sheet(wb, wsUnits, 'Referensi_Unit_Sekolah');

  // 3. Sheet Petunjuk Pengisian
  const instructions = [
    { No: 1, Kolom: 'nama_lengkap', Wajib: 'YA', 'Keterangan & Aturan Pengisian': 'Nama lengkap alumni saat sekolah.' },
    { No: 2, Kolom: 'unit_sekolah', Wajib: 'YA', 'Keterangan & Aturan Pengisian': 'Harus sama persis dengan daftar pada tab "Referensi_Unit_Sekolah".' },
    { No: 3, Kolom: 'angkatan', Wajib: 'YA', 'Keterangan & Aturan Pengisian': 'Angka bulat 1 s.d. 22 atau terbaru.' },
    { No: 4, Kolom: 'tahun_lulus', Wajib: 'YA', 'Keterangan & Aturan Pengisian': 'Tahun kelulusan (mis. 2005).' },
    { No: 5, Kolom: 'jenis_kelamin', Wajib: 'Tidak', 'Keterangan & Aturan Pengisian': 'Laki-laki / Perempuan' },
    { No: 6, Kolom: 'no_whatsapp', Wajib: 'YA', 'Keterangan & Aturan Pengisian': 'Nomor WhatsApp aktif (mis. 081290011223).' },
    { No: 7, Kolom: 'email', Wajib: 'YA', 'Keterangan & Aturan Pengisian': 'Alamat email aktif (unik, tidak boleh kembar).' },
    { No: 8, Kolom: 'kota_domisili', Wajib: 'Tidak', 'Keterangan & Aturan Pengisian': 'Kota tempat tinggal saat ini.' },
    { No: 9, Kolom: 'status_studi', Wajib: 'Tidak', 'Keterangan & Aturan Pengisian': 'Tidak Kuliah / D3 / S1 / S2 / S3' },
    { No: 10, Kolom: 'status_aktivitas', Wajib: 'Tidak', 'Keterangan & Aturan Pengisian': 'Bekerja / Wirausaha / Studi Lanjut / Ibu Rumah Tangga / Mencari Kerja' },
    { No: 11, Kolom: 'bersedia_mentor', Wajib: 'Tidak', 'Keterangan & Aturan Pengisian': 'Ya / Belum Saat Ini' },
    { No: 12, Kolom: 'status_verifikasi', Wajib: 'Tidak', 'Keterangan & Aturan Pengisian': 'Terverifikasi / Menunggu Verifikasi' },
  ];
  const wsInst = XLSX.utils.json_to_sheet(instructions);
  wsInst['!cols'] = [{ wch: 6 }, { wch: 22 }, { wch: 10 }, { wch: 60 }];
  XLSX.utils.book_append_sheet(wb, wsInst, 'Petunjuk_Pengisian');

  XLSX.writeFile(wb, 'Template_Upload_Alumni_JEJAK_TARKI.xlsx');
}

export interface ExcelImportResult {
  importedRecords: AlumniRecord[];
  addedCount: number;
  duplicateCount: number;
  errors: string[];
}

export async function parseAlumniExcelFile(file: File): Promise<ExcelImportResult> {
  const dataBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(dataBuffer, { type: 'array' });

  const sheetName = workbook.SheetNames.includes('Data_Alumni')
    ? 'Data_Alumni'
    : workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  const rawJson = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });

  if (!rawJson || rawJson.length === 0) {
    throw new Error('File Excel tidak berisi baris data pada sheet utama.');
  }

  const importedRecords: AlumniRecord[] = [];
  const errors: string[] = [];
  let duplicateCount = 0;

  const seenEmails = new Set<string>();
  const seenPhones = new Set<string>();

  const validUnits = getAllSchoolUnits();
  const unitLowerMap = new Map(validUnits.map((u) => [u.toLowerCase(), u]));

  rawJson.forEach((row, index) => {
    const rowNum = index + 2;
    const nama_lengkap = String(row.nama_lengkap || row['Nama Lengkap'] || '').trim();
    const angkatanNum = Number(row.angkatan || row['Angkatan'] || 0);
    const email = String(row.email || row['Email'] || '').toLowerCase().trim();
    const no_whatsapp = String(row.no_whatsapp || row['No WhatsApp'] || row['WhatsApp'] || '').trim();

    if (!nama_lengkap) {
      errors.push(`Baris ${rowNum}: Nama lengkap kosong, dilewati.`);
      return;
    }
    if (!angkatanNum || isNaN(angkatanNum)) {
      errors.push(`Baris ${rowNum} (${nama_lengkap}): Angkatan tidak valid (${row.angkatan}), dilewati.`);
      return;
    }
    if (!email && !no_whatsapp) {
      errors.push(`Baris ${rowNum} (${nama_lengkap}): Harus menyertakan setidaknya Email atau Nomor WhatsApp.`);
      return;
    }

    const normEmail = email;
    const normPhone = normalizePhone(no_whatsapp);
    if ((normEmail && seenEmails.has(normEmail)) || (normPhone.length >= 8 && seenPhones.has(normPhone))) {
      duplicateCount++;
      return;
    }
    if (normEmail) seenEmails.add(normEmail);
    if (normPhone.length >= 8) seenPhones.add(normPhone);

    const rawUnit = String(row.unit_sekolah || row['Unit Sekolah'] || '').trim();
    const matchedUnit = rawUnit ? unitLowerMap.get(rawUnit.toLowerCase()) : undefined;
    const unit_sekolah: AlumniRecord['unit_sekolah'] =
      matchedUnit || 'SMA Tarakanita Citra Raya';

    const id_alumni = `TRK-${row.tahun_lulus || '2026'}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const nowIso = new Date().toISOString();

    const record: AlumniRecord = {
      id_alumni,
      unit_sekolah,
      nama_lengkap,
      nama_panggilan: String(row.nama_panggilan || row['Nama Panggilan'] || nama_lengkap.split(' ')[0]),
      jenis_kelamin: String(row.jenis_kelamin || row['Jenis Kelamin'] || 'Laki-laki') as AlumniRecord['jenis_kelamin'],
      tempat_lahir: String(row.tempat_lahir || row['Tempat Lahir'] || ''),
      tanggal_lahir: String(row.tanggal_lahir || row['Tanggal Lahir'] || '1990-01-01'),
      angkatan: angkatanNum,
      tahun_lulus: Number(row.tahun_lulus || row['Tahun Lulus'] || (2026 - angkatanNum)),
      jurusan_sma: (String(row.jurusan_sma || row['Jurusan SMA'] || 'IPA') as AlumniRecord['jurusan_sma']),
      no_whatsapp: no_whatsapp || '081200000000',
      email: email || `alumni.${id_alumni.toLowerCase()}@tarakanita.sch.id`,
      alamat_lengkap: String(row.alamat_lengkap || row['Alamat Lengkap'] || ''),
      kota_domisili: String(row.kota_domisili || row['Kota Domisili'] || 'Jakarta'),
      negara_domisili: String(row.negara_domisili || row['Negara Domisili'] || 'Indonesia'),
      privasi_kontak: (String(row.privasi_kontak || row['Privasi Kontak'] || 'Tampilkan ke Alumni') as AlumniRecord['privasi_kontak']),
      linkedin_url: String(row.linkedin_url || row['LinkedIn URL'] || ''),
      instagram_handle: String(row.instagram_handle || row['Instagram'] || ''),
      foto_url: String(row.foto_url || row['Foto URL'] || ''),
      status_studi: (String(row.status_studi || row['Status Studi'] || 'S1') as AlumniRecord['status_studi']),
      nama_kampus: String(row.nama_kampus || row['Nama Kampus'] || ''),
      fakultas_prodi: String(row.fakultas_prodi || row['Fakultas Prodi'] || ''),
      jalur_masuk: (String(row.jalur_masuk || row['Jalur Masuk'] || 'SNBT') as AlumniRecord['jalur_masuk']),
      status_aktivitas: (String(row.status_aktivitas || row['Status Aktivitas'] || 'Bekerja') as AlumniRecord['status_aktivitas']),
      bidang_industri: String(row.bidang_industri || row['Bidang Industri'] || ''),
      jabatan_posisi: String(row.jabatan_posisi || row['Jabatan Posisi'] || ''),
      nama_perusahaan: String(row.nama_perusahaan || row['Nama Perusahaan'] || ''),
      waktu_tunggu_kerja: (String(row.waktu_tunggu_kerja || row['Waktu Tunggu Kerja'] || '< 3 bulan') as AlumniRecord['waktu_tunggu_kerja']),
      kesan_pesan: String(row.kesan_pesan || row['Kesan Pesan'] || ''),
      bersedia_mentor: (String(row.bersedia_mentor || row['Bersedia Mentor'] || 'Ya') as AlumniRecord['bersedia_mentor']),
      status_verifikasi: (String(row.status_verifikasi || row['Status Verifikasi'] || 'Terverifikasi') as AlumniRecord['status_verifikasi']),
      updated_at: nowIso,
    };

    importedRecords.push(record);
  });

  return {
    importedRecords,
    addedCount: importedRecords.length,
    duplicateCount,
    errors,
  };
}
