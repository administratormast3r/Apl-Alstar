import {
  ANGKATAN_LIST,
  INITIAL_ALUMNI,
  INITIAL_INFO_REUNI,
  INITIAL_USERS,
} from '../data/seedData';
import {
  AdminUser,
  AlumniRecord,
  DEFAULT_AGENDA_CATEGORIES,
  InfoReuni,
} from '../types/alumni';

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
  LAST_SYNC_AT: 'jejak_tarki_last_sync_at_v1',
  SESSION: 'jejak_tarki_session_v1',
};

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
}

export function getSpreadsheetUrl(): string {
  return localStorage.getItem(STORAGE_KEYS.SPREADSHEET_URL) || '';
}

export function setSpreadsheetUrl(url: string): void {
  const trimmed = String(url || '').trim();
  if (!trimmed) {
    localStorage.removeItem(STORAGE_KEYS.SPREADSHEET_URL);
    return;
  }
  const normalized =
    !trimmed.includes('/') && !trimmed.includes('.') && trimmed.length >= 20
      ? trimmed
      : normalizeConnectionUrl(trimmed);
  localStorage.setItem(STORAGE_KEYS.SPREADSHEET_URL, normalized);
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

export function getLastSyncAt(): string {
  return localStorage.getItem(STORAGE_KEYS.LAST_SYNC_AT) || '';
}

export function setLastSyncAt(iso: string): void {
  if (iso) localStorage.setItem(STORAGE_KEYS.LAST_SYNC_AT, iso);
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

function loadUsersLocal(): AdminUser[] {
  const users = loadLocal<AdminUser[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
  const seenEmails = new Set<string>();
  const uniqueUsers: AdminUser[] = [];
  for (const u of users) {
    const emailKey = String(u.email || '').toLowerCase().trim();
    if (emailKey && !seenEmails.has(emailKey)) {
      seenEmails.add(emailKey);
      uniqueUsers.push(u);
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
    unit_sekolah: r.unit_sekolah || 'SMA Tarakanita Citra Raya',
    angkatan: Number.isFinite(angkatanNum) && angkatanNum > 0 ? angkatanNum : 1,
    tahun_lulus: Number.isFinite(tahunNum) && tahunNum > 0 ? tahunNum : 2005,
    no_whatsapp: normalizeWaPhone(r.no_whatsapp),
    tanggal_lahir: normalizeDateStr(r.tanggal_lahir),
    email: String(r.email || '').toLowerCase().trim(),
    status_verifikasi: r.status_verifikasi || 'Menunggu Verifikasi',
  };
}

function mergeUsersWithLocalPasswords(remoteUsers: AdminUser[]): AdminUser[] {
  const localUsers = loadUsersLocal();
  return remoteUsers.map((u) => {
    const emailKey = String(u.email || '').toLowerCase().trim();
    const matchedLocal = localUsers.find(
      (lu) =>
        (lu.user_id && lu.user_id === u.user_id) ||
        lu.email.toLowerCase().trim() === emailKey
    );
    const plain =
      u.password && String(u.password).trim() !== ''
        ? String(u.password)
        : matchedLocal?.password || '';
    return {
      ...u,
      password: plain,
      angkatan_pic: String(u.angkatan_pic || 'ALL'),
    };
  });
}

/* =========================================================================
 * PUBLIC API
 * ========================================================================= */

export async function fetchPublicData(): Promise<{
  alumni: AlumniRecord[];
  infoReuni: InfoReuni[];
  source: 'google_sheets' | 'local_demo';
}> {
  const gasUrl = getGasUrl();
  if (gasUrl) {
    const data = await callGasGet<{ alumni: AlumniRecord[]; infoReuni: InfoReuni[] }>(gasUrl, {
      action: 'getPublicData',
    });
    return {
      alumni: (data.alumni || []).map(normalizeRecord),
      infoReuni: data.infoReuni || [],
      source: 'google_sheets',
    };
  }

  const alumni = loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI).map(normalizeRecord);
  const infoReuni = loadLocal<InfoReuni[]>(STORAGE_KEYS.INFO, INITIAL_INFO_REUNI);
  return { alumni, infoReuni, source: 'local_demo' };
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

export async function upgradeLocalSessionToGas(session: AuthSession): Promise<AuthSession> {
  const gasUrl = getGasUrl();
  if (!gasUrl || !session.token.startsWith('local-demo-')) {
    return session;
  }
  const email = session.user.email.toLowerCase().trim();
  if (email === 'admin@tarakanita.sch.id') {
    return await loginAdmin('admin@tarakanita.sch.id', '@Admin123456');
  }
  const localUser = loadUsersLocal().find((u) => u.email.toLowerCase().trim() === email);
  if (localUser?.password) {
    return await loginAdmin(localUser.email, localUser.password);
  }
  return session;
}

async function callGasPostWithSession<T>(
  gasUrl: string,
  session: AuthSession,
  body: Record<string, unknown>
): Promise<T> {
  let activeSession = session;
  if (activeSession.token.startsWith('local-demo-')) {
    activeSession = await upgradeLocalSessionToGas(activeSession);
  }

  try {
    return await callGasPost<T>(gasUrl, {
      ...body,
      token: activeSession.token,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    const isTokenErr =
      msg.includes('Sesi tidak valid') ||
      msg.includes('Tanda tangan sesi tidak valid') ||
      msg.includes('Sesi berakhir');

    if (
      isTokenErr &&
      activeSession.user.email.toLowerCase().trim() === 'admin@tarakanita.sch.id'
    ) {
      try {
        const refreshed = await loginAdmin('admin@tarakanita.sch.id', '@Admin123456');
        return await callGasPost<T>(gasUrl, {
          ...body,
          token: refreshed.token,
        });
      } catch {
        throw err;
      }
    }
    throw err;
  }
}

export async function fetchAdminDashboard(session: AuthSession): Promise<{
  alumni: AlumniRecord[];
  infoReuni: InfoReuni[];
  users: AdminUser[];
  emailNotifEnabled?: boolean;
  spreadsheetUrl?: string;
  spreadsheetName?: string;
}> {
  const gasUrl = getGasUrl();
  if (gasUrl) {
    const res = await callGasPostWithSession<{
      alumni: AlumniRecord[];
      infoReuni: InfoReuni[];
      users: AdminUser[];
      emailNotifEnabled?: boolean;
      spreadsheetUrl?: string;
      spreadsheetName?: string;
    }>(gasUrl, session, {
      action: 'getAdminDashboard',
    });
    const normalizedAlumni = (res.alumni || []).map(normalizeRecord);
    const mergedUsers = mergeUsersWithLocalPasswords(res.users || []);
    if (session.user.role === 'Super Admin') {
      if (normalizedAlumni.length > 0) {
        saveLocal(STORAGE_KEYS.ALUMNI, normalizedAlumni);
      }
      if ((res.infoReuni || []).length > 0) {
        saveLocal(STORAGE_KEYS.INFO, res.infoReuni);
      }
      if (mergedUsers.length > 0) {
        saveLocal(STORAGE_KEYS.USERS, mergedUsers);
      }
    }
    if (typeof res.emailNotifEnabled === 'boolean') {
      setEmailNotifEnabledLocal(res.emailNotifEnabled);
    }
    if (res.spreadsheetUrl && !getSpreadsheetUrl()) {
      setSpreadsheetUrl(res.spreadsheetUrl);
    }
    return {
      alumni: normalizedAlumni,
      infoReuni: res.infoReuni || [],
      users: mergedUsers,
      emailNotifEnabled: res.emailNotifEnabled,
      spreadsheetUrl: res.spreadsheetUrl,
      spreadsheetName: res.spreadsheetName,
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

  return {
    alumni: filteredAlumni,
    infoReuni: filteredInfo,
    users: usersList,
    emailNotifEnabled: getEmailNotifEnabled(),
    spreadsheetUrl: getSpreadsheetUrl(),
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
  if (users[idx].email.toLowerCase().trim() === 'admin@tarakanita.sch.id') {
    throw new Error('Akun Administrator utama tidak dapat dihapus.');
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
    }>(normalized, { action: 'getPublicData' });
    const latencyMs = Date.now() - start;
    const count = json.alumni?.length ?? 0;
    const ssName = json.spreadsheetName ? String(json.spreadsheetName) : '';
    const ssUrl = json.spreadsheetUrl ? String(json.spreadsheetUrl) : '';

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

export async function syncPushToGas(
  session: AuthSession,
  recordsOverride?: AlumniRecord[],
  infoOverride?: InfoReuni[]
): Promise<{
  syncedCount: number;
  addedCount?: number;
  updatedCount?: number;
  infoSyncedCount?: number;
  message: string;
  syncedAt: string;
}> {
  const gasUrl = getGasUrl();
  if (!gasUrl) {
    throw new Error(
      'Link Google Apps Script (GS) belum diatur. Masukkan Link GS terlebih dahulu di tab Google Sheets & Code.gs.'
    );
  }
  const isSuperAdmin = session.user.role === 'Super Admin';
  const rawAlumni =
    recordsOverride && recordsOverride.length > 0
      ? recordsOverride.map(normalizeRecord)
      : loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI).map(normalizeRecord);

  const sourceRecords = isSuperAdmin
    ? rawAlumni
    : rawAlumni.filter((a) => String(a.angkatan) === String(session.user.angkatan_pic));

  const rawInfo =
    infoOverride && infoOverride.length > 0
      ? infoOverride
      : loadLocal<InfoReuni[]>(STORAGE_KEYS.INFO, INITIAL_INFO_REUNI);

  const sourceInfo = isSuperAdmin
    ? rawInfo
    : rawInfo.filter((i) => i.target_angkatan === `Angkatan ${session.user.angkatan_pic}`);

  const res = await callGasPostWithSession<{
    syncedCount: number;
    addedCount?: number;
    updatedCount?: number;
    infoSyncedCount?: number;
    message?: string;
  }>(gasUrl, session, {
    action: 'adminSyncPush',
    alumni: sourceRecords,
    infoReuni: sourceInfo,
  });

  if (isSuperAdmin && sourceRecords.length > 0) {
    saveLocal(STORAGE_KEYS.ALUMNI, sourceRecords);
  }
  if (isSuperAdmin && sourceInfo.length > 0) {
    saveLocal(STORAGE_KEYS.INFO, sourceInfo);
  }

  const syncedAt = new Date().toISOString();
  setLastSyncAt(syncedAt);
  const syncedTotal = res.syncedCount ?? sourceRecords.length;
  const infoTotal = res.infoSyncedCount ?? 0;
  return {
    syncedCount: syncedTotal,
    addedCount: res.addedCount,
    updatedCount: res.updatedCount,
    infoSyncedCount: infoTotal,
    message:
      res.message ||
      `Kirim data ke database berhasil! ${syncedTotal} data alumni${
        infoTotal > 0 ? ` & ${infoTotal} agenda reuni` : ''
      } disinkronkan ke Google Sheets.`,
    syncedAt,
  };
}

export async function syncPullFromGas(session: AuthSession): Promise<{
  alumni: AlumniRecord[];
  infoReuni: InfoReuni[];
  users: AdminUser[];
  emailNotifEnabled?: boolean;
  spreadsheetUrl?: string;
  spreadsheetName?: string;
  syncedAt: string;
  message: string;
}> {
  const gasUrl = getGasUrl();
  if (!gasUrl) {
    throw new Error(
      'Link Google Apps Script (GS) belum diatur. Masukkan Link GS terlebih dahulu di tab Google Sheets & Code.gs.'
    );
  }

  const res = await callGasPostWithSession<{
    alumni: AlumniRecord[];
    infoReuni: InfoReuni[];
    users: AdminUser[];
    emailNotifEnabled?: boolean;
    spreadsheetUrl?: string;
    spreadsheetName?: string;
  }>(gasUrl, session, {
    action: 'adminSyncPull',
  });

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
  if (typeof res.emailNotifEnabled === 'boolean') {
    setEmailNotifEnabledLocal(res.emailNotifEnabled);
  }
  if (res.spreadsheetUrl && !getSpreadsheetUrl()) {
    setSpreadsheetUrl(res.spreadsheetUrl);
  }

  const syncedAt = new Date().toISOString();
  setLastSyncAt(syncedAt);

  return {
    alumni: normalizedAlumni,
    infoReuni,
    users: mergedUsers,
    emailNotifEnabled: res.emailNotifEnabled,
    spreadsheetUrl: res.spreadsheetUrl,
    spreadsheetName: res.spreadsheetName,
    syncedAt,
    message: `Tarik data dari database berhasil! Memuat ${normalizedAlumni.length} data alumni dan ${infoReuni.length} agenda reuni.`,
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
    } else {
      if (Array.isArray(obj.alumni)) alumniRaw = obj.alumni;
      if (Array.isArray(obj.info_reuni)) infoRaw = obj.info_reuni;
      else if (Array.isArray(obj.infoReuni)) infoRaw = obj.infoReuni;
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

  if (validAlumni.length === 0 && validInfo.length === 0) {
    throw new Error(
      'File JSON tidak berisi data alumni atau agenda reuni JEJAK TARKI yang dapat dipulihkan.'
    );
  }

  return {
    alumni: validAlumni,
    infoReuni: validInfo,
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

  if (incomingAlumni.length === 0 && incomingInfo.length === 0) {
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

  let syncedToDatabase = false;
  let syncNote = '';
  if (options.syncToDatabase && getGasUrl()) {
    try {
      const syncRes = await syncPushToGas(session, incomingAlumni, incomingInfo);
      syncedToDatabase = true;
      syncNote = ` (${syncRes.syncedCount} alumni ikut dikirim ke Google Sheets)`;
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


