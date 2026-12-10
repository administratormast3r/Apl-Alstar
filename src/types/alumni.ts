export type JenisKelamin = 'Laki-laki' | 'Perempuan';
export type JurusanSMA = 'IPA' | 'IPS' | 'Bahasa' | 'Kurikulum Merdeka';
export type PrivasiKontak = 'Tampilkan ke Alumni' | 'Hanya Admin Sekolah';
export type StatusStudi = 'Tidak Kuliah' | 'D3' | 'S1' | 'S2' | 'S3';
export type JalurMasuk = 'SNBP' | 'SNBT' | 'Mandiri' | 'Beasiswa' | 'Kedinasan' | '-';
export type StatusAktivitas =
  | 'Bekerja'
  | 'Wirausaha'
  | 'Studi Lanjut'
  | 'Ibu Rumah Tangga'
  | 'Mencari Kerja'
  | 'Pensiun';
export type WaktuTungguKerja =
  | '< 3 bulan'
  | '3–6 bulan'
  | '> 6 bulan'
  | 'Setelah lulus kuliah'
  | '-';
export type StatusVerifikasi = 'Terverifikasi' | 'Menunggu Verifikasi';

export interface AlumniRecord {
  id_alumni: string;
  unit_sekolah: string;
  nama_lengkap: string;
  nama_panggilan: string;
  jenis_kelamin: JenisKelamin;
  tempat_lahir: string;
  tanggal_lahir: string;
  angkatan: number;
  tahun_lulus: number;
  jurusan_sma: JurusanSMA;
  no_whatsapp: string;
  email: string;
  alamat_lengkap: string;
  kota_domisili: string;
  negara_domisili: string;
  privasi_kontak: PrivasiKontak;
  linkedin_url?: string;
  instagram_handle?: string;
  foto_url?: string;
  status_studi: StatusStudi;
  nama_kampus: string;
  fakultas_prodi: string;
  jalur_masuk: JalurMasuk;
  status_aktivitas: StatusAktivitas;
  bidang_industri: string;
  jabatan_posisi: string;
  nama_perusahaan: string;
  waktu_tunggu_kerja: WaktuTungguKerja;
  kesan_pesan: string;
  bersedia_mentor: 'Ya' | 'Belum Saat Ini';
  status_verifikasi: StatusVerifikasi;
  updated_at: string;
}

export type UserRole = 'Super Admin' | 'Koordinator Alumni';

export function normalizeUserRole(role?: string): UserRole {
  const clean = String(role || '').replace(/\s+/g, ' ').trim();
  if (clean.toLowerCase() === 'super admin') return 'Super Admin';
  return 'Koordinator Alumni';
}

export function formatUserRoleLabel(role?: string, unitSekolah?: string): string {
  const normalized = normalizeUserRole(role);
  if (normalized === 'Super Admin') return 'Super Admin';
  const unit = String(unitSekolah || '').replace(/\s+/g, ' ').trim();
  const lower = unit.toLowerCase();
  if (unit && lower !== 'all' && lower !== 'semua sekolah tarakanita') {
    return `Koordinator Alumni ${unit}`;
  }
  return 'Koordinator Alumni';
}

export interface AdminUser {
  user_id: string;
  nama_lengkap: string;
  email: string;
  password?: string; // hanya untuk demo state lokal; di Google Sheets disimpan sebagai password_hash
  role: UserRole;
  unit_sekolah?: string; // 'ALL' atau unit sekolah spesifik
  angkatan_pic: string; // 'ALL' atau nomor angkatan misal '1', '12'
  status_akun: 'Aktif' | 'Nonaktif';
  last_login: string;
}

export const DEFAULT_AGENDA_CATEGORIES = [
  'Reuni Akbar',
  'Reuni Angkatan',
  'Bakti Sosial',
  'Jejaring Bisnis & Karir',
  'Info Sekolah',
] as const;

export type KategoriInfoReuni = string;

export type StatusPersetujuan = 'Disetujui' | 'Menunggu Persetujuan' | 'Ditolak';

export interface AgendaCategoryRecord {
  category_id?: string;
  nama_kategori: string;
  jenis: 'Standar' | 'Kustom';
  dibuat_oleh?: string;
  created_at?: string;
  status_persetujuan: StatusPersetujuan;
}

export interface AccountDirectoryEntry {
  email: string;
  role: UserRole;
  status_akun: 'Aktif' | 'Nonaktif';
  unit_sekolah: string;
  angkatan_pic: string;
}

export interface InfoReuni {
  info_id: string;
  unit_sekolah?: string;
  judul: string;
  kategori: KategoriInfoReuni;
  target_angkatan: string;
  tanggal_acara: string;
  waktu_lokasi: string;
  ringkasan: string;
  kontak_panitia: string;
  dibuat_oleh: string;
  created_at: string;
  gambar?: string;
  status_persetujuan?: StatusPersetujuan;
}

export type AppView = 'beranda' | 'direktori' | 'tracer' | 'agenda' | 'panduan' | 'tentang' | 'dashboard';

