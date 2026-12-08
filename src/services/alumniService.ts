import {
  ANGKATAN_LIST,
  INITIAL_ALUMNI,
  INITIAL_INFO_REUNI,
  INITIAL_USERS,
} from '../data/seedData';
import { AdminUser, AlumniRecord, InfoReuni } from '../types/alumni';

const STORAGE_KEYS = {
  ALUMNI: 'jejak_tarki_alumni_v1',
  USERS: 'jejak_tarki_users_v1',
  INFO: 'jejak_tarki_info_v1',
  GAS_URL: 'jejak_tarki_gas_url_v1',
  RESOLVED_GAS_URL: 'jejak_tarki_resolved_gas_url_v1',
  SPREADSHEET_URL: 'jejak_tarki_spreadsheet_url_v1',
  EMAIL_NOTIF_ENABLED: 'jejak_tarki_email_notif_v1',
  AUTO_SYNC_10M: 'jejak_tarki_auto_sync_10m_v1',
  LAST_SYNC_AT: 'jejak_tarki_last_sync_at_v1',
  SESSION: 'jejak_tarki_session_v1',
};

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
  const normalized = normalizeConnectionUrl(url);
  if (!normalized) {
    localStorage.removeItem(STORAGE_KEYS.SPREADSHEET_URL);
  } else {
    localStorage.setItem(STORAGE_KEYS.SPREADSHEET_URL, normalized);
  }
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
    throw new Error(json.error || 'Terjadi kesalahan pada API Apps Script.');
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
    if (!json.ok) throw new Error(json.error || 'Terjadi kesalahan pada API Apps Script.');
    return json as T;
  } catch (directErr) {
    if (
      directErr instanceof Error &&
      !directErr.message.startsWith('HTTP ') &&
      !/failed to fetch|networkerror|load failed|json|unexpected token/i.test(directErr.message)
    ) {
      throw directErr;
    }
    try {
      return await callGasViaProxy<T>(targetUrl, 'GET');
    } catch (proxyErr) {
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
    if (!json.ok) throw new Error(json.error || 'Operasi Apps Script gagal.');
    return json as T;
  } catch (directErr) {
    if (
      directErr instanceof Error &&
      !directErr.message.startsWith('HTTP ') &&
      !/failed to fetch|networkerror|load failed|json|unexpected token/i.test(directErr.message)
    ) {
      throw directErr;
    }
    try {
      return await callGasViaProxy<T>(endpoint, 'POST', body);
    } catch (proxyErr) {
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

function normalizeRecord(r: AlumniRecord): AlumniRecord {
  return {
    ...r,
    unit_sekolah: r.unit_sekolah || 'SMA Tarakanita Citra Raya',
  };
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
    if (typeof res.emailNotifEnabled === 'boolean') {
      setEmailNotifEnabledLocal(res.emailNotifEnabled);
    }
    if (res.spreadsheetUrl && !getSpreadsheetUrl()) {
      setSpreadsheetUrl(res.spreadsheetUrl);
    }
    return {
      alumni: normalizedAlumni,
      infoReuni: res.infoReuni || [],
      users: res.users || [],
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
  recordsOverride?: AlumniRecord[]
): Promise<{
  syncedCount: number;
  addedCount?: number;
  updatedCount?: number;
  message: string;
  syncedAt: string;
}> {
  const gasUrl = getGasUrl();
  if (!gasUrl) {
    throw new Error(
      'Link Google Apps Script (GS) belum diatur. Masukkan Link GS terlebih dahulu di tab Google Sheets & Code.gs.'
    );
  }
  const sourceRecords =
    recordsOverride && recordsOverride.length > 0
      ? recordsOverride
      : loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI).map(normalizeRecord);

  const res = await callGasPostWithSession<{
    syncedCount: number;
    addedCount?: number;
    updatedCount?: number;
    message?: string;
  }>(gasUrl, session, {
    action: 'adminSyncPush',
    alumni: sourceRecords,
  });
  const syncedAt = new Date().toISOString();
  setLastSyncAt(syncedAt);
  return {
    syncedCount: res.syncedCount ?? sourceRecords.length,
    addedCount: res.addedCount,
    updatedCount: res.updatedCount,
    message:
      res.message ||
      `Kirim data berhasil! ${res.syncedCount ?? sourceRecords.length} data alumni disinkronkan ke Google Sheets.`,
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
  const users = res.users || [];

  // Perbarui cache lokal agar arsip lokal dan dashboard sinkron dengan database GS
  if (session.user.role === 'Super Admin') {
    saveLocal(STORAGE_KEYS.ALUMNI, normalizedAlumni);
    saveLocal(STORAGE_KEYS.INFO, infoReuni);
    if (users.length > 0) {
      saveLocal(STORAGE_KEYS.USERS, users);
    }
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
    users,
    emailNotifEnabled: res.emailNotifEnabled,
    spreadsheetUrl: res.spreadsheetUrl,
    spreadsheetName: res.spreadsheetName,
    syncedAt,
    message: `Tarik data dari Google Sheets berhasil! Memuat ${normalizedAlumni.length} data alumni dan ${infoReuni.length} agenda reuni.`,
  };
}

export async function linkSpreadsheetToGas(
  session: AuthSession,
  spreadsheetUrl: string
): Promise<{
  spreadsheetId?: string;
  spreadsheetName?: string;
  message: string;
}> {
  const normalized = normalizeConnectionUrl(spreadsheetUrl);
  setSpreadsheetUrl(normalized);
  if (!normalized) {
    return {
      message: 'Link Google Spreadsheet dikosongkan.',
    };
  }

  const gasUrl = getGasUrl();
  if (!gasUrl) {
    return {
      message:
        'Link Google Spreadsheet disimpan di browser. Simpan & sambungkan Link GS agar link Spreadsheet ini ditautkan ke Apps Script.',
    };
  }

  const res = await callGasPostWithSession<{
    spreadsheetId?: string;
    spreadsheetName?: string;
    message?: string;
  }>(gasUrl, session, {
    action: 'setSpreadsheetLink',
    spreadsheet_url: normalized,
  });
  return {
    spreadsheetId: res.spreadsheetId,
    spreadsheetName: res.spreadsheetName,
    message:
      res.message ||
      `Spreadsheet "${res.spreadsheetName || normalized}" berhasil ditautkan ke Google Apps Script!`,
  };
}

