import {
  ANGKATAN_LIST,
  INITIAL_ALUMNI,
  INITIAL_INFO_REUNI,
  INITIAL_USERS,
  TARAKANITA_SCHOOL_UNITS,
  createSampleAlumniPerSchool,
} from '../data/seedData';
import {
  AdminUser,
  AlumniRecord,
  DEFAULT_AGENDA_CATEGORIES,
  InfoReuni,
} from '../types/alumni';
import {
  getStoredBranding,
  saveStoredBranding,
} from '../context/BrandingContext';

const STORAGE_KEYS = {
  ALUMNI: 'jejak_tarki_alumni_v1',
  USERS: 'jejak_tarki_users_v1',
  INFO: 'jejak_tarki_info_v1',
  AGENDA_CATEGORIES: 'jejak_tarki_agenda_categories_v1',
  GAS_URL: 'jejak_tarki_gas_url_v1',
  RESOLVED_GAS_URL: 'jejak_tarki_resolved_gas_url_v1',
  SPREADSHEET_URL: 'jejak_tarki_spreadsheet_url_v1',
  EMAIL_NOTIF_ENABLED: 'jejak_tarki_email_notif_v1',
  AUTO_SYNC_10M: 'jejak_tarki_auto_sync_10m_v1',
  THEME_MODE: 'jejak_tarki_theme_v1',
  DIREKTORI_VIEW: 'jejak_tarki_direktori_view_v1',
  LAST_SYNC_AT: 'jejak_tarki_last_sync_at_v1',
  LAST_SYNC_BY: 'jejak_tarki_last_sync_by_v1',
  PDF_COLUMNS: 'jejak_tarki_pdf_columns_v1',
  SESSION: 'jejak_tarki_session_v1',
};

export const DEFAULT_PDF_EXPORT_COLUMNS = [
  'no',
  'unit_sekolah',
  'nama_lengkap',
  'angkatan',
  'no_whatsapp',
  'email',
  'kota_domisili',
  'status_studi',
  'status_aktivitas',
  'status_verifikasi',
];

function emitWindowEvent(name: string, detail?: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(detail !== undefined ? new CustomEvent(name, { detail }) : new Event(name));
  } catch {
    // ignore
  }
}

export function getCustomAgendaCategories(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AGENDA_CATEGORIES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((c) => String(c || '').trim()).filter(Boolean);
  } catch {
    return [];
  }
}

export function getAgendaCategories(infoReuni: InfoReuni[] = []): string[] {
  const merged = new Set<string>([...DEFAULT_AGENDA_CATEGORIES]);
  getCustomAgendaCategories().forEach((c) => merged.add(c));
  infoReuni.forEach((item) => {
    const kat = String(item.kategori || '').trim();
    if (kat) merged.add(kat);
  });
  return Array.from(merged);
}

export function addCustomAgendaCategory(category: string): string[] {
  const cleaned = String(category || '').trim();
  if (!cleaned) return getAgendaCategories();
  const existing = getCustomAgendaCategories();
  const existsDefault = DEFAULT_AGENDA_CATEGORIES.some(
    (c) => c.toLowerCase() === cleaned.toLowerCase()
  );
  const existsCustom = existing.some((c) => c.toLowerCase() === cleaned.toLowerCase());
  if (!existsDefault && !existsCustom) {
    localStorage.setItem(STORAGE_KEYS.AGENDA_CATEGORIES, JSON.stringify([...existing, cleaned]));
  }
  return getAgendaCategories();
}

function saveCustomAgendaCategoriesLocal(categories: string[]): void {
  const defaultSet = new Set(DEFAULT_AGENDA_CATEGORIES.map((c) => c.toLowerCase()));
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const raw of categories) {
    const val = String(raw || '').trim();
    const key = val.toLowerCase();
    if (!val || defaultSet.has(key) || seen.has(key)) continue;
    seen.add(key);
    cleaned.push(val);
  }
  localStorage.setItem(STORAGE_KEYS.AGENDA_CATEGORIES, JSON.stringify(cleaned));
}

function syncCustomCategoriesFromGas(
  agendaCategories?: string[],
  customAgendaCategories?: string[]
): void {
  if (Array.isArray(customAgendaCategories)) {
    saveCustomAgendaCategoriesLocal(customAgendaCategories);
  } else if (Array.isArray(agendaCategories)) {
    saveCustomAgendaCategoriesLocal(agendaCategories);
  }
}

export function removeCustomAgendaCategory(category: string): string[] {
  const cleaned = String(category || '').trim().toLowerCase();
  const next = getCustomAgendaCategories().filter((c) => c.toLowerCase() !== cleaned);
  localStorage.setItem(STORAGE_KEYS.AGENDA_CATEGORIES, JSON.stringify(next));
  return getAgendaCategories();
}

export interface AuthSession {
  token: string;
  user: Omit<AdminUser, 'password'>;
}

/**
 * Membersihkan karakter non-angka pada nomor telepon/WA sambil MEMPERTAHANKAN angka 0 di depan
 * (mis. "0812-3456-7890" -> "081234567890").
 */
export function preservePhoneInput(phone: string): string {
  const raw = String(phone || '').trim();
  const digits = raw.replace(/[^0-9]/g, '');
  return digits || raw;
}

/**
 * Normalisasi ke format 628... khusus untuk tautan wa.me/ dan pencocokan anti-duplikat
 * agar "0812..." dan "62812..." dikenali sebagai nomor yang sama.
 */
export function normalizePhone(phone: string): string {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  } else if (digits.startsWith('8')) {
    digits = '62' + digits;
  }
  return digits;
}

export function normalizeConnectionUrl(raw: string): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getGasUrl(): string {
  return localStorage.getItem(STORAGE_KEYS.GAS_URL) || '';
}

export function setGasUrl(url: string): void {
  const normalized = normalizeConnectionUrl(url);
  localStorage.removeItem(STORAGE_KEYS.RESOLVED_GAS_URL);
  if (!normalized) {
    localStorage.removeItem(STORAGE_KEYS.GAS_URL);
  } else {
    localStorage.setItem(STORAGE_KEYS.GAS_URL, normalized);
  }
  emitWindowEvent('jejak-tarki-connection-changed');
}

export function getSpreadsheetUrl(): string {
  return localStorage.getItem(STORAGE_KEYS.SPREADSHEET_URL) || '';
}

export function setSpreadsheetUrl(url: string): void {
  const trimmed = String(url || '').trim();
  if (!trimmed) {
    localStorage.removeItem(STORAGE_KEYS.SPREADSHEET_URL);
    emitWindowEvent('jejak-tarki-connection-changed');
    return;
  }
  const normalized =
    !trimmed.includes('/') && !trimmed.includes('.') && trimmed.length >= 20
      ? trimmed
      : normalizeConnectionUrl(trimmed);
  localStorage.setItem(STORAGE_KEYS.SPREADSHEET_URL, normalized);
  emitWindowEvent('jejak-tarki-connection-changed');
}

export function extractSpreadsheetId(rawInput: string): string {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) return '';
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) return match[1];
  if (!trimmed.includes('/') && !trimmed.includes('.') && trimmed.length >= 20) {
    return trimmed;
  }
  return '';
}

export function formatSpreadsheetOpenUrl(rawInput: string): string {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) return '';
  const id = extractSpreadsheetId(trimmed);
  if (id && !trimmed.includes('http')) {
    return `https://docs.google.com/spreadsheets/d/${id}/edit`;
  }
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getEmailNotifEnabled(): boolean {
  const raw = localStorage.getItem(STORAGE_KEYS.EMAIL_NOTIF_ENABLED);
  if (raw === null) return true;
  return raw !== 'false';
}

export function setEmailNotifEnabledLocal(enabled: boolean): void {
  localStorage.setItem(STORAGE_KEYS.EMAIL_NOTIF_ENABLED, enabled ? 'true' : 'false');
}

export function getAutoSyncEnabled(): boolean {
  const raw = localStorage.getItem(STORAGE_KEYS.AUTO_SYNC_10M);
  if (raw === null) return true;
  return raw !== 'false';
}

export function setAutoSyncEnabled(enabled: boolean): void {
  localStorage.setItem(STORAGE_KEYS.AUTO_SYNC_10M, enabled ? 'true' : 'false');
}

export function getThemeModeLocal(): 'light' | 'dark' {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.THEME_MODE);
    if (raw === 'dark' || raw === 'light') return raw;
  } catch {
    // ignore
  }
  return typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
    ? 'dark'
    : 'light';
}

export function setThemeModeLocal(mode: 'light' | 'dark', emit = true): void {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME_MODE, mode);
    if (typeof document !== 'undefined') {
      if (mode === 'dark') document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
    }
    if (emit) emitWindowEvent('jejak-tarki-theme-sync', mode);
  } catch {
    // ignore
  }
}

export function getDirektoriGroupByUnit(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DIREKTORI_VIEW);
    if (raw === 'list') return false;
  } catch {
    // ignore
  }
  return true;
}

export function setDirektoriGroupByUnit(grouped: boolean, emit = true): void {
  try {
    localStorage.setItem(STORAGE_KEYS.DIREKTORI_VIEW, grouped ? 'grouped' : 'list');
    if (emit) emitWindowEvent('jejak-tarki-settings-sync', { grouped });
  } catch {
    // ignore
  }
}

export function getLastSyncAt(): string {
  return localStorage.getItem(STORAGE_KEYS.LAST_SYNC_AT) || '';
}

export function setLastSyncAt(iso: string): void {
  if (iso) localStorage.setItem(STORAGE_KEYS.LAST_SYNC_AT, iso);
}

export function getLastSyncBy(): string {
  return localStorage.getItem(STORAGE_KEYS.LAST_SYNC_BY) || '';
}

export function setLastSyncBy(actor: string): void {
  if (actor) localStorage.setItem(STORAGE_KEYS.LAST_SYNC_BY, actor);
}

export function parsePdfColumnsList(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    const cleaned = raw.map((c) => String(c || '').trim()).filter(Boolean);
    return cleaned.length > 0 ? cleaned : [...DEFAULT_PDF_EXPORT_COLUMNS];
  }
  if (typeof raw === 'string' && raw.trim() !== '') {
    const cleaned = raw
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    return cleaned.length > 0 ? cleaned : [...DEFAULT_PDF_EXPORT_COLUMNS];
  }
  return [...DEFAULT_PDF_EXPORT_COLUMNS];
}

export function getPdfExportColumns(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PDF_COLUMNS);
    if (!raw) return [...DEFAULT_PDF_EXPORT_COLUMNS];
    const parsed = JSON.parse(raw);
    return parsePdfColumnsList(parsed);
  } catch {
    return [...DEFAULT_PDF_EXPORT_COLUMNS];
  }
}

export function setPdfExportColumnsLocal(columns: string[]): void {
  const cleaned = columns.map((c) => String(c || '').trim()).filter(Boolean);
  if (cleaned.length > 0) {
    localStorage.setItem(STORAGE_KEYS.PDF_COLUMNS, JSON.stringify(cleaned));
  }
}

async function resolveGasEndpoint(rawUrl: string): Promise<string> {
  const normalized = normalizeConnectionUrl(rawUrl);
  if (!normalized) return '';

  try {
    const parsed = new URL(normalized);
    if (
      parsed.hostname === 'script.google.com' ||
      parsed.hostname === 'script.googleusercontent.com'
    ) {
      return normalized;
    }
  } catch {
    return normalized;
  }

  // Cek cache hasil resolve shortlink (mis. s.id -> script.google.com/macros/s/.../exec)
  const cached = localStorage.getItem(STORAGE_KEYS.RESOLVED_GAS_URL);
  if (cached && normalized === getGasUrl()) {
    return cached;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(`/api/resolve-url?url=${encodeURIComponent(normalized)}`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as { ok?: boolean; resolvedUrl?: string };
      if (json.ok && json.resolvedUrl) {
        if (normalized === getGasUrl()) {
          localStorage.setItem(STORAGE_KEYS.RESOLVED_GAS_URL, json.resolvedUrl);
        }
        return json.resolvedUrl;
      }
    }
  } catch {
    // Fallback langsung ke URL (berfungsi pada aplikasi APK Capacitor atau shortlink ber-CORS)
  }
  return normalized;
}

export function getStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

export function setStoredSession(session: AuthSession | null): void {
  if (!session) {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  } else {
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
  }
}

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveLocal<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function loadStoredUsersRaw(): AdminUser[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seenEmails = new Set<string>();
    const uniqueUsers: AdminUser[] = [];
    for (const u of parsed as AdminUser[]) {
      const emailKey = String(u.email || '').toLowerCase().trim();
      if (emailKey && !seenEmails.has(emailKey)) {
        seenEmails.add(emailKey);
        uniqueUsers.push({
          ...u,
          unit_sekolah: u.unit_sekolah || 'ALL',
          angkatan_pic: String(u.angkatan_pic || 'ALL'),
        });
      }
    }
    return uniqueUsers;
  } catch {
    return [];
  }
}

function loadUsersLocal(): AdminUser[] {
  const users = loadLocal<AdminUser[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
  const seenEmails = new Set<string>();
  const uniqueUsers: AdminUser[] = [];
  for (const u of users) {
    const emailKey = String(u.email || '').toLowerCase().trim();
    if (emailKey && !seenEmails.has(emailKey)) {
      seenEmails.add(emailKey);
      uniqueUsers.push({
        ...u,
        unit_sekolah: u.unit_sekolah || 'ALL',
        angkatan_pic: String(u.angkatan_pic || 'ALL'),
      });
    }
  }
  const adminIdx = uniqueUsers.findIndex(
    (u) => u.email.toLowerCase().trim() === 'admin@tarakanita.sch.id'
  );
  if (adminIdx === -1) {
    uniqueUsers.unshift(INITIAL_USERS[0]);
  } else if (!uniqueUsers[adminIdx].password || uniqueUsers[adminIdx].status_akun !== 'Aktif') {
    uniqueUsers[adminIdx] = {
      ...INITIAL_USERS[0],
      ...uniqueUsers[adminIdx],
      password: uniqueUsers[adminIdx].password || INITIAL_USERS[0].password,
      status_akun: 'Aktif',
    };
  }
  return uniqueUsers;
}

export function resetDemoDatabase(): void {
  saveLocal(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI);
  saveLocal(STORAGE_KEYS.USERS, INITIAL_USERS);
  saveLocal(STORAGE_KEYS.INFO, INITIAL_INFO_REUNI);
}

function validateResolvedGasUrl(endpoint: string): void {
  if (!endpoint) {
    throw new Error('URL Google Apps Script belum diisi.');
  }
  try {
    const parsed = new URL(endpoint);
    if (parsed.hostname === 'docs.google.com') {
      throw new Error(
        'Link tersebut adalah Google Spreadsheet, bukan URL Web App Google Apps Script (/exec). Buka Extensions > Apps Script di Spreadsheet Anda, klik Deploy > Web App, lalu salin URL berakhiran /exec.'
      );
    }
    if (parsed.hostname === 'script.google.com' && !parsed.pathname.includes('/macros/')) {
      throw new Error(
        'Link tersebut adalah halaman editor Apps Script, bukan URL Web App (/exec). Klik Deploy > New deployment > Web App lalu salin URL berakhiran /exec.'
      );
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('Link tersebut')) {
      throw err;
    }
    throw new Error('Format URL Google Apps Script tidak valid. Pastikan diawali https:// dan mengarah ke URL Web App /exec.');
  }
}

class GasApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GasApiError';
  }
}

async function callGasViaProxy<T>(
  url: string,
  method: 'GET' | 'POST',
  body?: Record<string, unknown>
): Promise<T> {
  const res = await fetch('/api/gas-proxy', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, method, body }),
  });
  if (!res.ok) {
    throw new Error(`Proxy Apps Script merespons HTTP ${res.status}.`);
  }
  const json = await res.json();
  if (!json.ok) {
    throw new GasApiError(json.error || 'Terjadi kesalahan pada API Apps Script.');
  }
  return json as T;
}

function formatGasNetworkError(err: unknown, originalUrl: string): Error {
  const msg = err instanceof Error ? err.message : String(err || '');
  if (/failed to fetch|networkerror|load failed|fetch/i.test(msg)) {
    const extraHint = originalUrl.includes('/dev')
      ? ' URL Anda berakhiran /dev (khusus pemilik script); gantilah dengan URL deployment produksi berakhiran /exec.'
      : '';
    return new Error(
      `Tidak dapat terhubung ke Google Apps Script (${msg}). Pastikan koneksi internet aktif, URL berakhiran /exec, dan saat Deploy Web App opsi "Who has access" disetel ke "Anyone (Siapa saja)".${extraHint}`
    );
  }
  return err instanceof Error ? err : new Error(msg || 'Gagal menghubungi Google Apps Script.');
}

async function callGasGet<T>(gasUrl: string, params: Record<string, string>): Promise<T> {
  const endpoint = await resolveGasEndpoint(gasUrl);
  validateResolvedGasUrl(endpoint);
  const query = new URLSearchParams(params).toString();
  const sep = endpoint.includes('?') ? '&' : '?';
  const targetUrl = `${endpoint}${sep}${query}`;

  try {
    const res = await fetch(targetUrl, { redirect: 'follow' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (!json.ok) throw new GasApiError(json.error || 'Terjadi kesalahan pada API Apps Script.');
    return json as T;
  } catch (directErr) {
    if (directErr instanceof GasApiError) {
      throw directErr;
    }
    try {
      return await callGasViaProxy<T>(targetUrl, 'GET');
    } catch (proxyErr) {
      if (proxyErr instanceof GasApiError) {
        throw proxyErr;
      }
      if (
        proxyErr instanceof Error &&
        !/failed to fetch|proxy apps script/i.test(proxyErr.message)
      ) {
        throw proxyErr;
      }
      throw formatGasNetworkError(directErr, endpoint);
    }
  }
}

async function callGasPost<T>(gasUrl: string, body: Record<string, unknown>): Promise<T> {
  const endpoint = await resolveGasEndpoint(gasUrl);
  validateResolvedGasUrl(endpoint);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // menghindari preflight CORS di Google Apps Script
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (!json.ok) throw new GasApiError(json.error || 'Operasi Apps Script gagal.');
    return json as T;
  } catch (directErr) {
    if (directErr instanceof GasApiError) {
      throw directErr;
    }
    try {
      return await callGasViaProxy<T>(endpoint, 'POST', body);
    } catch (proxyErr) {
      if (proxyErr instanceof GasApiError) {
        throw proxyErr;
      }
      if (
        proxyErr instanceof Error &&
        !/failed to fetch|proxy apps script/i.test(proxyErr.message)
      ) {
        throw proxyErr;
      }
      throw formatGasNetworkError(directErr, endpoint);
    }
  }
}

function normalizeWaPhone(raw: unknown): string {
  const str = String(raw ?? '').trim();
  if (!str) return '';
  if (/^8[0-9]{7,}$/.test(str)) return `0${str}`;
  return preservePhoneInput(str);
}

function normalizeDateStr(raw: unknown): string {
  const str = String(raw ?? '').trim();
  if (!str) return '';
  const isoMatch = str.match(/^(\d{4}-\d{2}-\d{2})T/);
  if (isoMatch) return isoMatch[1];
  return str;
}

function normalizeRecord(r: AlumniRecord): AlumniRecord {
  const angkatanNum = Number(r.angkatan);
  const tahunNum = Number(r.tahun_lulus);
  return {
    ...r,
    id_alumni: String(r.id_alumni || '').trim(),
    unit_sekolah: String(r.unit_sekolah || 'SMA Tarakanita Citra Raya').trim(),
    nama_lengkap: String(r.nama_lengkap || '').trim(),
    nama_panggilan: String(r.nama_panggilan || '').trim(),
    jenis_kelamin: (r.jenis_kelamin as AlumniRecord['jenis_kelamin']) || 'Laki-laki',
    tempat_lahir: String(r.tempat_lahir || '').trim(),
    tanggal_lahir: normalizeDateStr(r.tanggal_lahir),
    angkatan: Number.isFinite(angkatanNum) && angkatanNum > 0 ? angkatanNum : 1,
    tahun_lulus: Number.isFinite(tahunNum) && tahunNum > 0 ? tahunNum : 2005,
    jurusan_sma: (r.jurusan_sma as AlumniRecord['jurusan_sma']) || 'IPA',
    no_whatsapp: normalizeWaPhone(r.no_whatsapp),
    email: String(r.email || '').toLowerCase().trim(),
    alamat_lengkap: String(r.alamat_lengkap || '').trim(),
    kota_domisili: String(r.kota_domisili || '').trim(),
    negara_domisili: String(r.negara_domisili || 'Indonesia').trim(),
    privasi_kontak: (r.privasi_kontak as AlumniRecord['privasi_kontak']) || 'Hanya Admin Sekolah',
    linkedin_url: String(r.linkedin_url || '').trim(),
    instagram_handle: String(r.instagram_handle || '').trim(),
    foto_url: String(r.foto_url || '').trim(),
    status_studi: (r.status_studi as AlumniRecord['status_studi']) || 'Tidak Kuliah',
    nama_kampus: String(r.nama_kampus || '').trim(),
    fakultas_prodi: String(r.fakultas_prodi || '').trim(),
    jalur_masuk: (r.jalur_masuk as AlumniRecord['jalur_masuk']) || '-',
    status_aktivitas: (r.status_aktivitas as AlumniRecord['status_aktivitas']) || 'Bekerja',
    bidang_industri: String(r.bidang_industri || '').trim(),
    jabatan_posisi: String(r.jabatan_posisi || '').trim(),
    nama_perusahaan: String(r.nama_perusahaan || '').trim(),
    waktu_tunggu_kerja: (r.waktu_tunggu_kerja as AlumniRecord['waktu_tunggu_kerja']) || '-',
    kesan_pesan: String(r.kesan_pesan || '').trim(),
    bersedia_mentor: (r.bersedia_mentor as AlumniRecord['bersedia_mentor']) || 'Belum Saat Ini',
    status_verifikasi: r.status_verifikasi || 'Menunggu Verifikasi',
    updated_at: String(r.updated_at || new Date().toISOString()),
  };
}

function mergeUsersWithLocalPasswords(remoteUsers: AdminUser[]): AdminUser[] {
  let localUsers: AdminUser[] = [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) localUsers = parsed as AdminUser[];
    }
  } catch {
    localUsers = [];
  }
  return remoteUsers.map((u) => {
    const emailKey = String(u.email || '').toLowerCase().trim();
    const matchedLocal = localUsers.find(
      (lu) =>
        (lu.user_id && lu.user_id === u.user_id) ||
        String(lu.email || '').toLowerCase().trim() === emailKey
    );
    const plain =
      u.password && String(u.password).trim() !== ''
        ? String(u.password)
        : matchedLocal?.password || '';
    return {
      ...u,
      password: plain,
      unit_sekolah: u.unit_sekolah || 'ALL',
      angkatan_pic: String(u.angkatan_pic || 'ALL'),
    };
  });
}

export function ensureUserForAlumni(alumni: AlumniRecord): void {
  const email = String(alumni.email || '').trim().toLowerCase();
  if (!email || !email.includes('@')) return;
  const users = loadStoredUsersRaw();
  const exists = users.some((u) => String(u.email || '').trim().toLowerCase() === email);
  if (!exists) {
    const newUser: AdminUser = {
      user_id: `USR-${String(users.length + 1).padStart(3, '0')}`,
      nama_lengkap: alumni.nama_lengkap,
      email: email,
      password: 'tarki123',
      role: 'Koordinator Angkatan',
      unit_sekolah: alumni.unit_sekolah || 'ALL',
      angkatan_pic: String(alumni.angkatan || 'ALL'),
      status_akun: 'Aktif',
      last_login: '',
    };
    users.push(newUser);
    saveLocal(STORAGE_KEYS.USERS, users);
  }
}

export function ensureUserAccountsForAlumni(alumniList: AlumniRecord[]): void {
  alumniList.forEach((a) => ensureUserForAlumni(a));
}


function applyPulledSettingsFromGas(data: {
  agendaCategories?: string[];
  customAgendaCategories?: string[];
  emailNotifEnabled?: boolean;
  autoSyncEnabled?: boolean;
  themeMode?: string;
  defaultDirektoriView?: string;
  lastSyncAt?: string;
  lastSyncBy?: string;
  spreadsheetUrl?: string;
  gasUrl?: string;
  gas_web_app_url?: string;
  appName?: string;
  appTagline?: string;
  logoUrl?: string;
  bannerUrl?: string;
  pdfExportColumns?: string | string[];
  app_name?: string;
  app_tagline?: string;
  app_logo_url?: string;
  app_banner_url?: string;
  pdf_export_columns?: string | string[];
}): void {
  syncCustomCategoriesFromGas(data.agendaCategories, data.customAgendaCategories);
  if (typeof data.emailNotifEnabled === 'boolean') {
    setEmailNotifEnabledLocal(data.emailNotifEnabled);
  }
  if (typeof data.autoSyncEnabled === 'boolean') {
    setAutoSyncEnabled(data.autoSyncEnabled);
  }
  if (data.themeMode === 'dark' || data.themeMode === 'light') {
    setThemeModeLocal(data.themeMode);
  }
  if (data.defaultDirektoriView === 'list' || data.defaultDirektoriView === 'grouped') {
    setDirektoriGroupByUnit(data.defaultDirektoriView === 'grouped');
  }
  if (data.lastSyncAt) {
    setLastSyncAt(data.lastSyncAt);
  }
  if (data.lastSyncBy) {
    setLastSyncBy(data.lastSyncBy);
  }
  const rawPdfCols = data.pdfExportColumns ?? data.pdf_export_columns;
  if (rawPdfCols !== undefined && String(rawPdfCols).trim() !== '') {
    setPdfExportColumnsLocal(parsePdfColumnsList(rawPdfCols));
  }
  if (data.spreadsheetUrl && data.spreadsheetUrl !== getSpreadsheetUrl()) {
    setSpreadsheetUrl(data.spreadsheetUrl);
  }
  const candidateGasUrl = data.gasUrl || data.gas_web_app_url;
  if (candidateGasUrl && !getGasUrl()) {
    setGasUrl(candidateGasUrl);
  }
  const patchBranding: Record<string, string> = {};
  const candidateName = data.appName || data.app_name;
  if (candidateName) patchBranding.appName = candidateName;

  const candidateTagline = data.appTagline || data.app_tagline;
  if (candidateTagline) patchBranding.appTagline = candidateTagline;

  if (data.logoUrl !== undefined) patchBranding.logoUrl = data.logoUrl;
  else if (data.app_logo_url !== undefined) patchBranding.logoUrl = data.app_logo_url;

  if (data.bannerUrl !== undefined) patchBranding.bannerUrl = data.bannerUrl;
  else if (data.app_banner_url !== undefined) patchBranding.bannerUrl = data.app_banner_url;

  if (Object.keys(patchBranding).length > 0) {
    saveStoredBranding(patchBranding);
  }
}

/* =========================================================================
 * PUBLIC API
 * ========================================================================= */

export async function fetchPublicData(): Promise<{
  alumni: AlumniRecord[];
  infoReuni: InfoReuni[];
  agendaCategories?: string[];
  source: 'google_sheets' | 'local_demo';
}> {
  const gasUrl = getGasUrl();
  if (gasUrl) {
    const data = await callGasGet<{
      alumni: AlumniRecord[];
      infoReuni: InfoReuni[];
      agendaCategories?: string[];
      customAgendaCategories?: string[];
      emailNotifEnabled?: boolean;
      autoSyncEnabled?: boolean;
      themeMode?: string;
      defaultDirektoriView?: string;
      lastSyncAt?: string;
      lastSyncBy?: string;
      spreadsheetUrl?: string;
      gasUrl?: string;
      appName?: string;
      appTagline?: string;
      logoUrl?: string;
      bannerUrl?: string;
      pdfExportColumns?: string | string[];
    }>(gasUrl, {
      action: 'getPublicData',
    });
    applyPulledSettingsFromGas(data);
    const infoReuni = data.infoReuni || [];
    return {
      alumni: (data.alumni || []).map(normalizeRecord),
      infoReuni,
      agendaCategories: getAgendaCategories(infoReuni),
      source: 'google_sheets',
    };
  }

  const alumni = loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI).map(normalizeRecord);
  const infoReuni = loadLocal<InfoReuni[]>(STORAGE_KEYS.INFO, INITIAL_INFO_REUNI);
  return {
    alumni,
    infoReuni,
    agendaCategories: getAgendaCategories(infoReuni),
    source: 'local_demo',
  };
}

export async function lookupAlumniByContact(identifier: string): Promise<AlumniRecord> {
  const gasUrl = getGasUrl();
  if (gasUrl) {
    const data = await callGasGet<{ alumni: AlumniRecord }>(gasUrl, {
      action: 'lookupAlumni',
      identifier: identifier.trim(),
    });
    return normalizeRecord(data.alumni);
  }

  const list = loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI).map(normalizeRecord);
  const normEmail = identifier.trim().toLowerCase();
  const normWa = normalizePhone(identifier);
  const found = list.find(
    (a) =>
      a.email.toLowerCase().trim() === normEmail ||
      (normWa.length >= 8 && normalizePhone(a.no_whatsapp) === normWa)
  );
  if (!found) {
    throw new Error('Data alumni dengan Email atau Nomor WhatsApp tersebut belum terdaftar.');
  }
  return found;
}

export async function submitAlumniForm(
  payload: Omit<AlumniRecord, 'id_alumni' | 'status_verifikasi' | 'updated_at'>
): Promise<{ mode: 'created' | 'updated'; id_alumni: string; message: string; record: AlumniRecord }> {
  const cleanedPhone = preservePhoneInput(payload.no_whatsapp);
  const payloadWithPhone = {
    ...payload,
    no_whatsapp: cleanedPhone,
  };

  const emailNotifEnabled = getEmailNotifEnabled();
  const gasUrl = getGasUrl();
  if (gasUrl) {
    const res = await callGasPost<{
      mode: 'created' | 'updated';
      id_alumni: string;
      message: string;
    }>(gasUrl, {
      action: 'submitAlumni',
      payload: {
        ...payloadWithPhone,
        send_email: emailNotifEnabled,
      },
    });
    return {
      ...res,
      record: {
        ...payloadWithPhone,
        id_alumni: res.id_alumni,
        status_verifikasi: 'Menunggu Verifikasi',
        updated_at: new Date().toISOString(),
      },
    };
  }

  const list = loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI);
  const normEmail = payload.email.trim().toLowerCase();
  const normWa = normalizePhone(cleanedPhone);
  const matchIdx = list.findIndex(
    (a) =>
      a.email.toLowerCase().trim() === normEmail ||
      (normWa.length >= 8 && normalizePhone(a.no_whatsapp) === normWa)
  );

  const isUpdate = matchIdx !== -1;
  const tahun =
    payload.tahun_lulus ||
    ANGKATAN_LIST.find((x) => x.angkatan === Number(payload.angkatan))?.tahunLulus ||
    2026;
  const idAlumni = isUpdate
    ? list[matchIdx].id_alumni
    : `TRK-${tahun}-${String(list.length + 1).padStart(3, '0')}`;

  const record: AlumniRecord = {
    ...payloadWithPhone,
    id_alumni: idAlumni,
    no_whatsapp: cleanedPhone,
    email: normEmail,
    status_verifikasi: isUpdate ? list[matchIdx].status_verifikasi : 'Menunggu Verifikasi',
    updated_at: new Date().toISOString(),
  };

  if (isUpdate) {
    list[matchIdx] = record;
  } else {
    list.unshift(record);
  }
  saveLocal(STORAGE_KEYS.ALUMNI, list);
  ensureUserForAlumni(record);

  return {
    mode: isUpdate ? 'updated' : 'created',
    id_alumni: idAlumni,
    message: isUpdate
      ? 'Data alumni Anda berhasil diperbarui tanpa membuat duplikasi. Konfirmasi otomatis siap dikirim ke WhatsApp & Email.'
      : 'Pendaftaran & Tracer Study berhasil disimpan. Notifikasi terima kasih via WhatsApp & Email siap dikirim.',
    record,
  };
}

/* =========================================================================
 * ADMIN & RBAC API
 * ========================================================================= */

export async function loginAdmin(email: string, password: string): Promise<AuthSession> {
  const gasUrl = getGasUrl();
  if (gasUrl) {
    const res = await callGasPost<{ token: string; user: Omit<AdminUser, 'password'> }>(gasUrl, {
      action: 'login',
      email: email.trim(),
      password,
    });
    const session: AuthSession = { token: res.token, user: res.user };
    setStoredSession(session);
    return session;
  }

  const users = loadUsersLocal();
  const foundIdx = users.findIndex(
    (u) =>
      u.email.toLowerCase().trim() === email.toLowerCase().trim() &&
      u.password === password &&
      u.status_akun === 'Aktif'
  );
  if (foundIdx === -1) {
    throw new Error('Email atau kata sandi salah, atau akun sedang dinonaktifkan.');
  }
  users[foundIdx].last_login = new Date().toISOString();
  saveLocal(STORAGE_KEYS.USERS, users);

  const { password: _omit, ...safeUser } = users[foundIdx];
  const session: AuthSession = {
    token: `local-demo-${users[foundIdx].user_id}`,
    user: safeUser,
  };
  setStoredSession(session);
  return session;
}

/**
 * Masuk langsung sebagai Administrator pada Mode Simulasi Lokal.
 * Berguna sebelum GS diatur atau saat link GS bermasalah agar menu Admin tetap bisa diakses.
 */
export function loginLocalAdministrator(clearBrokenGasUrl = false): AuthSession {
  if (clearBrokenGasUrl) {
    setGasUrl('');
  }
  const users = loadUsersLocal();
  const adminUser =
    users.find((u) => u.email.toLowerCase().trim() === 'admin@tarakanita.sch.id') ||
    INITIAL_USERS[0];
  adminUser.last_login = new Date().toISOString();
  saveLocal(STORAGE_KEYS.USERS, users);

  const { password: _omit, ...safeUser } = adminUser;
  const session: AuthSession = {
    token: `local-demo-${adminUser.user_id}`,
    user: safeUser,
  };
  setStoredSession(session);
  return session;
}

export async function checkGasAuthSetup(): Promise<{
  hasUsers: boolean;
  userCount: number;
}> {
  const gasUrl = getGasUrl();
  if (!gasUrl) {
    const localCount = loadUsersLocal().length;
    return { hasUsers: localCount > 0, userCount: localCount };
  }
  try {
    const res = await callGasGet<{ hasUsers?: boolean; userCount?: number }>(gasUrl, {
      action: 'checkAuthSetup',
    });
    if (typeof res.hasUsers === 'boolean') {
      return {
        hasUsers: res.hasUsers,
        userCount: typeof res.userCount === 'number' ? res.userCount : res.hasUsers ? 1 : 0,
      };
    }
  } catch {
    // Fallback ke getPublicData bila memakai Code.gs versi sebelumnya
  }
  const pub = await callGasGet<{ hasUsers?: boolean; userCount?: number }>(gasUrl, {
    action: 'getPublicData',
  });
  const hasUsers = typeof pub.hasUsers === 'boolean' ? pub.hasUsers : true;
  const userCount = typeof pub.userCount === 'number' ? pub.userCount : hasUsers ? 1 : 0;
  return { hasUsers, userCount };
}

export async function setupFirstAdmin(payload: {
  nama_lengkap: string;
  email: string;
  password: string;
}): Promise<AuthSession> {
  const gasUrl = getGasUrl();
  if (!gasUrl) {
    throw new Error('Link Google Apps Script belum terhubung.');
  }
  const res = await callGasPost<{ token: string; user: Omit<AdminUser, 'password'> }>(gasUrl, {
    action: 'setupFirstAdmin',
    payload: {
      nama_lengkap: payload.nama_lengkap.trim(),
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
    },
  });
  const session: AuthSession = { token: res.token, user: res.user };
  setStoredSession(session);
  return session;
}

async function callGasPostWithSession<T>(
  gasUrl: string,
  session: AuthSession,
  body: Record<string, unknown>
): Promise<T> {
  if (session.token.startsWith('local-demo-')) {
    setStoredSession(null);
    throw new Error('Sesi lokal tidak berlaku untuk database Google Sheets. Silakan login menggunakan akun yang terdaftar di database.');
  }

  try {
    return await callGasPost<T>(gasUrl, {
      ...body,
      token: session.token,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    const isTokenErr =
      msg.includes('Sesi tidak valid') ||
      msg.includes('Tanda tangan sesi tidak valid') ||
      msg.includes('Sesi berakhir');

    if (isTokenErr) {
      setStoredSession(null);
    }
    throw err;
  }
}

export async function fetchAdminDashboard(session: AuthSession): Promise<{
  alumni: AlumniRecord[];
  infoReuni: InfoReuni[];
  users: AdminUser[];
  agendaCategories?: string[];
  emailNotifEnabled?: boolean;
  autoSyncEnabled?: boolean;
  themeMode?: 'light' | 'dark';
  defaultDirektoriView?: 'grouped' | 'list';
  lastSyncAt?: string;
  lastSyncBy?: string;
  spreadsheetUrl?: string;
  spreadsheetName?: string;
  gasUrl?: string;
  appName?: string;
  appTagline?: string;
  logoUrl?: string;
  bannerUrl?: string;
  pdfExportColumns?: string[];
}> {
  const gasUrl = getGasUrl();
  if (gasUrl) {
    const res = await callGasPostWithSession<{
      alumni: AlumniRecord[];
      infoReuni: InfoReuni[];
      users: AdminUser[];
      agendaCategories?: string[];
      customAgendaCategories?: string[];
      emailNotifEnabled?: boolean;
      autoSyncEnabled?: boolean;
      themeMode?: string;
      defaultDirektoriView?: string;
      lastSyncAt?: string;
      lastSyncBy?: string;
      spreadsheetUrl?: string;
      spreadsheetName?: string;
      gasUrl?: string;
      appName?: string;
      appTagline?: string;
      logoUrl?: string;
      bannerUrl?: string;
      pdfExportColumns?: string | string[];
    }>(gasUrl, session, {
      action: 'getAdminDashboard',
    });
    const normalizedAlumni = (res.alumni || []).map(normalizeRecord);
    const mergedUsers = mergeUsersWithLocalPasswords(res.users || []);
    if (session.user.role === 'Super Admin') {
      saveLocal(STORAGE_KEYS.ALUMNI, normalizedAlumni);
      saveLocal(STORAGE_KEYS.INFO, res.infoReuni || []);
      if (mergedUsers.length > 0) {
        saveLocal(STORAGE_KEYS.USERS, mergedUsers);
      }
    }
    applyPulledSettingsFromGas(res);
    const infoReuni = res.infoReuni || [];
    return {
      alumni: normalizedAlumni,
      infoReuni,
      users: mergedUsers,
      agendaCategories: getAgendaCategories(infoReuni),
      emailNotifEnabled: res.emailNotifEnabled,
      autoSyncEnabled: res.autoSyncEnabled,
      themeMode: res.themeMode === 'dark' ? 'dark' : res.themeMode === 'light' ? 'light' : undefined,
      defaultDirektoriView:
        res.defaultDirektoriView === 'list'
          ? 'list'
          : res.defaultDirektoriView === 'grouped'
            ? 'grouped'
            : undefined,
      lastSyncAt: res.lastSyncAt,
      lastSyncBy: res.lastSyncBy,
      spreadsheetUrl: res.spreadsheetUrl,
      spreadsheetName: res.spreadsheetName,
      gasUrl: res.gasUrl,
      appName: res.appName,
      appTagline: res.appTagline,
      logoUrl: res.logoUrl,
      bannerUrl: res.bannerUrl,
      pdfExportColumns: res.pdfExportColumns ? parsePdfColumnsList(res.pdfExportColumns) : getPdfExportColumns(),
    };
  }

  const allAlumni = loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI).map(normalizeRecord);
  const allInfo = loadLocal<InfoReuni[]>(STORAGE_KEYS.INFO, INITIAL_INFO_REUNI);
  const allUsers = loadUsersLocal();

  const isSuperAdmin = session.user.role === 'Super Admin';
  const filteredAlumni = isSuperAdmin
    ? allAlumni
    : allAlumni.filter((a) => String(a.angkatan) === String(session.user.angkatan_pic));

  const filteredInfo = isSuperAdmin
    ? allInfo
    : allInfo.filter(
        (i) =>
          i.target_angkatan === 'Semua Angkatan' ||
          i.target_angkatan === `Angkatan ${session.user.angkatan_pic}`
      );

  const usersList = isSuperAdmin ? allUsers : [];
  const branding = getStoredBranding();

  return {
    alumni: filteredAlumni,
    infoReuni: filteredInfo,
    users: usersList,
    agendaCategories: getAgendaCategories(allInfo),
    emailNotifEnabled: getEmailNotifEnabled(),
    autoSyncEnabled: getAutoSyncEnabled(),
    themeMode: getThemeModeLocal(),
    defaultDirektoriView: getDirektoriGroupByUnit() ? 'grouped' : 'list',
    lastSyncAt: getLastSyncAt(),
    lastSyncBy: getLastSyncBy(),
    spreadsheetUrl: getSpreadsheetUrl(),
    gasUrl: getGasUrl(),
    appName: branding.appName,
    appTagline: branding.appTagline,
    logoUrl: branding.logoUrl,
    bannerUrl: branding.bannerUrl,
    pdfExportColumns: getPdfExportColumns(),
  };
}

export async function adminUpdateAlumni(
  session: AuthSession,
  payload: Partial<AlumniRecord> & { id_alumni: string }
): Promise<AlumniRecord> {
  const sanitizedPayload =
    payload.no_whatsapp !== undefined
      ? { ...payload, no_whatsapp: preservePhoneInput(payload.no_whatsapp) }
      : payload;

  const gasUrl = getGasUrl();
  if (gasUrl) {
    const res = await callGasPostWithSession<{ alumni: AlumniRecord }>(gasUrl, session, {
      action: 'adminUpdateAlumni',
      payload: sanitizedPayload,
    });
    return res.alumni;
  }

  const list = loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI);
  const idx = list.findIndex((a) => a.id_alumni === payload.id_alumni);
  if (idx === -1) throw new Error('Data alumni tidak ditemukan.');

  if (
    session.user.role !== 'Super Admin' &&
    String(list[idx].angkatan) !== String(session.user.angkatan_pic)
  ) {
    throw new Error(
      `Akses ditolak: PIC Angkatan ${session.user.angkatan_pic} tidak berwenang mengubah data Angkatan ${list[idx].angkatan}.`
    );
  }

  list[idx] = {
    ...list[idx],
    ...sanitizedPayload,
    updated_at: new Date().toISOString(),
  };
  saveLocal(STORAGE_KEYS.ALUMNI, list);
  ensureUserForAlumni(list[idx]);
  return list[idx];
}

export async function adminSaveInfoReuni(
  session: AuthSession,
  payload: Partial<InfoReuni> & { judul: string }
): Promise<InfoReuni> {
  const gasUrl = getGasUrl();
  if (gasUrl) {
    const res = await callGasPostWithSession<{ info: InfoReuni }>(gasUrl, session, {
      action: 'adminSaveInfoReuni',
      payload,
    });
    return res.info;
  }

  const list = loadLocal<InfoReuni[]>(STORAGE_KEYS.INFO, INITIAL_INFO_REUNI);
  const targetAngkatan =
    session.user.role === 'Super Admin'
      ? payload.target_angkatan || 'Semua Angkatan'
      : `Angkatan ${session.user.angkatan_pic}`;

  const isEdit = Boolean(payload.info_id);
  const infoId = isEdit ? payload.info_id! : `INF-${String(list.length + 1).padStart(3, '0')}`;

  const record: InfoReuni = {
    info_id: infoId,
    judul: payload.judul,
    kategori: payload.kategori || 'Reuni Angkatan',
    target_angkatan: targetAngkatan,
    tanggal_acara: payload.tanggal_acara || '',
    waktu_lokasi: payload.waktu_lokasi || '',
    ringkasan: payload.ringkasan || '',
    kontak_panitia: payload.kontak_panitia || '',
    dibuat_oleh: session.user.nama_lengkap,
    created_at: new Date().toISOString(),
    gambar: payload.gambar,
  };

  if (isEdit) {
    const idx = list.findIndex((i) => i.info_id === infoId);
    if (idx !== -1) {
      if (
        session.user.role !== 'Super Admin' &&
        list[idx].target_angkatan !== `Angkatan ${session.user.angkatan_pic}`
      ) {
        throw new Error('Akses ditolak untuk mengubah agenda angkatan lain.');
      }
      list[idx] = { ...list[idx], ...record };
    }
  } else {
    list.unshift(record);
  }
  saveLocal(STORAGE_KEYS.INFO, list);
  return record;
}

export async function adminDeleteInfoReuni(session: AuthSession, infoId: string): Promise<void> {
  const gasUrl = getGasUrl();
  if (gasUrl) {
    await callGasPostWithSession(gasUrl, session, {
      action: 'adminDeleteInfoReuni',
      info_id: infoId,
    });
    return;
  }

  const list = loadLocal<InfoReuni[]>(STORAGE_KEYS.INFO, INITIAL_INFO_REUNI);
  const idx = list.findIndex((i) => i.info_id === infoId);
  if (idx === -1) return;
  if (
    session.user.role !== 'Super Admin' &&
    list[idx].target_angkatan !== `Angkatan ${session.user.angkatan_pic}`
  ) {
    throw new Error('Akses ditolak untuk menghapus agenda angkatan lain.');
  }
  list.splice(idx, 1);
  saveLocal(STORAGE_KEYS.INFO, list);
}

export async function superAdminSaveUser(
  session: AuthSession,
  payload: Partial<AdminUser> & { nama_lengkap: string; email: string }
): Promise<void> {
  if (session.user.role !== 'Super Admin') {
    throw new Error('Hanya Super Admin yang berwenang mengelola akun pengurus.');
  }

  const gasUrl = getGasUrl();
  if (gasUrl) {
    await callGasPostWithSession(gasUrl, session, {
      action: 'superAdminSaveUser',
      payload,
    });
    return;
  }

  const users = loadUsersLocal();
  const isEdit = Boolean(payload.user_id);

  if (isEdit) {
    const idx = users.findIndex((u) => u.user_id === payload.user_id);
    if (idx === -1) throw new Error('Akun tidak ditemukan.');
    users[idx] = {
      ...users[idx],
      nama_lengkap: payload.nama_lengkap,
      email: payload.email.toLowerCase().trim(),
      role: payload.role || users[idx].role,
      unit_sekolah:
        (payload.role || users[idx].role) === 'Super Admin'
          ? 'ALL'
          : payload.unit_sekolah || users[idx].unit_sekolah || 'ALL',
      angkatan_pic:
        (payload.role || users[idx].role) === 'Super Admin'
          ? 'ALL'
          : String(payload.angkatan_pic || users[idx].angkatan_pic),
      status_akun: payload.status_akun || users[idx].status_akun,
      ...(payload.password ? { password: payload.password } : {}),
    };
  } else {
    if (users.some((u) => u.email.toLowerCase() === payload.email.toLowerCase().trim())) {
      throw new Error('Email sudah terdaftar pada sistem pengurus.');
    }
    users.push({
      user_id: `USR-${String(users.length + 1).padStart(3, '0')}`,
      nama_lengkap: payload.nama_lengkap,
      email: payload.email.toLowerCase().trim(),
      password: payload.password || 'tarki2026',
      role: payload.role || 'Koordinator Angkatan',
      unit_sekolah: payload.role === 'Super Admin' ? 'ALL' : payload.unit_sekolah || 'ALL',
      angkatan_pic: payload.role === 'Super Admin' ? 'ALL' : String(payload.angkatan_pic || '1'),
      status_akun: payload.status_akun || 'Aktif',
      last_login: '',
    });
  }
  saveLocal(STORAGE_KEYS.USERS, users);
}

export async function superAdminResetPassword(
  session: AuthSession,
  userId: string,
  newPassword: string
): Promise<void> {
  if (session.user.role !== 'Super Admin') {
    throw new Error('Hanya Super Admin yang berwenang mereset password.');
  }
  if (!newPassword || newPassword.length < 6) {
    throw new Error('Password baru minimal 6 karakter.');
  }

  const gasUrl = getGasUrl();
  if (gasUrl) {
    await callGasPostWithSession(gasUrl, session, {
      action: 'superAdminResetPassword',
      user_id: userId,
      new_password: newPassword,
    });
    return;
  }

  const users = loadUsersLocal();
  const idx = users.findIndex((u) => u.user_id === userId);
  if (idx === -1) throw new Error('Akun tidak ditemukan.');
  users[idx].password = newPassword;
  saveLocal(STORAGE_KEYS.USERS, users);
}

export async function adminDeleteAlumni(session: AuthSession, idAlumni: string): Promise<void> {
  const gasUrl = getGasUrl();
  if (gasUrl) {
    await callGasPostWithSession(gasUrl, session, {
      action: 'adminDeleteAlumni',
      id_alumni: idAlumni,
    });
    return;
  }

  const list = loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI);
  const idx = list.findIndex((a) => a.id_alumni === idAlumni);
  if (idx === -1) return;
  if (
    session.user.role !== 'Super Admin' &&
    String(list[idx].angkatan) !== String(session.user.angkatan_pic)
  ) {
    throw new Error('Akses ditolak: Anda hanya berwenang menghapus data angkatan Anda.');
  }
  list.splice(idx, 1);
  saveLocal(STORAGE_KEYS.ALUMNI, list);
}

export async function superAdminDeleteUser(session: AuthSession, userId: string): Promise<void> {
  if (session.user.role !== 'Super Admin') {
    throw new Error('Hanya Super Admin yang berwenang menghapus akun pengurus.');
  }

  const gasUrl = getGasUrl();
  if (gasUrl) {
    await callGasPostWithSession(gasUrl, session, {
      action: 'superAdminDeleteUser',
      user_id: userId,
    });
    return;
  }

  const users = loadUsersLocal();
  const idx = users.findIndex((u) => u.user_id === userId);
  if (idx === -1) throw new Error('Akun tidak ditemukan.');
  if (users[idx].user_id === session.user.user_id) {
    throw new Error('Akun yang sedang aktif login tidak dapat dihapus.');
  }
  if (users[idx].role === 'Super Admin') {
    const activeSuperAdmins = users.filter(
      (u) => u.role === 'Super Admin' && u.status_akun === 'Aktif'
    );
    if (activeSuperAdmins.length <= 1) {
      throw new Error('Minimal harus tersisa satu akun Super Admin aktif.');
    }
  }
  users.splice(idx, 1);
  saveLocal(STORAGE_KEYS.USERS, users);
}

export async function testGasConnection(url: string): Promise<{
  ok: boolean;
  message: string;
  rowCount?: number;
  latencyMs?: number;
  resolvedUrl?: string;
  spreadsheetName?: string;
  spreadsheetUrl?: string;
  hasUsers?: boolean;
  userCount?: number;
}> {
  const normalized = normalizeConnectionUrl(url);
  if (!normalized) {
    return { ok: false, message: 'URL Google Apps Script (atau shortlink s.id) belum diisi.' };
  }
  const start = Date.now();
  try {
    const endpoint = await resolveGasEndpoint(normalized);
    const json = await callGasGet<{
      alumni?: AlumniRecord[];
      infoReuni?: InfoReuni[];
      spreadsheetName?: string;
      spreadsheetUrl?: string;
      hasUsers?: boolean;
      userCount?: number;
    }>(normalized, { action: 'getPublicData' });
    const latencyMs = Date.now() - start;
    const count = json.alumni?.length ?? 0;
    const ssName = json.spreadsheetName ? String(json.spreadsheetName) : '';
    const ssUrl = json.spreadsheetUrl ? String(json.spreadsheetUrl) : '';

    let hasUsers = typeof json.hasUsers === 'boolean' ? json.hasUsers : undefined;
    let userCount = typeof json.userCount === 'number' ? json.userCount : undefined;

    if (hasUsers === undefined) {
      try {
        const authInfo = await callGasGet<{ hasUsers?: boolean; userCount?: number }>(normalized, {
          action: 'checkAuthSetup',
        });
        if (typeof authInfo.hasUsers === 'boolean') hasUsers = authInfo.hasUsers;
        if (typeof authInfo.userCount === 'number') userCount = authInfo.userCount;
      } catch {
        // Kompatibel dengan Code.gs versi sebelumnya
      }
    }

    return {
      ok: true,
      message: `Koneksi Google Apps Script berhasil! ${
        ssName ? `Database "${ssName}" terhubung` : 'Database terhubung'
      } (${count} data alumni, ${json.infoReuni?.length ?? 0} agenda reuni). Latensi: ${latencyMs}ms.`,
      rowCount: count,
      latencyMs,
      resolvedUrl: endpoint !== normalized ? endpoint : undefined,
      spreadsheetName: ssName || undefined,
      spreadsheetUrl: ssUrl || undefined,
      hasUsers,
      userCount,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error
          ? err.message
          : 'Gagal menghubungi Google Apps Script Web App.',
    };
  }
}

export async function adminConfirmAlumni(
  session: AuthSession,
  id_alumni: string
): Promise<AlumniRecord> {
  return adminUpdateAlumni(session, {
    id_alumni,
    status_verifikasi: 'Terverifikasi',
  });
}

export async function adminBatchConfirmAlumni(
  session: AuthSession,
  id_alumnis: string[]
): Promise<number> {
  let count = 0;
  for (const id of id_alumnis) {
    try {
      await adminUpdateAlumni(session, {
        id_alumni: id,
        status_verifikasi: 'Terverifikasi',
      });
      count++;
    } catch (e) {
      console.error('Failed confirming alumnus:', id, e);
    }
  }
  return count;
}

export async function adminBatchDeleteAlumni(
  session: AuthSession,
  id_alumnis: string[]
): Promise<number> {
  if (!id_alumnis.length) return 0;
  const gasUrl = getGasUrl();
  if (gasUrl) {
    const res = await callGasPostWithSession<{ deletedCount?: number }>(gasUrl, session, {
      action: 'adminBatchDeleteAlumni',
      id_alumnis,
    });
    return res.deletedCount ?? id_alumnis.length;
  }

  const list = loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI);
  const idSet = new Set(id_alumnis);
  let deletedCount = 0;
  const remaining = list.filter((item) => {
    if (!idSet.has(item.id_alumni)) return true;
    if (
      session.user.role !== 'Super Admin' &&
      String(item.angkatan) !== String(session.user.angkatan_pic)
    ) {
      return true;
    }
    deletedCount++;
    return false;
  });
  saveLocal(STORAGE_KEYS.ALUMNI, remaining);
  return deletedCount;
}

export async function adminBatchUpdateAlumni(
  session: AuthSession,
  id_alumnis: string[],
  patch: Partial<AlumniRecord>
): Promise<number> {
  if (!id_alumnis.length) return 0;

  const cleanPatch: Partial<AlumniRecord> = {};
  const allowedKeys: (keyof AlumniRecord)[] = [
    'unit_sekolah',
    'jurusan_sma',
    'kota_domisili',
    'negara_domisili',
    'status_verifikasi',
    'status_studi',
    'status_aktivitas',
    'bersedia_mentor',
  ];
  allowedKeys.forEach((key) => {
    const val = patch[key];
    if (val !== undefined && String(val).trim() !== '') {
      (cleanPatch as Record<string, unknown>)[key] = val;
    }
  });

  if (Object.keys(cleanPatch).length === 0) {
    throw new Error('Pilih minimal satu kolom yang ingin diubah secara massal.');
  }

  const gasUrl = getGasUrl();
  if (gasUrl) {
    const res = await callGasPostWithSession<{ updatedCount?: number }>(gasUrl, session, {
      action: 'adminBatchUpdateAlumni',
      id_alumnis,
      payload: cleanPatch,
    });
    return res.updatedCount ?? id_alumnis.length;
  }

  const list = loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI);
  const idSet = new Set(id_alumnis);
  let updatedCount = 0;
  const nowIso = new Date().toISOString();

  const next = list.map((item) => {
    if (!idSet.has(item.id_alumni)) return item;
    if (
      session.user.role !== 'Super Admin' &&
      String(item.angkatan) !== String(session.user.angkatan_pic)
    ) {
      return item;
    }
    updatedCount++;
    return normalizeRecord({
      ...item,
      ...cleanPatch,
      updated_at: nowIso,
    });
  });

  saveLocal(STORAGE_KEYS.ALUMNI, next);
  return updatedCount;
}

export async function adminSetEmailNotif(
  session: AuthSession,
  enabled: boolean
): Promise<{ enabled: boolean; message: string }> {
  setEmailNotifEnabledLocal(enabled);
  const gasUrl = getGasUrl();
  if (gasUrl) {
    try {
      const res = await callGasPostWithSession<{ enabled: boolean; message: string }>(
        gasUrl,
        session,
        {
          action: 'adminSetEmailNotif',
          enabled,
        }
      );
      return {
        enabled: res.enabled,
        message: res.message,
      };
    } catch (err) {
      const fallbackMsg = err instanceof Error ? err.message : 'Gagal sinkron ke GS.';
      return {
        enabled,
        message: `Pengaturan lokal disimpan (${enabled ? 'Aktif' : 'Nonaktif'}), namun GS mengembalikan catatan: ${fallbackMsg}`,
      };
    }
  }
  return {
    enabled,
    message: enabled
      ? 'Notifikasi email otomatis saat alumni baru mendaftar DIAKTIFKAN.'
      : 'Notifikasi email otomatis saat alumni baru mendaftar DINONAKTIFKAN.',
  };
}

export async function adminAddAgendaCategory(
  session: AuthSession,
  categoryName: string
): Promise<{ categories: string[]; message: string }> {
  const cleaned = String(categoryName || '').trim();
  const categories = addCustomAgendaCategory(cleaned);
  if (!cleaned) {
    return { categories, message: 'Nama kategori agenda tidak boleh kosong.' };
  }

  const gasUrl = getGasUrl();
  if (gasUrl) {
    try {
      const res = await callGasPostWithSession<{
        agendaCategories?: string[];
        customAgendaCategories?: string[];
        message?: string;
      }>(gasUrl, session, {
        action: 'adminSaveAgendaCategory',
        nama_kategori: cleaned,
      });
      syncCustomCategoriesFromGas(res.agendaCategories, res.customAgendaCategories);
      return {
        categories: getAgendaCategories(),
        message:
          res.message || `Kategori agenda "${cleaned}" berhasil disimpan ke database Google Sheets.`,
      };
    } catch (err) {
      const fallbackMsg = err instanceof Error ? err.message : 'Gagal sinkron ke GS.';
      return {
        categories,
        message: `Kategori "${cleaned}" tersimpan lokal, namun database mengembalikan catatan: ${fallbackMsg}`,
      };
    }
  }

  return {
    categories,
    message: `Kategori agenda "${cleaned}" berhasil ditambahkan.`,
  };
}

export async function adminDeleteAgendaCategory(
  session: AuthSession,
  categoryName: string
): Promise<{ categories: string[]; message: string }> {
  const cleaned = String(categoryName || '').trim();
  const categories = removeCustomAgendaCategory(cleaned);

  const gasUrl = getGasUrl();
  if (gasUrl && cleaned) {
    try {
      const res = await callGasPostWithSession<{
        agendaCategories?: string[];
        customAgendaCategories?: string[];
        message?: string;
      }>(gasUrl, session, {
        action: 'adminDeleteAgendaCategory',
        nama_kategori: cleaned,
      });
      syncCustomCategoriesFromGas(res.agendaCategories, res.customAgendaCategories);
      return {
        categories: getAgendaCategories(),
        message:
          res.message || `Kategori kustom "${cleaned}" berhasil dihapus dari database Google Sheets.`,
      };
    } catch (err) {
      const fallbackMsg = err instanceof Error ? err.message : 'Gagal sinkron ke GS.';
      return {
        categories,
        message: `Kategori kustom "${cleaned}" dihapus secara lokal, catatan database: ${fallbackMsg}`,
      };
    }
  }

  return {
    categories,
    message: `Kategori kustom "${cleaned}" dihapus dari daftar pilihan.`,
  };
}

export async function adminSetAutoSync(
  session: AuthSession,
  enabled: boolean
): Promise<{ enabled: boolean; message: string }> {
  setAutoSyncEnabled(enabled);
  const gasUrl = getGasUrl();
  if (gasUrl) {
    try {
      const res = await callGasPostWithSession<{ enabled: boolean; message?: string }>(
        gasUrl,
        session,
        {
          action: 'adminSetAutoSync',
          enabled,
        }
      );
      return {
        enabled: typeof res.enabled === 'boolean' ? res.enabled : enabled,
        message:
          res.message ||
          (enabled
            ? 'Sinkronisasi otomatis 10 menit DIAKTIFKAN & tersimpan di database.'
            : 'Sinkronisasi otomatis 10 menit DINONAKTIFKAN & tersimpan di database.'),
      };
    } catch (err) {
      const fallbackMsg = err instanceof Error ? err.message : 'Gagal sinkron ke GS.';
      return {
        enabled,
        message: `Auto-Sync 10 menit disimpan lokal (${enabled ? 'Aktif' : 'Nonaktif'}), catatan database: ${fallbackMsg}`,
      };
    }
  }
  return {
    enabled,
    message: enabled
      ? 'Sinkronisasi otomatis kirim data ke Database setiap 10 menit DIAKTIFKAN.'
      : 'Sinkronisasi otomatis 10 menit DINONAKTIFKAN.',
  };
}

export async function adminSaveSettingsPatch(
  patch: Record<string, string | boolean>
): Promise<void> {
  const gasUrl = getGasUrl();
  const session = getStoredSession();
  if (!gasUrl || !session || session.token.startsWith('local-demo-')) return;
  try {
    await callGasPostWithSession(gasUrl, session, {
      action: 'adminSetSettings',
      settings: patch,
    });
  } catch {
    // Abaikan error silent agar UI tema/tampilan tetap responsif
  }
}

export async function syncPushToGas(
  session: AuthSession,
  recordsOverride?: AlumniRecord[],
  infoOverride?: InfoReuni[],
  categoriesOverride?: string[],
  usersOverride?: AdminUser[]
): Promise<{
  syncedCount: number;
  addedCount?: number;
  updatedCount?: number;
  infoSyncedCount?: number;
  categoryCount?: number;
  userAddedCount?: number;
  userUpdatedCount?: number;
  message: string;
  syncedAt: string;
  lastSyncBy: string;
}> {
  const gasUrl = getGasUrl();
  if (!gasUrl) {
    throw new Error(
      'Link Google Apps Script (GS) belum diatur. Masukkan Link GS terlebih dahulu di tab Database.'
    );
  }
  const isSuperAdmin = session.user.role === 'Super Admin';
  const rawAlumni =
    recordsOverride !== undefined
      ? recordsOverride.map(normalizeRecord)
      : loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI).map(normalizeRecord);

  const sourceRecords = isSuperAdmin
    ? rawAlumni
    : rawAlumni.filter((a) => String(a.angkatan) === String(session.user.angkatan_pic));

  const rawInfo =
    infoOverride !== undefined
      ? infoOverride
      : loadLocal<InfoReuni[]>(STORAGE_KEYS.INFO, INITIAL_INFO_REUNI);

  const sourceInfo = isSuperAdmin
    ? rawInfo
    : rawInfo.filter((i) => i.target_angkatan === `Angkatan ${session.user.angkatan_pic}`);

  const categoriesToPush =
    categoriesOverride !== undefined ? categoriesOverride : getAgendaCategories(rawInfo);

  const defaultCatSet = new Set(DEFAULT_AGENDA_CATEGORIES.map((c) => c.toLowerCase()));
  const customCategoriesToPush = Array.from(
    new Set(
      [...getCustomAgendaCategories(), ...categoriesToPush]
        .map((c) => String(c || '').trim())
        .filter((c) => c && !defaultCatSet.has(c.toLowerCase()))
    )
  );

  const branding = getStoredBranding();
  const settingsToPush = {
    emailNotifEnabled: getEmailNotifEnabled(),
    autoSyncEnabled: getAutoSyncEnabled(),
    themeMode: getThemeModeLocal(),
    defaultDirektoriView: getDirektoriGroupByUnit() ? 'grouped' : 'list',
    spreadsheetUrl: getSpreadsheetUrl(),
    gasUrl,
    appName: branding.appName,
    appTagline: branding.appTagline,
    logoUrl: branding.logoUrl,
    bannerUrl: branding.bannerUrl,
    pdfExportColumns: getPdfExportColumns().join(','),
  };

  const usersToPush = isSuperAdmin
    ? (usersOverride !== undefined ? usersOverride : loadStoredUsersRaw()).filter((u) => u.email)
    : [];

  let res: {
    syncedCount: number;
    addedCount?: number;
    updatedCount?: number;
    infoSyncedCount?: number;
    categoryCount?: number;
    userAddedCount?: number;
    userUpdatedCount?: number;
    agendaCategories?: string[];
    customAgendaCategories?: string[];
    lastSyncAt?: string;
    lastSyncBy?: string;
    message?: string;
  };
  try {
    res = await callGasPostWithSession(gasUrl, session, {
      action: 'adminSyncPush',
      alumni: sourceRecords,
      infoReuni: sourceInfo,
      agendaCategories: categoriesToPush,
      customAgendaCategories: customCategoriesToPush,
      syncCategoriesExact: isSuperAdmin,
      settings: settingsToPush,
      ...(isSuperAdmin ? { users: usersToPush } : {}),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('Action POST tidak dikenali')) {
      throw new Error(
        'Script Code.gs di Google Apps Script Anda masih versi lama dan belum mendukung Kirim Data v2.17.0. Salin Code.gs v2.17.0 dari tab Database, jalankan setupInitialDatabase(), lalu Deploy > Manage deployments > New version.'
      );
    }
    throw err;
  }

  if (isSuperAdmin) {
    saveLocal(STORAGE_KEYS.ALUMNI, sourceRecords);
    saveLocal(STORAGE_KEYS.INFO, sourceInfo);
    if (usersToPush.length > 0) {
      saveLocal(STORAGE_KEYS.USERS, usersToPush);
    }
  }
  syncCustomCategoriesFromGas(res.agendaCategories, res.customAgendaCategories);

  const syncedAt = res.lastSyncAt || new Date().toISOString();
  const syncedBy = res.lastSyncBy || `${session.user.nama_lengkap} (${session.user.role})`;
  setLastSyncAt(syncedAt);
  setLastSyncBy(syncedBy);
  const syncedTotal = res.syncedCount ?? sourceRecords.length;
  const infoTotal = res.infoSyncedCount ?? 0;
  const catTotal = res.categoryCount ?? categoriesToPush.length;
  return {
    syncedCount: syncedTotal,
    addedCount: res.addedCount,
    updatedCount: res.updatedCount,
    infoSyncedCount: infoTotal,
    categoryCount: catTotal,
    userAddedCount: res.userAddedCount,
    userUpdatedCount: res.userUpdatedCount,
    message:
      res.message ||
      `Kirim semua data ke Database berhasil! ${syncedTotal} data alumni, ${infoTotal} agenda reuni, ${catTotal} kategori & seluruh pengaturan aplikasi disinkronkan ke Google Sheets.`,
    syncedAt,
    lastSyncBy: syncedBy,
  };
}

export async function syncPullFromGas(session: AuthSession): Promise<{
  alumni: AlumniRecord[];
  infoReuni: InfoReuni[];
  users: AdminUser[];
  agendaCategories?: string[];
  emailNotifEnabled?: boolean;
  autoSyncEnabled?: boolean;
  themeMode?: 'light' | 'dark';
  defaultDirektoriView?: 'grouped' | 'list';
  spreadsheetUrl?: string;
  spreadsheetName?: string;
  gasUrl?: string;
  lastSyncBy?: string;
  appName?: string;
  appTagline?: string;
  logoUrl?: string;
  bannerUrl?: string;
  pdfExportColumns?: string[];
  syncedAt: string;
  message: string;
}> {
  const gasUrl = getGasUrl();
  if (!gasUrl) {
    throw new Error(
      'Link Google Apps Script (GS) belum diatur. Masukkan Link GS terlebih dahulu di tab Database.'
    );
  }

  type PullPayload = {
    alumni: AlumniRecord[];
    infoReuni: InfoReuni[];
    users: AdminUser[];
    agendaCategories?: string[];
    customAgendaCategories?: string[];
    emailNotifEnabled?: boolean;
    autoSyncEnabled?: boolean;
    themeMode?: string;
    defaultDirektoriView?: string;
    lastSyncAt?: string;
    lastSyncBy?: string;
    spreadsheetUrl?: string;
    spreadsheetName?: string;
    gasUrl?: string;
    appName?: string;
    appTagline?: string;
    logoUrl?: string;
    bannerUrl?: string;
    pdfExportColumns?: string | string[];
  };

  let res: PullPayload;
  try {
    res = await callGasPostWithSession<PullPayload>(gasUrl, session, {
      action: 'adminSyncPull',
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('Action POST tidak dikenali')) {
      res = await callGasPostWithSession<PullPayload>(gasUrl, session, {
        action: 'getAdminDashboard',
      });
    } else {
      throw err;
    }
  }

  const normalizedAlumni = (res.alumni || []).map(normalizeRecord);
  const infoReuni = res.infoReuni || [];
  const mergedUsers = mergeUsersWithLocalPasswords(res.users || []);

  // Perbarui cache lokal agar arsip lokal dan dashboard sinkron dengan database GS
  if (session.user.role === 'Super Admin') {
    saveLocal(STORAGE_KEYS.ALUMNI, normalizedAlumni);
    saveLocal(STORAGE_KEYS.INFO, infoReuni);
    if (mergedUsers.length > 0) {
      saveLocal(STORAGE_KEYS.USERS, mergedUsers);
    }
  } else {
    const existingLocal = loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI);
    const otherAngkatan = existingLocal.filter(
      (a) => String(a.angkatan) !== String(session.user.angkatan_pic)
    );
    saveLocal(STORAGE_KEYS.ALUMNI, [...normalizedAlumni, ...otherAngkatan]);
  }
  applyPulledSettingsFromGas(res);

  const syncedAt = res.lastSyncAt || new Date().toISOString();
  setLastSyncAt(syncedAt);
  if (res.lastSyncBy) {
    setLastSyncBy(res.lastSyncBy);
  }
  const syncedCategories = getAgendaCategories(infoReuni);
  const syncedPdfCols = res.pdfExportColumns
    ? parsePdfColumnsList(res.pdfExportColumns)
    : getPdfExportColumns();

  return {
    alumni: normalizedAlumni,
    infoReuni,
    users: mergedUsers,
    agendaCategories: syncedCategories,
    emailNotifEnabled: res.emailNotifEnabled,
    autoSyncEnabled: res.autoSyncEnabled,
    themeMode: res.themeMode === 'dark' ? 'dark' : res.themeMode === 'light' ? 'light' : undefined,
    defaultDirektoriView:
      res.defaultDirektoriView === 'list'
        ? 'list'
        : res.defaultDirektoriView === 'grouped'
          ? 'grouped'
          : undefined,
    spreadsheetUrl: res.spreadsheetUrl,
    spreadsheetName: res.spreadsheetName,
    gasUrl: res.gasUrl,
    lastSyncBy: res.lastSyncBy,
    appName: res.appName,
    appTagline: res.appTagline,
    logoUrl: res.logoUrl,
    bannerUrl: res.bannerUrl,
    pdfExportColumns: syncedPdfCols,
    syncedAt,
    message: `Tarik semua data dari Database berhasil! Memuat ${normalizedAlumni.length} alumni, ${infoReuni.length} agenda, ${syncedCategories.length} kategori${mergedUsers.length > 0 ? `, ${mergedUsers.length} akun pengurus` : ''} & seluruh pengaturan branding/aplikasi.`,
  };
}

export async function linkSpreadsheetToGas(
  session: AuthSession,
  spreadsheetUrl: string
): Promise<{
  spreadsheetId?: string;
  spreadsheetName?: string;
  spreadsheetUrl?: string;
  message: string;
}> {
  const trimmed = String(spreadsheetUrl || '').trim();
  setSpreadsheetUrl(trimmed);
  if (!trimmed) {
    return {
      message: 'Link Google Spreadsheet dikosongkan.',
    };
  }

  const gasUrl = getGasUrl();
  if (!gasUrl) {
    return {
      spreadsheetUrl: formatSpreadsheetOpenUrl(trimmed),
      message:
        'Link Google Spreadsheet disimpan dan disisipkan ke Code.gs. Simpan & sambungkan Link GS agar link Spreadsheet ini ditautkan ke Apps Script.',
    };
  }

  const res = await callGasPostWithSession<{
    spreadsheetId?: string;
    spreadsheetName?: string;
    spreadsheetUrl?: string;
    message?: string;
  }>(gasUrl, session, {
    action: 'setSpreadsheetLink',
    spreadsheet_url: trimmed,
  });
  if (res.spreadsheetUrl) {
    setSpreadsheetUrl(res.spreadsheetUrl);
  }
  return {
    spreadsheetId: res.spreadsheetId,
    spreadsheetName: res.spreadsheetName,
    spreadsheetUrl: res.spreadsheetUrl || formatSpreadsheetOpenUrl(trimmed),
    message:
      res.message ||
      `Spreadsheet "${res.spreadsheetName || trimmed}" berhasil ditautkan ke Google Apps Script!`,
  };
}

export interface ParsedBackupPayload {
  alumni: AlumniRecord[];
  infoReuni: InfoReuni[];
  users?: AdminUser[];
  agendaCategories?: string[];
  settings?: {
    email_notif_enabled?: boolean;
    auto_sync_10m?: boolean;
    theme_mode?: 'light' | 'dark';
    default_direktori_view?: 'grouped' | 'list';
    pdf_export_columns?: string[];
    app_name?: string;
    app_tagline?: string;
    logo_url?: string;
    banner_url?: string;
    spreadsheet_url?: string;
    gas_url?: string;
  };
  metadata?: {
    exported_at?: string;
    exported_by?: string;
    scope?: string;
  };
}

export function parseDatabaseBackupJson(rawText: string): ParsedBackupPayload {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('File bukan format JSON yang valid. Pastikan Anda memilih file hasil Backup JSON.');
  }

  let alumniRaw: unknown[] = [];
  let infoRaw: unknown[] = [];
  let usersRaw: unknown[] = [];
  let categoriesRaw: unknown[] = [];
  let settingsRaw: Record<string, unknown> | undefined;
  let metadata: ParsedBackupPayload['metadata'];

  if (Array.isArray(parsed)) {
    alumniRaw = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (obj.metadata && typeof obj.metadata === 'object') {
      metadata = obj.metadata as ParsedBackupPayload['metadata'];
    }
    if (obj.data && typeof obj.data === 'object') {
      const dataObj = obj.data as Record<string, unknown>;
      if (Array.isArray(dataObj.alumni)) alumniRaw = dataObj.alumni;
      if (Array.isArray(dataObj.info_reuni)) infoRaw = dataObj.info_reuni;
      else if (Array.isArray(dataObj.infoReuni)) infoRaw = dataObj.infoReuni;
      if (Array.isArray(dataObj.users)) usersRaw = dataObj.users;
      if (Array.isArray(dataObj.agenda_categories)) categoriesRaw = dataObj.agenda_categories;
      else if (Array.isArray(dataObj.agendaCategories)) categoriesRaw = dataObj.agendaCategories;
      if (dataObj.settings && typeof dataObj.settings === 'object') {
        settingsRaw = dataObj.settings as Record<string, unknown>;
      }
    } else {
      if (Array.isArray(obj.alumni)) alumniRaw = obj.alumni;
      if (Array.isArray(obj.info_reuni)) infoRaw = obj.info_reuni;
      else if (Array.isArray(obj.infoReuni)) infoRaw = obj.infoReuni;
      if (Array.isArray(obj.users)) usersRaw = obj.users;
      if (Array.isArray(obj.agenda_categories)) categoriesRaw = obj.agenda_categories;
      else if (Array.isArray(obj.agendaCategories)) categoriesRaw = obj.agendaCategories;
      if (obj.settings && typeof obj.settings === 'object') {
        settingsRaw = obj.settings as Record<string, unknown>;
      }
    }
  }

  const validAlumni = alumniRaw
    .filter((item): item is AlumniRecord => {
      if (!item || typeof item !== 'object') return false;
      const rec = item as Partial<AlumniRecord>;
      return Boolean(rec.nama_lengkap && rec.angkatan);
    })
    .map((item) =>
      normalizeRecord({
        ...item,
        id_alumni:
          item.id_alumni ||
          `TRK-${item.tahun_lulus || '2026'}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
        updated_at: item.updated_at || new Date().toISOString(),
      })
    );

  const validInfo = infoRaw.filter((item): item is InfoReuni => {
    if (!item || typeof item !== 'object') return false;
    const inf = item as Partial<InfoReuni>;
    return Boolean(inf.judul);
  });

  const validUsers = usersRaw
    .filter((item): item is AdminUser => {
      if (!item || typeof item !== 'object') return false;
      const u = item as Partial<AdminUser>;
      return Boolean(u.email && u.nama_lengkap);
    })
    .map((u, i) => ({
      ...u,
      user_id: u.user_id || `USR-${String(i + 1).padStart(3, '0')}`,
      email: String(u.email).toLowerCase().trim(),
      role: (u.role || 'Koordinator Angkatan') as AdminUser['role'],
      unit_sekolah: u.unit_sekolah || 'ALL',
      angkatan_pic: String(u.angkatan_pic || 'ALL'),
      status_akun: (u.status_akun || 'Aktif') as AdminUser['status_akun'],
      last_login: u.last_login || '',
    }));

  const validCategories = Array.from(
    new Set(categoriesRaw.map((c) => String(c || '').trim()).filter(Boolean))
  );

  const parsedSettings = settingsRaw
    ? {
        ...(typeof settingsRaw.email_notif_enabled === 'boolean'
          ? { email_notif_enabled: settingsRaw.email_notif_enabled }
          : {}),
        ...(typeof settingsRaw.auto_sync_10m === 'boolean'
          ? { auto_sync_10m: settingsRaw.auto_sync_10m }
          : {}),
        ...(settingsRaw.theme_mode === 'dark' || settingsRaw.theme_mode === 'light'
          ? { theme_mode: settingsRaw.theme_mode as 'light' | 'dark' }
          : {}),
        ...(settingsRaw.default_direktori_view === 'grouped' ||
        settingsRaw.default_direktori_view === 'list'
          ? { default_direktori_view: settingsRaw.default_direktori_view as 'grouped' | 'list' }
          : {}),
        ...(settingsRaw.pdf_export_columns !== undefined
          ? { pdf_export_columns: parsePdfColumnsList(settingsRaw.pdf_export_columns) }
          : {}),
        ...(settingsRaw.app_name ? { app_name: String(settingsRaw.app_name) } : {}),
        ...(settingsRaw.app_tagline ? { app_tagline: String(settingsRaw.app_tagline) } : {}),
        ...(settingsRaw.logo_url !== undefined ? { logo_url: String(settingsRaw.logo_url) } : {}),
        ...(settingsRaw.banner_url !== undefined ? { banner_url: String(settingsRaw.banner_url) } : {}),
        ...(settingsRaw.spreadsheet_url ? { spreadsheet_url: String(settingsRaw.spreadsheet_url) } : {}),
        ...(settingsRaw.gas_url ? { gas_url: String(settingsRaw.gas_url) } : {}),
      }
    : undefined;

  if (
    validAlumni.length === 0 &&
    validInfo.length === 0 &&
    validUsers.length === 0 &&
    validCategories.length === 0 &&
    !parsedSettings
  ) {
    throw new Error(
      'File JSON tidak berisi data alumni atau agenda reuni JEJAK TARKI yang dapat dipulihkan.'
    );
  }

  return {
    alumni: validAlumni,
    infoReuni: validInfo,
    users: validUsers.length > 0 ? validUsers : undefined,
    agendaCategories: validCategories.length > 0 ? validCategories : undefined,
    settings: parsedSettings,
    metadata,
  };
}

export async function restoreDatabaseBackupJson(
  session: AuthSession,
  backup: ParsedBackupPayload,
  options: {
    mode: 'merge' | 'replace';
    syncToDatabase?: boolean;
  }
): Promise<{
  restoredAlumniCount: number;
  restoredInfoCount: number;
  syncedToDatabase: boolean;
  message: string;
}> {
  const isSuperAdmin = session.user.role === 'Super Admin';
  const incomingAlumni = isSuperAdmin
    ? backup.alumni
    : backup.alumni.filter((a) => String(a.angkatan) === String(session.user.angkatan_pic));

  const incomingInfo = isSuperAdmin
    ? backup.infoReuni
    : backup.infoReuni.filter((i) => i.target_angkatan === `Angkatan ${session.user.angkatan_pic}`);

  const incomingUsers = isSuperAdmin && backup.users ? backup.users : [];
  const incomingCategories = backup.agendaCategories || [];

  if (
    incomingAlumni.length === 0 &&
    incomingInfo.length === 0 &&
    incomingUsers.length === 0 &&
    incomingCategories.length === 0 &&
    !backup.settings
  ) {
    throw new Error(
      isSuperAdmin
        ? 'Tidak ada data valid di dalam file backup untuk dipulihkan.'
        : `File backup tidak memiliki data untuk Angkatan ${session.user.angkatan_pic}.`
    );
  }

  const currentAlumni = loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI).map(
    normalizeRecord
  );
  const currentInfo = loadLocal<InfoReuni[]>(STORAGE_KEYS.INFO, INITIAL_INFO_REUNI);

  let nextAlumni: AlumniRecord[];
  if (options.mode === 'replace') {
    if (isSuperAdmin) {
      nextAlumni = incomingAlumni;
    } else {
      const otherAngkatan = currentAlumni.filter(
        (a) => String(a.angkatan) !== String(session.user.angkatan_pic)
      );
      nextAlumni = [...incomingAlumni, ...otherAngkatan];
    }
  } else {
    const mergedMap = new Map<string, AlumniRecord>();
    currentAlumni.forEach((a) => mergedMap.set(a.id_alumni, a));
    incomingAlumni.forEach((item) => {
      const byId = mergedMap.get(item.id_alumni);
      if (byId) {
        mergedMap.set(item.id_alumni, item);
        return;
      }
      const normEmail = item.email.toLowerCase().trim();
      const normWa = normalizePhone(item.no_whatsapp);
      let existingKey: string | undefined;
      for (const [k, v] of mergedMap.entries()) {
        if (
          (normEmail && v.email.toLowerCase().trim() === normEmail) ||
          (normWa.length >= 8 && normalizePhone(v.no_whatsapp) === normWa)
        ) {
          existingKey = k;
          break;
        }
      }
      if (existingKey) {
        mergedMap.set(existingKey, { ...item, id_alumni: existingKey });
      } else {
        mergedMap.set(item.id_alumni, item);
      }
    });
    nextAlumni = Array.from(mergedMap.values());
  }

  let nextInfo: InfoReuni[] = currentInfo;
  if (incomingInfo.length > 0) {
    if (options.mode === 'replace' && isSuperAdmin) {
      nextInfo = incomingInfo;
    } else {
      const infoMap = new Map<string, InfoReuni>();
      currentInfo.forEach((i) => infoMap.set(i.info_id, i));
      incomingInfo.forEach((i) => infoMap.set(i.info_id, i));
      nextInfo = Array.from(infoMap.values());
    }
  }

  saveLocal(STORAGE_KEYS.ALUMNI, nextAlumni);
  saveLocal(STORAGE_KEYS.INFO, nextInfo);

  let nextUsersForSync: AdminUser[] | undefined;
  if (isSuperAdmin && incomingUsers.length > 0) {
    const currentUsers = loadStoredUsersRaw();
    if (options.mode === 'replace') {
      nextUsersForSync = incomingUsers;
    } else {
      const userMap = new Map<string, AdminUser>();
      currentUsers.forEach((u) => userMap.set(u.email.toLowerCase().trim(), u));
      incomingUsers.forEach((u) => userMap.set(u.email.toLowerCase().trim(), u));
      nextUsersForSync = Array.from(userMap.values());
    }
    saveLocal(STORAGE_KEYS.USERS, nextUsersForSync);
  }

  if (incomingCategories.length > 0) {
    if (options.mode === 'replace' && isSuperAdmin) {
      saveCustomAgendaCategoriesLocal(incomingCategories);
    } else {
      saveCustomAgendaCategoriesLocal([...getCustomAgendaCategories(), ...incomingCategories]);
    }
  }
  if (isSuperAdmin && backup.settings) {
    if (typeof backup.settings.email_notif_enabled === 'boolean') {
      setEmailNotifEnabledLocal(backup.settings.email_notif_enabled);
    }
    if (typeof backup.settings.auto_sync_10m === 'boolean') {
      setAutoSyncEnabled(backup.settings.auto_sync_10m);
    }
    if (backup.settings.theme_mode === 'dark' || backup.settings.theme_mode === 'light') {
      setThemeModeLocal(backup.settings.theme_mode);
    }
    if (
      backup.settings.default_direktori_view === 'grouped' ||
      backup.settings.default_direktori_view === 'list'
    ) {
      setDirektoriGroupByUnit(backup.settings.default_direktori_view === 'grouped');
    }
    if (backup.settings.pdf_export_columns && backup.settings.pdf_export_columns.length > 0) {
      setPdfExportColumnsLocal(backup.settings.pdf_export_columns);
    }
    if (backup.settings.spreadsheet_url && !getSpreadsheetUrl()) {
      setSpreadsheetUrl(backup.settings.spreadsheet_url);
    }
    if (backup.settings.gas_url && !getGasUrl()) {
      setGasUrl(backup.settings.gas_url);
    }
    if (
      backup.settings.app_name ||
      backup.settings.app_tagline ||
      backup.settings.logo_url !== undefined ||
      backup.settings.banner_url !== undefined
    ) {
      saveStoredBranding({
        ...(backup.settings.app_name ? { appName: backup.settings.app_name } : {}),
        ...(backup.settings.app_tagline ? { appTagline: backup.settings.app_tagline } : {}),
        ...(backup.settings.logo_url !== undefined ? { logoUrl: backup.settings.logo_url } : {}),
        ...(backup.settings.banner_url !== undefined ? { bannerUrl: backup.settings.banner_url } : {}),
      });
    }
  }

  let syncedToDatabase = false;
  let syncNote = '';
  if (options.syncToDatabase && getGasUrl()) {
    try {
      const syncRes = await syncPushToGas(
        session,
        incomingAlumni,
        incomingInfo,
        incomingCategories.length > 0 ? incomingCategories : getAgendaCategories(nextInfo),
        nextUsersForSync
      );
      syncedToDatabase = true;
      syncNote = ` (${syncRes.syncedCount} alumni, agenda, kategori & pengaturan ikut dikirim ke Google Sheets)`;
    } catch (err) {
      syncNote = ` (Tersimpan lokal, namun gagal kirim ke Database: ${
        err instanceof Error ? err.message : 'kesalahan koneksi'
      })`;
    }
  }

  return {
    restoredAlumniCount: incomingAlumni.length,
    restoredInfoCount: incomingInfo.length,
    syncedToDatabase,
    message: `Restore JSON berhasil (${
      options.mode === 'replace' ? 'Timpa Data' : 'Gabung & Perbarui'
    })! Memulihkan ${incomingAlumni.length} data alumni dan ${incomingInfo.length} agenda reuni.${syncNote}`,
  };
}

export async function adminSeedSampleAlumniPerSchool(
  session: AuthSession,
  currentAlumni?: AlumniRecord[]
): Promise<{
  addedCount: number;
  updatedCount: number;
  schoolCount: number;
  totalSampleCount: number;
  syncedToDatabase: boolean;
  syncedAt?: string;
  lastSyncBy?: string;
  message: string;
}> {
  const isSuperAdmin = session.user.role === 'Super Admin';
  const forcedAngkatan = isSuperAdmin ? undefined : Number(session.user.angkatan_pic) || 1;
  const sampleRecords = createSampleAlumniPerSchool(forcedAngkatan).map(normalizeRecord);

  const storedLocal = loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI).map(
    normalizeRecord
  );
  const baseList =
    currentAlumni && currentAlumni.length > 0
      ? currentAlumni.map(normalizeRecord)
      : storedLocal;

  const mergedMap = new Map<string, AlumniRecord>();
  if (!isSuperAdmin) {
    storedLocal.forEach((a) => mergedMap.set(a.id_alumni, a));
  }
  baseList.forEach((a) => mergedMap.set(a.id_alumni, a));

  let addedCount = 0;
  let updatedCount = 0;

  sampleRecords.forEach((sample) => {
    if (mergedMap.has(sample.id_alumni)) {
      mergedMap.set(sample.id_alumni, sample);
      updatedCount++;
      return;
    }

    const normEmail = sample.email.toLowerCase().trim();
    const normWa = normalizePhone(sample.no_whatsapp);
    let existingId: string | undefined;
    for (const [id, existing] of mergedMap.entries()) {
      if (
        (normEmail && existing.email.toLowerCase().trim() === normEmail) ||
        (normWa.length >= 8 && normalizePhone(existing.no_whatsapp) === normWa)
      ) {
        existingId = id;
        break;
      }
    }

    if (existingId) {
      mergedMap.set(existingId, { ...sample, id_alumni: existingId });
      updatedCount++;
    } else {
      mergedMap.set(sample.id_alumni, sample);
      addedCount++;
    }
  });

  const nextAlumniList = Array.from(mergedMap.values());
  saveLocal(STORAGE_KEYS.ALUMNI, nextAlumniList);

  const gasUrl = getGasUrl();
  if (gasUrl) {
    const syncRes = await syncPushToGas(session, nextAlumniList);
    return {
      addedCount,
      updatedCount,
      schoolCount: TARAKANITA_SCHOOL_UNITS.length,
      totalSampleCount: sampleRecords.length,
      syncedToDatabase: true,
      syncedAt: syncRes.syncedAt,
      lastSyncBy: syncRes.lastSyncBy,
      message: `Berhasil mengisi ${sampleRecords.length} contoh data alumni (2 data × ${TARAKANITA_SCHOOL_UNITS.length} unit sekolah: ${addedCount} baru, ${updatedCount} diperbarui) dan langsung dikirim ke Database Google Sheets!`,
    };
  }

  return {
    addedCount,
    updatedCount,
    schoolCount: TARAKANITA_SCHOOL_UNITS.length,
    totalSampleCount: sampleRecords.length,
    syncedToDatabase: false,
    message: `Berhasil mengisi ${sampleRecords.length} contoh data alumni (2 data × ${TARAKANITA_SCHOOL_UNITS.length} unit sekolah: ${addedCount} baru, ${updatedCount} diperbarui) ke penyimpanan lokal!`,
  };
}



