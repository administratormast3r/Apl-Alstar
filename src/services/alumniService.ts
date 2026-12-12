import {
  ANGKATAN_LIST,
  INITIAL_ALUMNI,
  INITIAL_INFO_REUNI,
  INITIAL_USERS,
  TARAKANITA_SCHOOL_UNITS,
  createSampleAlumniPerSchool,
} from '../data/seedData';
import {
  AccountDirectoryEntry,
  AdminUser,
  AgendaCategoryRecord,
  AlumniRecord,
  DEFAULT_AGENDA_CATEGORIES,
  InfoReuni,
  StatusPersetujuan,
  formatUserRoleLabel,
  normalizeUserRole,
} from '../types/alumni';
import {
  DEFAULT_APP_CREATOR,
  getStoredBranding,
  normalizeBannerUrl,
  saveStoredBranding,
} from '../context/BrandingContext';
import { resolveAppApiUrl } from '../utils/appPath';

const STORAGE_KEYS = {
  ALUMNI: 'alstar_alumni_v1',
  USERS: 'alstar_users_v1',
  INFO: 'alstar_info_v1',
  AGENDA_CATEGORIES: 'alstar_agenda_categories_v1',
  AGENDA_CATEGORY_META: 'alstar_agenda_category_meta_v1',
  GAS_URL: 'alstar_gas_url_v1',
  RESOLVED_GAS_URL: 'alstar_resolved_gas_url_v1',
  SPREADSHEET_URL: 'alstar_spreadsheet_url_v1',
  EMAIL_NOTIF_ENABLED: 'alstar_email_notif_v1',
  AUTO_SYNC_10M: 'alstar_auto_sync_10m_v1',
  THEME_MODE: 'alstar_theme_v1',
  DIREKTORI_VIEW: 'alstar_direktori_view_v1',
  LAST_SYNC_AT: 'alstar_last_sync_at_v1',
  LAST_SYNC_BY: 'alstar_last_sync_by_v1',
  PDF_COLUMNS: 'alstar_pdf_columns_v1',
  SHEETS_BLUEPRINT_MINIMIZED: 'alstar_sheets_blueprint_min_v1',
  CODE_GS_MINIMIZED: 'alstar_code_gs_min_v1',
  ALUMNI_TOOLS_MINIMIZED: 'alstar_alumni_tools_minimized_v1',
  MINIMIZED_SHEET_TABS: 'alstar_minimized_sheet_tabs_v1',
  ALUMNI_SORT_KEY: 'alstar_alumni_sort_key_v1',
  ALUMNI_SORT_DIR: 'alstar_alumni_sort_dir_v1',
  ALUMNI_VIEW_MODE: 'alstar_alumni_view_mode_v1',
  ALUMNI_LAYOUT_MODE: 'alstar_alumni_layout_mode_v1',
  USERS_SORT_KEY: 'alstar_users_sort_key_v1',
  USERS_SORT_DIR: 'alstar_users_sort_dir_v1',
  USERS_VIEW_MODE: 'alstar_users_view_mode_v1',
  USERS_LAYOUT_MODE: 'alstar_users_layout_mode_v1',
  BLUEPRINT_LAYOUT_MODE: 'alstar_blueprint_layout_mode_v1',
  CUSTOM_SCHOOL_UNITS: 'alstar_custom_school_units_v1',
  CHARTS_MINIMIZED: 'alstar_charts_minimized_v1',
  SERVER_CONFIG_SYNCED_AT: 'alstar_server_config_synced_at_v1',
  SESSION: 'alstar_session_v1',
};

const LEGACY_STORAGE_MAP: Record<string, string> = {
  alstar_alumni_v1: 'jejak_tarki_alumni_v1',
  alstar_users_v1: 'jejak_tarki_users_v1',
  alstar_info_v1: 'jejak_tarki_info_v1',
  alstar_agenda_categories_v1: 'jejak_tarki_agenda_categories_v1',
  alstar_agenda_category_meta_v1: 'jejak_tarki_agenda_category_meta_v1',
  alstar_gas_url_v1: 'jejak_tarki_gas_url_v1',
  alstar_resolved_gas_url_v1: 'jejak_tarki_resolved_gas_url_v1',
  alstar_spreadsheet_url_v1: 'jejak_tarki_spreadsheet_url_v1',
  alstar_email_notif_v1: 'jejak_tarki_email_notif_v1',
  alstar_auto_sync_10m_v1: 'jejak_tarki_auto_sync_10m_v1',
  alstar_theme_v1: 'jejak_tarki_theme_v1',
  alstar_direktori_view_v1: 'jejak_tarki_direktori_view_v1',
  alstar_last_sync_at_v1: 'jejak_tarki_last_sync_at_v1',
  alstar_last_sync_by_v1: 'jejak_tarki_last_sync_by_v1',
  alstar_pdf_columns_v1: 'jejak_tarki_pdf_columns_v1',
  alstar_sheets_blueprint_min_v1: 'jejak_tarki_sheets_blueprint_min_v1',
  alstar_code_gs_min_v1: 'jejak_tarki_code_gs_min_v1',
  alstar_alumni_tools_minimized_v1: 'jejak_tarki_alumni_tools_minimized_v1',
  alstar_minimized_sheet_tabs_v1: 'jejak_tarki_minimized_sheet_tabs_v1',
  alstar_alumni_sort_key_v1: 'jejak_tarki_alumni_sort_key_v1',
  alstar_alumni_sort_dir_v1: 'jejak_tarki_alumni_sort_dir_v1',
  alstar_alumni_view_mode_v1: 'jejak_tarki_alumni_view_mode_v1',
  alstar_alumni_layout_mode_v1: 'jejak_tarki_alumni_layout_mode_v1',
  alstar_users_sort_key_v1: 'jejak_tarki_users_sort_key_v1',
  alstar_users_sort_dir_v1: 'jejak_tarki_users_sort_dir_v1',
  alstar_users_view_mode_v1: 'jejak_tarki_users_view_mode_v1',
  alstar_users_layout_mode_v1: 'jejak_tarki_users_layout_mode_v1',
  alstar_blueprint_layout_mode_v1: 'jejak_tarki_blueprint_layout_mode_v1',
  alstar_session_v1: 'jejak_tarki_session_v1',
};

export function getStorageItem(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = localStorage.getItem(key);
    if (val !== null) return val;
    const legacyKey = LEGACY_STORAGE_MAP[key];
    if (legacyKey) {
      const legacyVal = localStorage.getItem(legacyKey);
      if (legacyVal !== null) {
        localStorage.setItem(key, legacyVal);
        return legacyVal;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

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
    if (name.startsWith('alstar-')) {
      const legacyName = name.replace('alstar-', 'jejak-tarki-');
      window.dispatchEvent(detail !== undefined ? new CustomEvent(legacyName, { detail }) : new Event(legacyName));
    } else if (name.startsWith('jejak-tarki-')) {
      const modernName = name.replace('jejak-tarki-', 'alstar-');
      window.dispatchEvent(detail !== undefined ? new CustomEvent(modernName, { detail }) : new Event(modernName));
    }
  } catch {
    // ignore
  }
}

export function normalizeApprovalStatus(val?: unknown): StatusPersetujuan {
  const raw = String(val || '').trim();
  if (raw === 'Menunggu Persetujuan' || raw === 'Ditolak' || raw === 'Disetujui') {
    return raw;
  }
  return 'Disetujui';
}

export function normalizeInfoReuni(item: InfoReuni): InfoReuni {
  return {
    ...item,
    status_persetujuan: normalizeApprovalStatus(item.status_persetujuan),
  };
}

function isDefaultCategoryName(name: string): boolean {
  const lower = String(name || '').trim().toLowerCase();
  return DEFAULT_AGENDA_CATEGORIES.some((c) => c.toLowerCase() === lower);
}

function getStoredCategoryMeta(): AgendaCategoryRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AGENDA_CATEGORY_META);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const out: AgendaCategoryRecord[] = [];
    for (const item of parsed as Partial<AgendaCategoryRecord>[]) {
      const name = String(item?.nama_kategori || '').trim();
      if (!name) continue;
      const lower = name.toLowerCase();
      if (seen.has(lower)) continue;
      seen.add(lower);
      out.push({
        category_id: item.category_id,
        nama_kategori: name,
        jenis: isDefaultCategoryName(name) ? 'Standar' : 'Kustom',
        dibuat_oleh: item.dibuat_oleh ? String(item.dibuat_oleh) : '',
        created_at: item.created_at ? String(item.created_at) : '',
        status_persetujuan: isDefaultCategoryName(name)
          ? 'Disetujui'
          : normalizeApprovalStatus(item.status_persetujuan),
      });
    }
    return out;
  } catch {
    return [];
  }
}

function saveStoredCategoryMeta(items: AgendaCategoryRecord[]): void {
  const seen = new Set<string>();
  const customOnly: AgendaCategoryRecord[] = [];
  const approvedNames: string[] = [];
  for (const item of items) {
    const name = String(item.nama_kategori || '').trim();
    if (!name) continue;
    const lower = name.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    if (isDefaultCategoryName(name)) continue;
    const status = normalizeApprovalStatus(item.status_persetujuan);
    customOnly.push({
      category_id: item.category_id,
      nama_kategori: name,
      jenis: 'Kustom',
      dibuat_oleh: item.dibuat_oleh || 'Admin',
      created_at: item.created_at || new Date().toISOString(),
      status_persetujuan: status,
    });
    if (status === 'Disetujui') {
      approvedNames.push(name);
    }
  }
  localStorage.setItem(STORAGE_KEYS.AGENDA_CATEGORY_META, JSON.stringify(customOnly));
  localStorage.setItem(STORAGE_KEYS.AGENDA_CATEGORIES, JSON.stringify(approvedNames));
}

export function getCustomAgendaCategories(): string[] {
  try {
    const meta = getStoredCategoryMeta();
    const raw = localStorage.getItem(STORAGE_KEYS.AGENDA_CATEGORIES);
    const legacy = raw ? (JSON.parse(raw) as unknown[]) : [];
    const legacyList = Array.isArray(legacy)
      ? legacy.map((c) => String(c || '').trim()).filter(Boolean)
      : [];
    const metaByLower = new Map<string, AgendaCategoryRecord>();
    meta.forEach((m) => metaByLower.set(m.nama_kategori.toLowerCase(), m));
    const approved: string[] = meta
      .filter((m) => m.jenis === 'Kustom' && m.status_persetujuan === 'Disetujui')
      .map((m) => m.nama_kategori);
    const seen = new Set(approved.map((a) => a.toLowerCase()));
    legacyList.forEach((name) => {
      const lower = name.toLowerCase();
      if (isDefaultCategoryName(name) || seen.has(lower)) return;
      const inMeta = metaByLower.get(lower);
      if (inMeta && inMeta.status_persetujuan !== 'Disetujui') return;
      seen.add(lower);
      approved.push(name);
    });
    return approved;
  } catch {
    return [];
  }
}

export function getAllAgendaCategoryItems(infoReuni: InfoReuni[] = []): AgendaCategoryRecord[] {
  const byLower = new Map<string, AgendaCategoryRecord>();
  DEFAULT_AGENDA_CATEGORIES.forEach((name, idx) => {
    byLower.set(name.toLowerCase(), {
      category_id: `KAT-DEF-${idx + 1}`,
      nama_kategori: name,
      jenis: 'Standar',
      dibuat_oleh: 'Sistem ALSTAR',
      status_persetujuan: 'Disetujui',
    });
  });

  getStoredCategoryMeta().forEach((m) => {
    const lower = m.nama_kategori.toLowerCase();
    if (!byLower.has(lower)) {
      byLower.set(lower, m);
    }
  });

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AGENDA_CATEGORIES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach((c) => {
          const name = String(c || '').trim();
          const lower = name.toLowerCase();
          if (name && !byLower.has(lower)) {
            byLower.set(lower, {
              nama_kategori: name,
              jenis: isDefaultCategoryName(name) ? 'Standar' : 'Kustom',
              dibuat_oleh: 'Admin',
              status_persetujuan: 'Disetujui',
            });
          }
        });
      }
    }
  } catch {
    // ignore
  }

  infoReuni.forEach((item) => {
    const kat = String(item.kategori || '').trim();
    if (!kat) return;
    const lower = kat.toLowerCase();
    if (!byLower.has(lower)) {
      byLower.set(lower, {
        nama_kategori: kat,
        jenis: isDefaultCategoryName(kat) ? 'Standar' : 'Kustom',
        dibuat_oleh: item.dibuat_oleh || 'Admin',
        created_at: item.created_at || '',
        status_persetujuan: normalizeApprovalStatus(item.status_persetujuan),
      });
    }
  });

  return Array.from(byLower.values());
}

export function getAgendaCategories(infoReuni: InfoReuni[] = []): string[] {
  const approvedInfo = infoReuni.filter(
    (i) => normalizeApprovalStatus(i.status_persetujuan) === 'Disetujui'
  );
  const items = getAllAgendaCategoryItems(approvedInfo).filter(
    (c) => c.status_persetujuan === 'Disetujui'
  );
  return items.map((c) => c.nama_kategori);
}

export function addCustomAgendaCategory(
  category: string,
  options?: { status?: StatusPersetujuan; dibuatOleh?: string }
): string[] {
  const cleaned = String(category || '').trim();
  if (!cleaned) return getAgendaCategories();
  const status = isDefaultCategoryName(cleaned)
    ? 'Disetujui'
    : normalizeApprovalStatus(options?.status || 'Disetujui');
  const currentMeta = getAllAgendaCategoryItems().filter((c) => c.jenis === 'Kustom');
  const existingIdx = currentMeta.findIndex(
    (c) => c.nama_kategori.toLowerCase() === cleaned.toLowerCase()
  );
  if (existingIdx === -1 && !isDefaultCategoryName(cleaned)) {
    currentMeta.push({
      nama_kategori: cleaned,
      jenis: 'Kustom',
      dibuat_oleh: options?.dibuatOleh || 'Admin',
      created_at: new Date().toISOString(),
      status_persetujuan: status,
    });
    saveStoredCategoryMeta(currentMeta);
  }
  return getAgendaCategories();
}

function saveCustomAgendaCategoriesLocal(categories: string[]): void {
  const defaultSet = new Set(DEFAULT_AGENDA_CATEGORIES.map((c) => c.toLowerCase()));
  const existingMetaMap = new Map(
    getStoredCategoryMeta().map((m) => [m.nama_kategori.toLowerCase(), m])
  );
  const seen = new Set<string>();
  const cleanedMeta: AgendaCategoryRecord[] = [];
  for (const raw of categories) {
    const val = String(raw || '').trim();
    const key = val.toLowerCase();
    if (!val || defaultSet.has(key) || seen.has(key)) continue;
    seen.add(key);
    const prev = existingMetaMap.get(key);
    cleanedMeta.push({
      category_id: prev?.category_id,
      nama_kategori: val,
      jenis: 'Kustom',
      dibuat_oleh: prev?.dibuat_oleh || 'Admin',
      created_at: prev?.created_at || new Date().toISOString(),
      status_persetujuan: 'Disetujui',
    });
  }
  saveStoredCategoryMeta(cleanedMeta);
}

function syncCategoryItemsFromGas(
  agendaCategories?: string[],
  customAgendaCategories?: string[],
  agendaCategoryItems?: AgendaCategoryRecord[]
): void {
  if (Array.isArray(agendaCategoryItems) && agendaCategoryItems.length > 0) {
    const normalized: AgendaCategoryRecord[] = agendaCategoryItems
      .filter((c) => c && c.nama_kategori)
      .map((c) => ({
        ...c,
        nama_kategori: String(c.nama_kategori).trim(),
        jenis: isDefaultCategoryName(c.nama_kategori) ? 'Standar' : 'Kustom',
        status_persetujuan: isDefaultCategoryName(c.nama_kategori)
          ? 'Disetujui'
          : normalizeApprovalStatus(c.status_persetujuan),
      }));
    saveStoredCategoryMeta(normalized);
    return;
  }
  if (Array.isArray(customAgendaCategories)) {
    saveCustomAgendaCategoriesLocal(customAgendaCategories);
  } else if (Array.isArray(agendaCategories)) {
    saveCustomAgendaCategoriesLocal(agendaCategories);
  }
}

export function removeCustomAgendaCategory(category: string): string[] {
  const cleaned = String(category || '').trim().toLowerCase();
  const nextMeta = getStoredCategoryMeta().filter(
    (c) => c.nama_kategori.toLowerCase() !== cleaned
  );
  saveStoredCategoryMeta(nextMeta);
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

async function safeParseJsonText<T = Record<string, unknown>>(res: Response): Promise<T | null> {
  try {
    const raw = await res.text();
    const trimmed = raw.trim();
    if (!trimmed) return null;
    return JSON.parse(trimmed) as T;
  } catch {
    return null;
  }
}

export async function persistDatabaseConfigToServer(
  gasUrl?: string,
  spreadsheetUrl?: string
): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const payload = {
      gasUrl: gasUrl !== undefined ? gasUrl : getGasUrl(),
      spreadsheetUrl: spreadsheetUrl !== undefined ? spreadsheetUrl : getSpreadsheetUrl(),
    };
    const res = await fetch(resolveAppApiUrl('api/server-config'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const saved = await safeParseJsonText<{ updatedAt?: string }>(res);
      if (saved?.updatedAt) {
        localStorage.setItem(STORAGE_KEYS.SERVER_CONFIG_SYNCED_AT, saved.updatedAt);
      } else {
        const latest = await fetch(resolveAppApiUrl('api/server-config'));
        if (latest.ok) {
          const cfg = await safeParseJsonText<{ updatedAt?: string }>(latest);
          if (cfg?.updatedAt) {
            localStorage.setItem(STORAGE_KEYS.SERVER_CONFIG_SYNCED_AT, cfg.updatedAt);
          }
        }
      }
    }
  } catch {
    // Abaikan bila berjalan pada static host tanpa server-config API
  }
}

export async function syncDatabaseConfigFromServer(): Promise<{
  spreadsheetUrl: string;
  gasUrl: string;
  changed?: boolean;
} | null> {
  if (typeof window === 'undefined') return null;
  try {
    const res = await fetch(resolveAppApiUrl('api/server-config'));
    if (!res.ok) return null;
    const data = await safeParseJsonText<{
      spreadsheetUrl?: string;
      gasUrl?: string;
      updatedAt?: string;
    }>(res);
    if (!data) return null;
    const remoteGas = String(data.gasUrl || '').trim();
    const remoteSs = String(data.spreadsheetUrl || '').trim();
    const remoteUpdatedAt = String(data.updatedAt || '').trim();
    const lastSyncedAt = localStorage.getItem(STORAGE_KEYS.SERVER_CONFIG_SYNCED_AT) || '';
    const hasNewServerUpdate = Boolean(remoteUpdatedAt && remoteUpdatedAt !== lastSyncedAt);
    let changed = false;

    if (hasNewServerUpdate) {
      const normalizedRemoteGas = remoteGas ? normalizeConnectionUrl(remoteGas) : '';
      if (normalizedRemoteGas !== getGasUrl()) {
        localStorage.removeItem(STORAGE_KEYS.RESOLVED_GAS_URL);
        localStorage.removeItem('jejak_tarki_resolved_gas_url_v1');
        if (normalizedRemoteGas) {
          localStorage.setItem(STORAGE_KEYS.GAS_URL, normalizedRemoteGas);
        } else {
          localStorage.removeItem(STORAGE_KEYS.GAS_URL);
          localStorage.removeItem('jejak_tarki_gas_url_v1');
        }
        changed = true;
      }
      if (remoteSs !== getSpreadsheetUrl()) {
        if (remoteSs) {
          localStorage.setItem(STORAGE_KEYS.SPREADSHEET_URL, remoteSs);
        } else {
          localStorage.removeItem(STORAGE_KEYS.SPREADSHEET_URL);
          localStorage.removeItem('jejak_tarki_spreadsheet_url_v1');
        }
        changed = true;
      }
      localStorage.setItem(STORAGE_KEYS.SERVER_CONFIG_SYNCED_AT, remoteUpdatedAt);
    } else {
      if (remoteGas && normalizeConnectionUrl(remoteGas) !== getGasUrl()) {
        localStorage.setItem(STORAGE_KEYS.GAS_URL, normalizeConnectionUrl(remoteGas));
        localStorage.removeItem(STORAGE_KEYS.RESOLVED_GAS_URL);
        changed = true;
      }
      if (remoteSs && remoteSs !== getSpreadsheetUrl()) {
        localStorage.setItem(STORAGE_KEYS.SPREADSHEET_URL, remoteSs);
        changed = true;
      }
    }
    if (changed) {
      emitWindowEvent('alstar-connection-changed');
    }
    return {
      gasUrl: getGasUrl(),
      spreadsheetUrl: getSpreadsheetUrl(),
      changed,
    };
  } catch {
    return null;
  }
}

export function getGasUrl(): string {
  return getStorageItem(STORAGE_KEYS.GAS_URL) || '';
}

export function setGasUrl(url: string, syncServer = true): void {
  const normalized = normalizeConnectionUrl(url);
  localStorage.removeItem(STORAGE_KEYS.RESOLVED_GAS_URL);
  localStorage.removeItem('jejak_tarki_resolved_gas_url_v1');
  if (!normalized) {
    localStorage.removeItem(STORAGE_KEYS.GAS_URL);
    localStorage.removeItem('jejak_tarki_gas_url_v1');
  } else {
    localStorage.setItem(STORAGE_KEYS.GAS_URL, normalized);
  }
  emitWindowEvent('alstar-connection-changed');
  if (syncServer) {
    void persistDatabaseConfigToServer(normalized, getSpreadsheetUrl());
  }
}

export function getSpreadsheetUrl(): string {
  return getStorageItem(STORAGE_KEYS.SPREADSHEET_URL) || '';
}

export function setSpreadsheetUrl(url: string, syncServer = true): void {
  const trimmed = String(url || '').trim();
  let normalized = '';
  if (!trimmed) {
    localStorage.removeItem(STORAGE_KEYS.SPREADSHEET_URL);
    localStorage.removeItem('jejak_tarki_spreadsheet_url_v1');
  } else {
    normalized =
      !trimmed.includes('/') && !trimmed.includes('.') && trimmed.length >= 20
        ? trimmed
        : normalizeConnectionUrl(trimmed);
    localStorage.setItem(STORAGE_KEYS.SPREADSHEET_URL, normalized);
  }
  emitWindowEvent('alstar-connection-changed');
  if (syncServer) {
    void persistDatabaseConfigToServer(getGasUrl(), normalized);
  }
}

export function saveDatabaseConfig(
  gasUrl: string,
  spreadsheetUrl: string,
  syncServer = true
): void {
  const normGas = normalizeConnectionUrl(gasUrl);
  const rawSs = String(spreadsheetUrl || '').trim();
  const normSs = !rawSs
    ? ''
    : !rawSs.includes('/') && !rawSs.includes('.') && rawSs.length >= 20
      ? rawSs
      : normalizeConnectionUrl(rawSs);

  localStorage.removeItem(STORAGE_KEYS.RESOLVED_GAS_URL);
  localStorage.removeItem('jejak_tarki_resolved_gas_url_v1');
  if (!normGas) {
    localStorage.removeItem(STORAGE_KEYS.GAS_URL);
    localStorage.removeItem('jejak_tarki_gas_url_v1');
  } else {
    localStorage.setItem(STORAGE_KEYS.GAS_URL, normGas);
  }
  if (!normSs) {
    localStorage.removeItem(STORAGE_KEYS.SPREADSHEET_URL);
    localStorage.removeItem('jejak_tarki_spreadsheet_url_v1');
  } else {
    localStorage.setItem(STORAGE_KEYS.SPREADSHEET_URL, normSs);
  }
  emitWindowEvent('alstar-connection-changed');
  if (syncServer) {
    void persistDatabaseConfigToServer(normGas, normSs);
  }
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
    if (emit) emitWindowEvent('alstar-theme-sync', mode);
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
    if (emit) emitWindowEvent('alstar-settings-sync', { grouped });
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

export function getSheetsBlueprintMinimizedLocal(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.SHEETS_BLUEPRINT_MINIMIZED) === 'true';
  } catch {
    return false;
  }
}

export function setSheetsBlueprintMinimizedLocal(minimized: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SHEETS_BLUEPRINT_MINIMIZED, minimized ? 'true' : 'false');
  } catch {
    // ignore
  }
}

export function getCodeGsMinimizedLocal(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.CODE_GS_MINIMIZED) === 'true';
  } catch {
    return false;
  }
}

export function setCodeGsMinimizedLocal(minimized: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CODE_GS_MINIMIZED, minimized ? 'true' : 'false');
  } catch {
    // ignore
  }
}

export function getAlumniToolsMinimizedLocal(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ALUMNI_TOOLS_MINIMIZED);
    return raw === null ? true : raw !== 'false';
  } catch {
    return true;
  }
}

export function setAlumniToolsMinimizedLocal(minimized: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ALUMNI_TOOLS_MINIMIZED, minimized ? 'true' : 'false');
  } catch {
    // ignore
  }
}

export function parseMinimizedSheetTabs(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return Array.from(new Set(raw.map((s) => String(s || '').trim()).filter(Boolean)));
  }
  if (typeof raw === 'string') {
    return Array.from(
      new Set(
        raw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      )
    );
  }
  return [];
}

export function getMinimizedSheetTabsLocal(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MINIMIZED_SHEET_TABS);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const map: Record<string, boolean> = {};
      parsed.forEach((t) => {
        const name = String(t || '').trim();
        if (name) map[name] = true;
      });
      return map;
    }
    if (parsed && typeof parsed === 'object') {
      return parsed as Record<string, boolean>;
    }
  } catch {
    // ignore
  }
  return {};
}

export function setMinimizedSheetTabsLocal(tabs: Record<string, boolean> | string[]): void {
  try {
    const map: Record<string, boolean> = {};
    if (Array.isArray(tabs)) {
      tabs.forEach((t) => {
        const clean = String(t || '').trim();
        if (clean) map[clean] = true;
      });
    } else if (tabs && typeof tabs === 'object') {
      Object.entries(tabs).forEach(([k, v]) => {
        if (v && k.trim()) map[k.trim()] = true;
      });
    }
    localStorage.setItem(STORAGE_KEYS.MINIMIZED_SHEET_TABS, JSON.stringify(map));
  } catch {
    // ignore
  }
}

const VALID_ALUMNI_SORT_KEYS = [
  'unit_sekolah',
  'nama_lengkap',
  'angkatan',
  'nama_kampus',
  'status_aktivitas',
  'status_verifikasi',
] as const;

export type StoredAlumniSortKey = (typeof VALID_ALUMNI_SORT_KEYS)[number];

export function normalizeAlumniSortKey(raw: unknown): StoredAlumniSortKey {
  const s = String(raw || '').trim();
  return (VALID_ALUMNI_SORT_KEYS as readonly string[]).includes(s)
    ? (s as StoredAlumniSortKey)
    : 'unit_sekolah';
}

export function getAlumniSortLocal(): { key: StoredAlumniSortKey; dir: 'asc' | 'desc' } {
  try {
    const rawKey = localStorage.getItem(STORAGE_KEYS.ALUMNI_SORT_KEY);
    const rawDir = localStorage.getItem(STORAGE_KEYS.ALUMNI_SORT_DIR);
    return {
      key: normalizeAlumniSortKey(rawKey),
      dir: rawDir === 'desc' ? 'desc' : 'asc',
    };
  } catch {
    return { key: 'unit_sekolah', dir: 'asc' };
  }
}

export function setAlumniSortLocal(key: StoredAlumniSortKey, dir: 'asc' | 'desc'): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ALUMNI_SORT_KEY, normalizeAlumniSortKey(key));
    localStorage.setItem(STORAGE_KEYS.ALUMNI_SORT_DIR, dir === 'desc' ? 'desc' : 'asc');
  } catch {
    // ignore
  }
}

export type StoredAlumniViewMode = 'grouped' | 'table';

export function normalizeAlumniViewMode(raw: unknown): StoredAlumniViewMode {
  return String(raw || '').trim() === 'table' ? 'table' : 'grouped';
}

export function getAlumniViewModeLocal(): StoredAlumniViewMode {
  try {
    return normalizeAlumniViewMode(localStorage.getItem(STORAGE_KEYS.ALUMNI_VIEW_MODE));
  } catch {
    return 'grouped';
  }
}

export function setAlumniViewModeLocal(mode: StoredAlumniViewMode): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ALUMNI_VIEW_MODE, normalizeAlumniViewMode(mode));
  } catch {
    // ignore
  }
}

const VALID_USER_SORT_KEYS = [
  'nama_lengkap',
  'password',
  'role',
  'unit_sekolah',
  'angkatan_pic',
  'status_akun',
] as const;

export type StoredUserSortKey = (typeof VALID_USER_SORT_KEYS)[number];

export function normalizeUserSortKey(raw: unknown): StoredUserSortKey {
  const s = String(raw || '').trim();
  return (VALID_USER_SORT_KEYS as readonly string[]).includes(s)
    ? (s as StoredUserSortKey)
    : 'role';
}

export function getUsersSortLocal(): { key: StoredUserSortKey; dir: 'asc' | 'desc' } {
  try {
    const rawKey = localStorage.getItem(STORAGE_KEYS.USERS_SORT_KEY);
    const rawDir = localStorage.getItem(STORAGE_KEYS.USERS_SORT_DIR);
    return {
      key: normalizeUserSortKey(rawKey),
      dir: rawDir === 'desc' ? 'desc' : 'asc',
    };
  } catch {
    return { key: 'role', dir: 'asc' };
  }
}

export function setUsersSortLocal(key: StoredUserSortKey, dir: 'asc' | 'desc'): void {
  try {
    localStorage.setItem(STORAGE_KEYS.USERS_SORT_KEY, normalizeUserSortKey(key));
    localStorage.setItem(STORAGE_KEYS.USERS_SORT_DIR, dir === 'desc' ? 'desc' : 'asc');
  } catch {
    // ignore
  }
}

export type StoredTableLayoutMode = 'table' | 'card';

export function normalizeTableLayoutMode(raw: unknown): StoredTableLayoutMode {
  return String(raw || '').trim() === 'card' ? 'card' : 'table';
}

export function getAlumniLayoutModeLocal(): StoredTableLayoutMode {
  try {
    return normalizeTableLayoutMode(localStorage.getItem(STORAGE_KEYS.ALUMNI_LAYOUT_MODE));
  } catch {
    return 'table';
  }
}

export function setAlumniLayoutModeLocal(mode: StoredTableLayoutMode): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ALUMNI_LAYOUT_MODE, normalizeTableLayoutMode(mode));
  } catch {
    // ignore
  }
}

export function getUsersViewModeLocal(): StoredAlumniViewMode {
  try {
    return normalizeAlumniViewMode(localStorage.getItem(STORAGE_KEYS.USERS_VIEW_MODE));
  } catch {
    return 'grouped';
  }
}

export function setUsersViewModeLocal(mode: StoredAlumniViewMode): void {
  try {
    localStorage.setItem(STORAGE_KEYS.USERS_VIEW_MODE, normalizeAlumniViewMode(mode));
  } catch {
    // ignore
  }
}

export function getUsersLayoutModeLocal(): StoredTableLayoutMode {
  try {
    return normalizeTableLayoutMode(localStorage.getItem(STORAGE_KEYS.USERS_LAYOUT_MODE));
  } catch {
    return 'table';
  }
}

export function setUsersLayoutModeLocal(mode: StoredTableLayoutMode): void {
  try {
    localStorage.setItem(STORAGE_KEYS.USERS_LAYOUT_MODE, normalizeTableLayoutMode(mode));
  } catch {
    // ignore
  }
}

export function getBlueprintLayoutModeLocal(): StoredTableLayoutMode {
  try {
    return normalizeTableLayoutMode(localStorage.getItem(STORAGE_KEYS.BLUEPRINT_LAYOUT_MODE));
  } catch {
    return 'table';
  }
}

export function setBlueprintLayoutModeLocal(mode: StoredTableLayoutMode): void {
  try {
    localStorage.setItem(STORAGE_KEYS.BLUEPRINT_LAYOUT_MODE, normalizeTableLayoutMode(mode));
  } catch {
    // ignore
  }
}

/* =========================================================================
 * KATEGORI / UNIT SEKOLAH KUSTOM & STATUS MINIMIZE GRAFIK
 * ========================================================================= */

const OTHER_SCHOOL_UNIT_LABEL = 'SMA / Unit Sekolah Tarakanita Lainnya';

export function isDefaultSchoolUnit(name: string): boolean {
  const lower = String(name || '').replace(/\s+/g, ' ').trim().toLowerCase();
  return TARAKANITA_SCHOOL_UNITS.some((u) => u.toLowerCase() === lower);
}

export function parseCustomSchoolUnits(raw: unknown): string[] {
  let list: unknown[] = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) list = parsed;
      } catch {
        list = trimmed.split(',');
      }
    } else {
      list = trimmed.split(',');
    }
  }
  const seen = new Set<string>(TARAKANITA_SCHOOL_UNITS.map((u) => u.toLowerCase()));
  const result: string[] = [];
  for (const item of list) {
    const clean = String(item || '').replace(/\s+/g, ' ').trim();
    const key = clean.toLowerCase();
    if (clean && !seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }
  return result;
}

export function getCustomSchoolUnits(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_SCHOOL_UNITS);
    if (!raw) return [];
    return parseCustomSchoolUnits(raw);
  } catch {
    return [];
  }
}

export function setCustomSchoolUnitsLocal(units: string[], emit = true): string[] {
  const cleaned = parseCustomSchoolUnits(units);
  try {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_SCHOOL_UNITS, JSON.stringify(cleaned));
    if (emit) {
      emitWindowEvent('alstar-schools-changed', cleaned);
    }
  } catch {
    // ignore
  }
  return cleaned;
}

export function getAllSchoolUnits(extraRecords?: Array<{ unit_sekolah?: string }>): string[] {
  const defaults = TARAKANITA_SCHOOL_UNITS.filter((u) => u !== OTHER_SCHOOL_UNIT_LABEL);
  const custom = getCustomSchoolUnits();
  const seen = new Set<string>();
  const combined: string[] = [];

  const pushUnique = (val: string) => {
    const clean = String(val || '').replace(/\s+/g, ' ').trim();
    const key = clean.toLowerCase();
    if (!clean || key === 'all' || key === 'semua sekolah tarakanita' || key === OTHER_SCHOOL_UNIT_LABEL.toLowerCase()) {
      return;
    }
    if (!seen.has(key)) {
      seen.add(key);
      combined.push(clean);
    }
  };

  defaults.forEach(pushUnique);
  custom.forEach(pushUnique);
  if (Array.isArray(extraRecords)) {
    extraRecords.forEach((r) => {
      if (r?.unit_sekolah) pushUnique(r.unit_sekolah);
    });
  }
  combined.push(OTHER_SCHOOL_UNIT_LABEL);
  return combined;
}

export async function adminSaveCustomSchoolUnits(
  session: AuthSession,
  customUnits: string[]
): Promise<{
  customUnits: string[];
  allUnits: string[];
  savedToDb: boolean;
  message: string;
}> {
  if (session.user.role !== 'Super Admin') {
    throw new Error('Hanya Super Admin yang berwenang mengelola daftar kategori sekolah.');
  }
  const cleaned = setCustomSchoolUnitsLocal(customUnits, true);
  const allUnits = getAllSchoolUnits();
  const gasUrl = getGasUrl();
  if (gasUrl && !session.token.startsWith('local-demo-')) {
    await callGasPostWithSession(gasUrl, session, {
      action: 'adminSetSettings',
      settings: {
        custom_school_units: JSON.stringify(cleaned),
      },
    });
    return {
      customUnits: cleaned,
      allUnits,
      savedToDb: true,
      message: 'Daftar kategori sekolah berhasil diperbarui & langsung disimpan ke database.',
    };
  }
  return {
    customUnits: cleaned,
    allUnits,
    savedToDb: false,
    message: 'Daftar kategori sekolah berhasil diperbarui pada penyimpanan lokal.',
  };
}

export type ChartPanelKey = 'angkatan' | 'unit' | 'bidang' | 'aktivitas';
export type ChartsMinimizedMap = Record<ChartPanelKey, boolean>;

const DEFAULT_CHARTS_MINIMIZED: ChartsMinimizedMap = {
  angkatan: false,
  unit: false,
  bidang: false,
  aktivitas: false,
};

export function parseChartsMinimizedMap(raw: unknown): ChartsMinimizedMap {
  let obj: Record<string, unknown> = {};
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === 'object') {
          obj = parsed as Record<string, unknown>;
        }
      } catch {
        obj = {};
      }
    }
  } else if (raw && typeof raw === 'object') {
    obj = raw as Record<string, unknown>;
  }
  return {
    angkatan: Boolean(obj.angkatan),
    unit: Boolean(obj.unit),
    bidang: Boolean(obj.bidang),
    aktivitas: Boolean(obj.aktivitas),
  };
}

export function getChartsMinimizedLocal(): ChartsMinimizedMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CHARTS_MINIMIZED);
    if (!raw) return { ...DEFAULT_CHARTS_MINIMIZED };
    return parseChartsMinimizedMap(raw);
  } catch {
    return { ...DEFAULT_CHARTS_MINIMIZED };
  }
}

export function setChartsMinimizedLocal(next: Partial<ChartsMinimizedMap>): ChartsMinimizedMap {
  const current = getChartsMinimizedLocal();
  const merged: ChartsMinimizedMap = {
    ...current,
    ...next,
  };
  try {
    localStorage.setItem(STORAGE_KEYS.CHARTS_MINIMIZED, JSON.stringify(merged));
    emitWindowEvent('alstar-charts-minimized-sync', merged);
  } catch {
    // ignore
  }
  return merged;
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
    const res = await fetch(resolveAppApiUrl(`api/resolve-url?url=${encodeURIComponent(normalized)}`), {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      const json = await safeParseJsonText<{ ok?: boolean; resolvedUrl?: string }>(res);
      if (json?.ok && json.resolvedUrl) {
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
    if (!raw) return null;
    const session = JSON.parse(raw) as AuthSession;
    if (session && session.user) {
      session.user.role = normalizeUserRole(session.user.role);
    }
    return session;
  } catch {
    return null;
  }
}

export function setStoredSession(session: AuthSession | null): void {
  if (!session) {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  } else {
    const normalized: AuthSession = {
      ...session,
      user: {
        ...session.user,
        role: normalizeUserRole(session.user.role),
      },
    };
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(normalized));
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

function normalizeUnitCompare(unit?: unknown): string {
  return String(unit ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
}

export function isGlobalUnitScope(unit?: unknown): boolean {
  const clean = normalizeUnitCompare(unit);
  return !clean || clean === 'all' || clean === 'semua sekolah tarakanita';
}

export function isAlumniInUserScope(
  alumni: { unit_sekolah?: string; angkatan?: number | string },
  user: { role: string; unit_sekolah?: string; angkatan_pic?: string }
): boolean {
  if (normalizeUserRole(user.role) === 'Super Admin') return true;
  const userUnit = String(user.unit_sekolah || '').trim();
  const hasUnitScope = !isGlobalUnitScope(userUnit);
  if (hasUnitScope) {
    return normalizeUnitCompare(alumni.unit_sekolah) === normalizeUnitCompare(userUnit);
  }
  return true;
}

export function isInfoInUserScope(
  info: { unit_sekolah?: string; target_angkatan?: string; status_persetujuan?: StatusPersetujuan | string },
  user: { role: string; unit_sekolah?: string; angkatan_pic?: string },
  includePublicApproved = false
): boolean {
  if (normalizeUserRole(user.role) === 'Super Admin') return true;
  const userUnit = String(user.unit_sekolah || '').trim();
  const userAngkatan = String(user.angkatan_pic || '').trim();
  const infoUnit = String(info.unit_sekolah || '').trim();
  const infoTarget = String(info.target_angkatan || '').trim();
  const isApproved = normalizeApprovalStatus(info.status_persetujuan) === 'Disetujui';

  const hasUnitScope = !isGlobalUnitScope(userUnit);
  const unitMatch = !hasUnitScope || normalizeUnitCompare(infoUnit) === normalizeUnitCompare(userUnit);
  const angkatanMatch =
    hasUnitScope || !userAngkatan || userAngkatan.toUpperCase() === 'ALL' || infoTarget === `Angkatan ${userAngkatan}`;

  if (unitMatch && angkatanMatch) return true;

  if (
    includePublicApproved &&
    isApproved &&
    (!infoTarget || infoTarget === 'Semua Angkatan') &&
    (isGlobalUnitScope(infoUnit) || unitMatch)
  ) {
    return true;
  }
  return false;
}

function loadUsersLocal(): AdminUser[] {
  const rawStored = localStorage.getItem(STORAGE_KEYS.USERS);
  let users: AdminUser[] = [];
  if (rawStored) {
    try {
      const parsed = JSON.parse(rawStored);
      if (Array.isArray(parsed)) {
        users = parsed as AdminUser[];
      }
    } catch {
      users = [];
    }
  }

  // Hanya isi INITIAL_USERS bila belum pernah ada data akun sama sekali (pertama kali)
  if (!rawStored || users.length === 0) {
    saveLocal(STORAGE_KEYS.USERS, INITIAL_USERS);
    return [...INITIAL_USERS];
  }

  const seenEmails = new Set<string>();
  const uniqueUsers: AdminUser[] = [];
  for (const u of users) {
    const emailKey = String(u.email || '').toLowerCase().trim();
    if (emailKey && !seenEmails.has(emailKey)) {
      seenEmails.add(emailKey);
      uniqueUsers.push({
        ...u,
        role: normalizeUserRole(u.role),
        unit_sekolah: u.unit_sekolah || 'ALL',
        angkatan_pic: 'ALL',
      });
    }
  }

  const hasSuperAdmin = uniqueUsers.some((u) => u.role === 'Super Admin');
  if (!hasSuperAdmin) {
    uniqueUsers.unshift(INITIAL_USERS[0]);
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
    if (parsed.hostname === 'script.google.com' && parsed.pathname.replace(/\/+$/, '').endsWith('/dev')) {
      throw new Error(
        'Link berakhiran /dev adalah tautan Test Deployment khusus pemilik script. Klik Deploy > New deployment > Web App lalu gunakan URL berakhiran /exec.'
      );
    }
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message.includes('Link tersebut') || err.message.includes('Link berakhiran /dev'))
    ) {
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
  body?: Record<string, unknown>,
  timeoutMs = 25000
): Promise<T> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch(resolveAppApiUrl('api/gas-proxy'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, method, body }),
      signal: controller ? controller.signal : undefined,
    });
    if (timer) clearTimeout(timer);
    const json = await safeParseJsonText<{ ok?: boolean; error?: string }>(res);
    if (!json) {
      throw new Error(`Proxy Apps Script tidak mengembalikan JSON (HTTP ${res.status}).`);
    }
    if (!res.ok || !json.ok) {
      throw new GasApiError(
        json.error || `Gagal memproses permintaan API Apps Script (HTTP ${res.status}).`
      );
    }
    return json as T;
  } catch (err) {
    if (timer) clearTimeout(timer);
    if (err instanceof GasApiError) throw err;
    const msg = err instanceof Error ? err.message : String(err || '');
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error('Permintaan ke proxy Apps Script melebihi batas waktu.');
    }
    throw new Error(`Proxy Apps Script bermasalah: ${msg || 'tidak merespons'}`);
  }
}

function formatGasNetworkError(err: unknown, originalUrl: string): Error {
  const msg = err instanceof Error ? err.message : String(err || '');
  const isTimeout =
    (err instanceof Error && (err.name === 'AbortError' || err.name === 'TimeoutError')) ||
    /abort|timeout|melebihi batas waktu/i.test(msg);
  if (isTimeout) {
    return new Error(
      'Koneksi ke Google Apps Script melebihi batas waktu. Periksa koneksi internet Anda atau coba beberapa saat lagi.'
    );
  }
  if (/failed to fetch|networkerror|load failed|fetch|http \d+|bukan json|proxy apps script/i.test(msg)) {
    const extraHint = originalUrl.includes('/dev')
      ? ' URL Anda berakhiran /dev (khusus pemilik script); gantilah dengan URL deployment produksi berakhiran /exec.'
      : '';
    return new Error(
      `Tidak dapat terhubung ke Google Apps Script (${msg}). Pastikan koneksi internet aktif, URL berakhiran /exec, dan saat Deploy Web App opsi "Who has access" disetel ke "Anyone (Siapa saja)".${extraHint}`
    );
  }
  return err instanceof Error ? err : new Error(msg || 'Gagal menghubungi Google Apps Script.');
}

async function callGasGet<T>(
  gasUrl: string,
  params: Record<string, string>,
  timeoutMs = 15000
): Promise<T> {
  const endpoint = await resolveGasEndpoint(gasUrl);
  validateResolvedGasUrl(endpoint);
  const query = new URLSearchParams(params).toString();
  const sep = endpoint.includes('?') ? '&' : '?';
  const targetUrl = `${endpoint}${sep}${query}`;

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const res = await fetch(targetUrl, {
      redirect: 'follow',
      signal: controller ? controller.signal : undefined,
    });
    if (timer) clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await safeParseJsonText<{ ok?: boolean; error?: string }>(res);
    if (!json) {
      throw new Error('Respon Apps Script bukan JSON.');
    }
    if (!json.ok) {
      throw new GasApiError(json.error || 'Permintaan API Apps Script ditolak oleh server.');
    }
    return json as T;
  } catch (directErr) {
    if (timer) clearTimeout(timer);
    if (directErr instanceof GasApiError) {
      throw directErr;
    }
    try {
      return await callGasViaProxy<T>(targetUrl, 'GET', undefined, Math.max(timeoutMs, 15000));
    } catch (proxyErr) {
      if (proxyErr instanceof GasApiError) {
        throw proxyErr;
      }
      if (
        proxyErr instanceof Error &&
        !/failed to fetch|proxy apps script|melebihi batas waktu|networkerror|load failed/i.test(
          proxyErr.message
        )
      ) {
        throw proxyErr;
      }
      throw formatGasNetworkError(directErr, endpoint);
    }
  }
}

async function callGasPost<T>(
  gasUrl: string,
  body: Record<string, unknown>,
  timeoutMs = 25000
): Promise<T> {
  const endpoint = await resolveGasEndpoint(gasUrl);
  validateResolvedGasUrl(endpoint);

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // menghindari preflight CORS di Google Apps Script
      body: JSON.stringify(body),
      signal: controller ? controller.signal : undefined,
    });
    if (timer) clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await safeParseJsonText<{ ok?: boolean; error?: string }>(res);
    if (!json) {
      throw new Error('Respon Apps Script bukan JSON.');
    }
    if (!json.ok) throw new GasApiError(json.error || 'Operasi API Apps Script gagal.');
    return json as T;
  } catch (directErr) {
    if (timer) clearTimeout(timer);
    if (directErr instanceof GasApiError) {
      throw directErr;
    }
    try {
      return await callGasViaProxy<T>(endpoint, 'POST', body, timeoutMs);
    } catch (proxyErr) {
      if (proxyErr instanceof GasApiError) {
        throw proxyErr;
      }
      if (
        proxyErr instanceof Error &&
        !/failed to fetch|proxy apps script|melebihi batas waktu|networkerror|load failed/i.test(
          proxyErr.message
        )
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
      role: normalizeUserRole(u.role),
      password: plain,
      unit_sekolah: u.unit_sekolah || 'ALL',
      angkatan_pic: String(u.angkatan_pic || 'ALL'),
    };
  });
}

function getNextUserId(existingUsers: AdminUser[]): string {
  const usedIds = new Set(existingUsers.map((u) => String(u.user_id || '').trim()).filter(Boolean));
  let maxNum = 0;
  for (const u of existingUsers) {
    const match = String(u.user_id || '').match(/^USR-(\d+)$/i);
    if (match) {
      const n = Number(match[1]);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
    }
  }
  let nextNum = Math.max(maxNum + 1, existingUsers.length + 1);
  let candidate = `USR-${String(nextNum).padStart(3, '0')}`;
  while (usedIds.has(candidate)) {
    nextNum++;
    candidate = `USR-${String(nextNum).padStart(3, '0')}`;
  }
  return candidate;
}

export function ensureUserForAlumni(alumni: AlumniRecord): boolean {
  const email = String(alumni.email || '').trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return false;
  const users = loadStoredUsersRaw();
  const exists = users.some((u) => String(u.email || '').trim().toLowerCase() === email);
  if (exists) return false;
  const resolvedUnit = !isGlobalUnitScope(alumni.unit_sekolah)
    ? String(alumni.unit_sekolah).trim()
    : TARAKANITA_SCHOOL_UNITS[0] || 'SMA Tarakanita Citra Raya';
  const newUser: AdminUser = {
    user_id: getNextUserId(users),
    nama_lengkap: alumni.nama_lengkap,
    email,
    password: 'tarki123',
    role: 'Koordinator Alumni',
    unit_sekolah: resolvedUnit,
    angkatan_pic: 'ALL',
    status_akun: 'Aktif',
    last_login: '',
  };
  users.push(newUser);
  saveLocal(STORAGE_KEYS.USERS, users);
  return true;
}

export function ensureUserAccountsForAlumni(alumniList: AlumniRecord[]): number {
  let created = 0;
  alumniList.forEach((a) => {
    if (ensureUserForAlumni(a)) created++;
  });
  return created;
}


export function buildLocalAccountDirectory(usersOverride?: AdminUser[]): AccountDirectoryEntry[] {
  const source = usersOverride && usersOverride.length > 0 ? usersOverride : loadUsersLocal();
  const seen = new Set<string>();
  const list: AccountDirectoryEntry[] = [];
  for (const u of source) {
    const em = String(u.email || '').toLowerCase().trim();
    if (!em || seen.has(em)) continue;
    seen.add(em);
    list.push({
      email: em,
      role: normalizeUserRole(u.role),
      status_akun: u.status_akun || 'Aktif',
      unit_sekolah: u.unit_sekolah || 'ALL',
      angkatan_pic: 'ALL',
    });
  }
  return list;
}

function applyPulledSettingsFromGas(data: {
  agendaCategories?: string[];
  customAgendaCategories?: string[];
  agendaCategoryItems?: AgendaCategoryRecord[];
  emailNotifEnabled?: boolean;
  autoSyncEnabled?: boolean;
  themeMode?: string;
  defaultDirektoriView?: string;
  sheetsBlueprintMinimized?: boolean | string;
  codeGsMinimized?: boolean | string;
  alumniToolsMinimized?: boolean | string;
  minimizedSheetTabs?: string | string[];
  alumniSortKey?: string;
  alumniSortDir?: string;
  alumniViewMode?: string;
  alumniLayoutMode?: string;
  usersSortKey?: string;
  usersSortDir?: string;
  usersViewMode?: string;
  usersLayoutMode?: string;
  blueprintLayoutMode?: string;
  customSchoolUnits?: unknown;
  chartsMinimized?: unknown;
  lastSyncAt?: string;
  lastSyncBy?: string;
  spreadsheetUrl?: string;
  gasUrl?: string;
  gas_web_app_url?: string;
  appName?: string;
  appTagline?: string;
  appCreator?: string;
  logoUrl?: string;
  bannerUrl?: string;
  pdfExportColumns?: string | string[];
  app_name?: string;
  app_tagline?: string;
  app_creator?: string;
  app_logo_url?: string;
  app_banner_url?: string;
  pdf_export_columns?: string | string[];
  sheets_blueprint_minimized?: boolean | string;
  code_gs_minimized?: boolean | string;
  alumni_tools_minimized?: boolean | string;
  minimized_sheet_tabs?: string | string[];
  alumni_sort_key?: string;
  alumni_sort_dir?: string;
  alumni_view_mode?: string;
  alumni_layout_mode?: string;
  users_sort_key?: string;
  users_sort_dir?: string;
  users_view_mode?: string;
  users_layout_mode?: string;
  blueprint_layout_mode?: string;
  custom_school_units?: unknown;
  charts_minimized?: unknown;
}): void {
  syncCategoryItemsFromGas(data.agendaCategories, data.customAgendaCategories, data.agendaCategoryItems);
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
  const rawBpMin = data.sheetsBlueprintMinimized ?? data.sheets_blueprint_minimized;
  if (rawBpMin !== undefined) {
    setSheetsBlueprintMinimizedLocal(rawBpMin === true || String(rawBpMin).toLowerCase() === 'true');
  }
  const rawCodeGsMin = data.codeGsMinimized ?? data.code_gs_minimized;
  if (rawCodeGsMin !== undefined) {
    setCodeGsMinimizedLocal(rawCodeGsMin === true || String(rawCodeGsMin).toLowerCase() === 'true');
  }
  const rawAlumniToolsMin = data.alumniToolsMinimized ?? data.alumni_tools_minimized;
  if (rawAlumniToolsMin !== undefined) {
    setAlumniToolsMinimizedLocal(
      rawAlumniToolsMin === true || String(rawAlumniToolsMin).toLowerCase() === 'true'
    );
  }
  const rawMinTabs = data.minimizedSheetTabs ?? data.minimized_sheet_tabs;
  if (rawMinTabs !== undefined) {
    setMinimizedSheetTabsLocal(parseMinimizedSheetTabs(rawMinTabs));
  }
  const rawSortKey = data.alumniSortKey ?? data.alumni_sort_key;
  const rawSortDir = data.alumniSortDir ?? data.alumni_sort_dir;
  if (rawSortKey !== undefined || rawSortDir !== undefined) {
    const curSort = getAlumniSortLocal();
    setAlumniSortLocal(
      rawSortKey !== undefined ? normalizeAlumniSortKey(rawSortKey) : curSort.key,
      rawSortDir === 'desc' ? 'desc' : rawSortDir === 'asc' ? 'asc' : curSort.dir
    );
  }
  const rawAlumniViewMode = data.alumniViewMode ?? data.alumni_view_mode;
  if (rawAlumniViewMode === 'grouped' || rawAlumniViewMode === 'table') {
    setAlumniViewModeLocal(rawAlumniViewMode);
  }
  const rawAlumniLayoutMode = data.alumniLayoutMode ?? data.alumni_layout_mode;
  if (rawAlumniLayoutMode === 'table' || rawAlumniLayoutMode === 'card') {
    setAlumniLayoutModeLocal(rawAlumniLayoutMode);
  }
  const rawUsersSortKey = data.usersSortKey ?? data.users_sort_key;
  const rawUsersSortDir = data.usersSortDir ?? data.users_sort_dir;
  if (rawUsersSortKey !== undefined || rawUsersSortDir !== undefined) {
    const curUserSort = getUsersSortLocal();
    setUsersSortLocal(
      rawUsersSortKey !== undefined ? normalizeUserSortKey(rawUsersSortKey) : curUserSort.key,
      rawUsersSortDir === 'desc' ? 'desc' : rawUsersSortDir === 'asc' ? 'asc' : curUserSort.dir
    );
  }
  const rawUsersViewMode = data.usersViewMode ?? data.users_view_mode;
  if (rawUsersViewMode === 'grouped' || rawUsersViewMode === 'table') {
    setUsersViewModeLocal(rawUsersViewMode);
  }
  const rawUsersLayoutMode = data.usersLayoutMode ?? data.users_layout_mode;
  if (rawUsersLayoutMode === 'table' || rawUsersLayoutMode === 'card') {
    setUsersLayoutModeLocal(rawUsersLayoutMode);
  }
  const rawBlueprintLayoutMode = data.blueprintLayoutMode ?? data.blueprint_layout_mode;
  if (rawBlueprintLayoutMode === 'table' || rawBlueprintLayoutMode === 'card') {
    setBlueprintLayoutModeLocal(rawBlueprintLayoutMode);
  }
  const rawCustomSchools = data.customSchoolUnits ?? data.custom_school_units;
  if (rawCustomSchools !== undefined) {
    setCustomSchoolUnitsLocal(parseCustomSchoolUnits(rawCustomSchools), true);
  }
  const rawChartsMin = data.chartsMinimized ?? data.charts_minimized;
  if (rawChartsMin !== undefined && String(rawChartsMin).trim() !== '') {
    setChartsMinimizedLocal(parseChartsMinimizedMap(rawChartsMin));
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

  if (data.bannerUrl !== undefined) patchBranding.bannerUrl = normalizeBannerUrl(data.bannerUrl);
  else if (data.app_banner_url !== undefined) {
    patchBranding.bannerUrl = normalizeBannerUrl(data.app_banner_url);
  }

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
  let gasUrl = getGasUrl();
  if (!gasUrl) {
    const serverCfg = await syncDatabaseConfigFromServer();
    if (serverCfg?.gasUrl) {
      gasUrl = serverCfg.gasUrl;
    }
  }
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
      sheetsBlueprintMinimized?: boolean | string;
      codeGsMinimized?: boolean | string;
      alumniToolsMinimized?: boolean | string;
      minimizedSheetTabs?: string | string[];
      alumniSortKey?: string;
      alumniSortDir?: string;
      alumniViewMode?: string;
      alumniLayoutMode?: string;
      usersSortKey?: string;
      usersSortDir?: string;
      usersViewMode?: string;
      usersLayoutMode?: string;
      blueprintLayoutMode?: string;
      customSchoolUnits?: unknown;
      chartsMinimized?: unknown;
      lastSyncAt?: string;
      lastSyncBy?: string;
      spreadsheetUrl?: string;
      gasUrl?: string;
      appName?: string;
      appTagline?: string;
      appCreator?: string;
      logoUrl?: string;
      bannerUrl?: string;
      pdfExportColumns?: string | string[];
    }>(gasUrl, {
      action: 'getPublicData',
    });
    applyPulledSettingsFromGas(data);
    const infoReuni = (data.infoReuni || [])
      .map(normalizeInfoReuni)
      .filter((item) => item.status_persetujuan === 'Disetujui');
    return {
      alumni: (data.alumni || []).map(normalizeRecord),
      infoReuni,
      agendaCategories:
        Array.isArray(data.agendaCategories) && data.agendaCategories.length > 0
          ? data.agendaCategories
          : getAgendaCategories(infoReuni),
      source: 'google_sheets',
    };
  }

  const alumni = loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI).map(normalizeRecord);
  const infoReuni = loadLocal<InfoReuni[]>(STORAGE_KEYS.INFO, INITIAL_INFO_REUNI)
    .map(normalizeInfoReuni)
    .filter((item) => item.status_persetujuan === 'Disetujui');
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
    const session: AuthSession = {
      token: res.token,
      user: { ...res.user, role: normalizeUserRole(res.user?.role) },
    };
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
  const session: AuthSession = {
    token: res.token,
    user: { ...res.user, role: normalizeUserRole(res.user?.role) },
  };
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
  accountDirectory: AccountDirectoryEntry[];
  agendaCategories?: string[];
  agendaCategoryItems: AgendaCategoryRecord[];
  emailNotifEnabled?: boolean;
  autoSyncEnabled?: boolean;
  themeMode?: 'light' | 'dark';
  defaultDirektoriView?: 'grouped' | 'list';
  sheetsBlueprintMinimized?: boolean;
  codeGsMinimized?: boolean;
  alumniToolsMinimized?: boolean;
  minimizedSheetTabs?: Record<string, boolean>;
  alumniSortKey?: StoredAlumniSortKey;
  alumniSortDir?: 'asc' | 'desc';
  alumniViewMode?: StoredAlumniViewMode;
  alumniLayoutMode?: StoredTableLayoutMode;
  usersSortKey?: StoredUserSortKey;
  usersSortDir?: 'asc' | 'desc';
  usersViewMode?: StoredAlumniViewMode;
  usersLayoutMode?: StoredTableLayoutMode;
  blueprintLayoutMode?: StoredTableLayoutMode;
  customSchoolUnits?: string[];
  chartsMinimized?: ChartsMinimizedMap;
  lastSyncAt?: string;
  lastSyncBy?: string;
  spreadsheetUrl?: string;
  spreadsheetName?: string;
  gasUrl?: string;
  appName?: string;
  appTagline?: string;
  appCreator?: string;
  logoUrl?: string;
  bannerUrl?: string;
  pdfExportColumns?: string[];
}> {
  const isSuperAdmin = session.user.role === 'Super Admin';
  const gasUrl = getGasUrl();
  if (gasUrl) {
    const res = await callGasPostWithSession<{
      alumni: AlumniRecord[];
      infoReuni: InfoReuni[];
      users: AdminUser[];
      accountDirectory?: AccountDirectoryEntry[];
      agendaCategories?: string[];
      customAgendaCategories?: string[];
      agendaCategoryItems?: AgendaCategoryRecord[];
      emailNotifEnabled?: boolean;
      autoSyncEnabled?: boolean;
      themeMode?: string;
      defaultDirektoriView?: string;
      sheetsBlueprintMinimized?: boolean | string;
      codeGsMinimized?: boolean | string;
      alumniToolsMinimized?: boolean | string;
      minimizedSheetTabs?: string | string[];
      alumniSortKey?: string;
      alumniSortDir?: string;
      alumniViewMode?: string;
      alumniLayoutMode?: string;
      usersSortKey?: string;
      usersSortDir?: string;
      usersViewMode?: string;
      usersLayoutMode?: string;
      blueprintLayoutMode?: string;
      customSchoolUnits?: unknown;
      chartsMinimized?: unknown;
      lastSyncAt?: string;
      lastSyncBy?: string;
      spreadsheetUrl?: string;
      spreadsheetName?: string;
      gasUrl?: string;
      appName?: string;
      appTagline?: string;
      appCreator?: string;
      logoUrl?: string;
      bannerUrl?: string;
      pdfExportColumns?: string | string[];
    }>(gasUrl, session, {
      action: 'getAdminDashboard',
    });
    const normalizedAlumni = (res.alumni || []).map(normalizeRecord);
    const mergedUsers = isSuperAdmin ? mergeUsersWithLocalPasswords(res.users || []) : [];
    const normalizedInfo = (res.infoReuni || []).map(normalizeInfoReuni);
    if (isSuperAdmin) {
      saveLocal(STORAGE_KEYS.ALUMNI, normalizedAlumni);
      saveLocal(STORAGE_KEYS.INFO, normalizedInfo);
      if (mergedUsers.length > 0) {
        saveLocal(STORAGE_KEYS.USERS, mergedUsers);
      }
    }
    applyPulledSettingsFromGas(res);

    const categoryItems =
      Array.isArray(res.agendaCategoryItems) && res.agendaCategoryItems.length > 0
        ? res.agendaCategoryItems.map((c) => ({
            ...c,
            jenis: isDefaultCategoryName(c.nama_kategori) ? ('Standar' as const) : ('Kustom' as const),
            status_persetujuan: isDefaultCategoryName(c.nama_kategori)
              ? ('Disetujui' as const)
              : normalizeApprovalStatus(c.status_persetujuan),
          }))
        : getAllAgendaCategoryItems(normalizedInfo);

    const visibleCategoryNames = Array.from(
      new Set(
        categoryItems
          .filter(
            (c) =>
              c.status_persetujuan === 'Disetujui' ||
              isSuperAdmin ||
              String(c.dibuat_oleh || '') === String(session.user.nama_lengkap || '')
          )
          .map((c) => c.nama_kategori)
      )
    );

    const accountDirectory: AccountDirectoryEntry[] =
      Array.isArray(res.accountDirectory) && res.accountDirectory.length > 0
        ? res.accountDirectory.map((entry) => ({
            ...entry,
            role: normalizeUserRole(entry.role),
          }))
        : mergedUsers.length > 0
          ? buildLocalAccountDirectory(mergedUsers)
          : buildLocalAccountDirectory();

    return {
      alumni: isSuperAdmin
        ? normalizedAlumni
        : normalizedAlumni.filter((a) => isAlumniInUserScope(a, session.user)),
      infoReuni: isSuperAdmin
        ? normalizedInfo
        : normalizedInfo.filter((i) => isInfoInUserScope(i, session.user, true)),
      users: mergedUsers,
      accountDirectory,
      agendaCategories:
        visibleCategoryNames.length > 0 ? visibleCategoryNames : getAgendaCategories(normalizedInfo),
      agendaCategoryItems: categoryItems,
      emailNotifEnabled: res.emailNotifEnabled,
      autoSyncEnabled: res.autoSyncEnabled,
      themeMode: res.themeMode === 'dark' ? 'dark' : res.themeMode === 'light' ? 'light' : undefined,
      defaultDirektoriView:
        res.defaultDirektoriView === 'list'
          ? 'list'
          : res.defaultDirektoriView === 'grouped'
            ? 'grouped'
            : undefined,
      sheetsBlueprintMinimized: getSheetsBlueprintMinimizedLocal(),
      codeGsMinimized: getCodeGsMinimizedLocal(),
      alumniToolsMinimized: getAlumniToolsMinimizedLocal(),
      minimizedSheetTabs: getMinimizedSheetTabsLocal(),
      alumniSortKey: getAlumniSortLocal().key,
      alumniSortDir: getAlumniSortLocal().dir,
      alumniViewMode: getAlumniViewModeLocal(),
      alumniLayoutMode: getAlumniLayoutModeLocal(),
      usersSortKey: getUsersSortLocal().key,
      usersSortDir: getUsersSortLocal().dir,
      usersViewMode: getUsersViewModeLocal(),
      usersLayoutMode: getUsersLayoutModeLocal(),
      blueprintLayoutMode: getBlueprintLayoutModeLocal(),
      customSchoolUnits: getCustomSchoolUnits(),
      chartsMinimized: getChartsMinimizedLocal(),
      lastSyncAt: res.lastSyncAt,
      lastSyncBy: res.lastSyncBy,
      spreadsheetUrl: res.spreadsheetUrl,
      spreadsheetName: res.spreadsheetName,
      gasUrl: res.gasUrl,
      appName: res.appName,
      appTagline: res.appTagline,
      appCreator: DEFAULT_APP_CREATOR,
      logoUrl: res.logoUrl,
      bannerUrl: res.bannerUrl,
      pdfExportColumns: res.pdfExportColumns ? parsePdfColumnsList(res.pdfExportColumns) : getPdfExportColumns(),
    };
  }

  const allAlumni = loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI).map(normalizeRecord);
  const allInfo = loadLocal<InfoReuni[]>(STORAGE_KEYS.INFO, INITIAL_INFO_REUNI).map(normalizeInfoReuni);
  const allUsers = loadUsersLocal();

  const filteredAlumni = isSuperAdmin
    ? allAlumni
    : allAlumni.filter((a) => isAlumniInUserScope(a, session.user));

  const filteredInfo = isSuperAdmin
    ? allInfo
    : allInfo.filter((i) => isInfoInUserScope(i, session.user, true));

  const usersList = isSuperAdmin ? allUsers : [];
  const accountDirectory = buildLocalAccountDirectory(allUsers);
  const allCategoryItems = getAllAgendaCategoryItems(allInfo);
  const visibleCategoryItems = isSuperAdmin
    ? allCategoryItems
    : allCategoryItems.filter(
        (c) =>
          c.status_persetujuan === 'Disetujui' ||
          String(c.dibuat_oleh || '') === String(session.user.nama_lengkap || '')
      );
  const branding = getStoredBranding();
  const localSort = getAlumniSortLocal();
  const localUserSort = getUsersSortLocal();

  return {
    alumni: filteredAlumni,
    infoReuni: filteredInfo,
    users: usersList,
    accountDirectory,
    agendaCategories: visibleCategoryItems.map((c) => c.nama_kategori),
    agendaCategoryItems: visibleCategoryItems,
    emailNotifEnabled: getEmailNotifEnabled(),
    autoSyncEnabled: getAutoSyncEnabled(),
    themeMode: getThemeModeLocal(),
    defaultDirektoriView: getDirektoriGroupByUnit() ? 'grouped' : 'list',
    sheetsBlueprintMinimized: getSheetsBlueprintMinimizedLocal(),
    codeGsMinimized: getCodeGsMinimizedLocal(),
    alumniToolsMinimized: getAlumniToolsMinimizedLocal(),
    minimizedSheetTabs: getMinimizedSheetTabsLocal(),
    alumniSortKey: localSort.key,
    alumniSortDir: localSort.dir,
    alumniViewMode: getAlumniViewModeLocal(),
    alumniLayoutMode: getAlumniLayoutModeLocal(),
    usersSortKey: localUserSort.key,
    usersSortDir: localUserSort.dir,
    usersViewMode: getUsersViewModeLocal(),
    usersLayoutMode: getUsersLayoutModeLocal(),
    blueprintLayoutMode: getBlueprintLayoutModeLocal(),
    customSchoolUnits: getCustomSchoolUnits(),
    chartsMinimized: getChartsMinimizedLocal(),
    lastSyncAt: getLastSyncAt(),
    lastSyncBy: getLastSyncBy(),
    spreadsheetUrl: getSpreadsheetUrl(),
    gasUrl: getGasUrl(),
    appName: branding.appName,
    appTagline: branding.appTagline,
    appCreator: DEFAULT_APP_CREATOR,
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
    !isAlumniInUserScope(list[idx], session.user)
  ) {
    const uUnit = String(session.user.unit_sekolah || '').trim();
    const uAng = String(session.user.angkatan_pic || '').trim();
    const scopeText =
      !isGlobalUnitScope(uUnit)
        ? `unit ${uUnit}`
        : uAng && uAng.toUpperCase() !== 'ALL'
          ? `Angkatan ${uAng}`
          : 'cakupan Anda';
    throw new Error(`Akses ditolak: Anda hanya berwenang mengelola data alumni dari ${scopeText}.`);
  }

  const userUnit = String(session.user.unit_sekolah || '').trim();
  const userAng = String(session.user.angkatan_pic || '').trim();
  const hasUnitScope = !isGlobalUnitScope(userUnit);
  const safePatch =
    session.user.role === 'Super Admin'
      ? sanitizedPayload
      : {
          ...sanitizedPayload,
          ...(hasUnitScope ? { unit_sekolah: list[idx].unit_sekolah } : {}),
          ...(!hasUnitScope && userAng && userAng.toUpperCase() !== 'ALL'
            ? { angkatan: list[idx].angkatan, tahun_lulus: list[idx].tahun_lulus }
            : {}),
        };

  if (
    safePatch.status_verifikasi === 'Menunggu Verifikasi' &&
    list[idx].status_verifikasi === 'Terverifikasi' &&
    list[idx].email &&
    session.user.email &&
    list[idx].email.toLowerCase().trim() === session.user.email.toLowerCase().trim()
  ) {
    throw new Error(
      'Data alumni tertaut dengan akun aktif Anda saat ini sehingga otomatis dilindungi dari unverifikasi.'
    );
  }

  list[idx] = {
    ...list[idx],
    ...safePatch,
    updated_at: new Date().toISOString(),
  };
  saveLocal(STORAGE_KEYS.ALUMNI, list);
  return list[idx];
}

export async function adminSaveInfoReuni(
  session: AuthSession,
  payload: Partial<InfoReuni> & { judul: string }
): Promise<InfoReuni> {
  const isSuperAdmin = session.user.role === 'Super Admin';
  const gasUrl = getGasUrl();
  if (gasUrl) {
    const res = await callGasPostWithSession<{ info: InfoReuni }>(gasUrl, session, {
      action: 'adminSaveInfoReuni',
      payload,
    });
    return normalizeInfoReuni(res.info);
  }

  const list = loadLocal<InfoReuni[]>(STORAGE_KEYS.INFO, INITIAL_INFO_REUNI).map(normalizeInfoReuni);
  const userUnit = String(session.user.unit_sekolah || '').trim();
  const userAng = String(session.user.angkatan_pic || '').trim();
  const hasUnitScope = !isGlobalUnitScope(userUnit);
  const isEdit = Boolean(payload.info_id);
  const infoId = isEdit ? payload.info_id! : `INF-${String(list.length + 1).padStart(3, '0')}`;
  const existingIdx = isEdit ? list.findIndex((i) => i.info_id === infoId) : -1;
  const existingItem = existingIdx !== -1 ? list[existingIdx] : undefined;

  const targetAngkatan = isSuperAdmin
    ? payload.target_angkatan || 'Semua Angkatan'
    : !hasUnitScope && userAng && userAng.toUpperCase() !== 'ALL'
      ? `Angkatan ${userAng}`
      : payload.target_angkatan || 'Semua Angkatan';

  const resolvedUnitSekolah = isSuperAdmin
    ? payload.unit_sekolah ?? existingItem?.unit_sekolah
    : hasUnitScope
      ? userUnit
      : payload.unit_sekolah ?? existingItem?.unit_sekolah ?? 'Semua Sekolah Tarakanita';

  const approvalStatus: StatusPersetujuan = isSuperAdmin
    ? normalizeApprovalStatus(payload.status_persetujuan || existingItem?.status_persetujuan || 'Disetujui')
    : 'Menunggu Persetujuan';

  const record: InfoReuni = {
    info_id: infoId,
    judul: payload.judul,
    kategori: payload.kategori || 'Reuni Angkatan',
    target_angkatan: targetAngkatan,
    tanggal_acara: payload.tanggal_acara || '',
    waktu_lokasi: payload.waktu_lokasi || '',
    ringkasan: payload.ringkasan || '',
    kontak_panitia: payload.kontak_panitia || '',
    dibuat_oleh: existingItem?.dibuat_oleh || session.user.nama_lengkap,
    created_at: existingItem?.created_at || new Date().toISOString(),
    gambar: payload.gambar,
    unit_sekolah: resolvedUnitSekolah,
    status_persetujuan: approvalStatus,
  };

  if (isEdit && existingIdx !== -1) {
    if (!isSuperAdmin && !isInfoInUserScope(list[existingIdx], session.user, false)) {
      throw new Error('Akses ditolak untuk mengubah agenda unit sekolah atau angkatan lain.');
    }
    list[existingIdx] = { ...list[existingIdx], ...record };
  } else {
    list.unshift(record);
  }
  saveLocal(STORAGE_KEYS.INFO, list);

  if (record.kategori) {
    addCustomAgendaCategory(record.kategori, {
      status: isSuperAdmin ? 'Disetujui' : 'Menunggu Persetujuan',
      dibuatOleh: session.user.nama_lengkap,
    });
  }
  return record;
}

export async function adminApproveInfoReuni(
  session: AuthSession,
  infoId: string,
  statusPersetujuan: StatusPersetujuan
): Promise<{ info: InfoReuni; message: string }> {
  if (session.user.role !== 'Super Admin') {
    throw new Error('Hanya Super Admin yang berwenang menyetujui atau menolak pengumuman & agenda reuni.');
  }

  const gasUrl = getGasUrl();
  if (gasUrl) {
    const res = await callGasPostWithSession<{ info: InfoReuni; message?: string }>(gasUrl, session, {
      action: 'adminApproveInfoReuni',
      info_id: infoId,
      status_persetujuan: statusPersetujuan,
    });
    return {
      info: normalizeInfoReuni(res.info),
      message:
        res.message ||
        (statusPersetujuan === 'Disetujui'
          ? 'Pengumuman & agenda telah DISETUJUI dan tayang ke publik.'
          : `Status pengumuman diubah menjadi "${statusPersetujuan}".`),
    };
  }

  const list = loadLocal<InfoReuni[]>(STORAGE_KEYS.INFO, INITIAL_INFO_REUNI).map(normalizeInfoReuni);
  const idx = list.findIndex((i) => i.info_id === infoId);
  if (idx === -1) throw new Error('Pengumuman / agenda tidak ditemukan.');

  const updated: InfoReuni = {
    ...list[idx],
    status_persetujuan: statusPersetujuan,
  };
  list[idx] = updated;
  saveLocal(STORAGE_KEYS.INFO, list);

  if (statusPersetujuan === 'Disetujui' && updated.kategori && !isDefaultCategoryName(updated.kategori)) {
    const meta = getAllAgendaCategoryItems(list).filter((c) => c.jenis === 'Kustom');
    const nextMeta = meta.map((c) =>
      c.nama_kategori.toLowerCase() === updated.kategori.trim().toLowerCase() &&
      c.status_persetujuan === 'Menunggu Persetujuan'
        ? { ...c, status_persetujuan: 'Disetujui' as const }
        : c
    );
    saveStoredCategoryMeta(nextMeta);
  }

  return {
    info: updated,
    message:
      statusPersetujuan === 'Disetujui'
        ? `Pengumuman & agenda "${updated.judul}" telah DISETUJUI dan tayang ke publik.`
        : `Status pengumuman "${updated.judul}" diubah menjadi "${statusPersetujuan}".`,
  };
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
    !isInfoInUserScope(list[idx], session.user, false)
  ) {
    throw new Error('Akses ditolak untuk menghapus agenda unit sekolah atau angkatan lain.');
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
      user_id: getNextUserId(users),
      nama_lengkap: payload.nama_lengkap,
      email: payload.email.toLowerCase().trim(),
      password: payload.password || 'tarki2026',
      role: normalizeUserRole(payload.role),
      unit_sekolah:
        payload.role === 'Super Admin'
          ? 'ALL'
          : !isGlobalUnitScope(payload.unit_sekolah)
            ? String(payload.unit_sekolah).trim()
            : TARAKANITA_SCHOOL_UNITS[0] || 'ALL',
      angkatan_pic: 'ALL',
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
    !isAlumniInUserScope(list[idx], session.user)
  ) {
    throw new Error('Akses ditolak: Anda hanya berwenang menghapus data alumni dari sekolah asal Anda.');
  }
  const item = list[idx];
  if (
    item.email &&
    session.user.email &&
    item.email.toLowerCase().trim() === session.user.email.toLowerCase().trim()
  ) {
    throw new Error('Data alumni tertaut dengan akun aktif Anda saat ini sehingga otomatis dilindungi dari penghapusan.');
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

export async function superAdminBatchUpdateUsers(
  session: AuthSession,
  userIds: string[],
  patch: Partial<AdminUser>
): Promise<number> {
  if (session.user.role !== 'Super Admin') {
    throw new Error('Hanya Super Admin yang berwenang melakukan update massal akun.');
  }
  const gasUrl = getGasUrl();
  if (gasUrl) {
    const res = await callGasPostWithSession<{ updatedCount?: number }>(gasUrl, session, {
      action: 'superAdminBatchUpdateUsers',
      user_ids: userIds,
      payload: patch,
    });
    return res.updatedCount || 0;
  }

  const users = loadUsersLocal();
  let count = 0;
  const targetSet = new Set(userIds);
  for (let i = 0; i < users.length; i++) {
    if (targetSet.has(users[i].user_id)) {
      const nextRole = patch.role !== undefined ? patch.role : users[i].role;
      users[i] = {
        ...users[i],
        ...(patch.role !== undefined ? { role: patch.role } : {}),
        ...(patch.unit_sekolah !== undefined ? { unit_sekolah: nextRole === 'Super Admin' ? 'ALL' : patch.unit_sekolah } : {}),
        ...(patch.angkatan_pic !== undefined ? { angkatan_pic: nextRole === 'Super Admin' ? 'ALL' : String(patch.angkatan_pic) } : {}),
        ...(patch.status_akun !== undefined ? { status_akun: patch.status_akun } : {}),
      };
      count++;
    }
  }
  saveLocal(STORAGE_KEYS.USERS, users);
  return count;
}

export async function superAdminBatchDeleteUsers(
  session: AuthSession,
  userIds: string[]
): Promise<number> {
  if (session.user.role !== 'Super Admin') {
    throw new Error('Hanya Super Admin yang berwenang menghapus massal akun.');
  }
  const gasUrl = getGasUrl();
  if (gasUrl) {
    const res = await callGasPostWithSession<{ deletedCount?: number }>(gasUrl, session, {
      action: 'superAdminBatchDeleteUsers',
      user_ids: userIds,
    });
    return res.deletedCount || 0;
  }

  const users = loadUsersLocal();
  const targetSet = new Set(userIds);
  targetSet.delete(session.user.user_id);

  const activeSuperAdmins = users.filter((u) => u.role === 'Super Admin' && u.status_akun === 'Aktif');
  const idsToDelete = users.filter((u) => targetSet.has(u.user_id)).map((u) => u.user_id);

  const remainingSuperAdmins = activeSuperAdmins.filter(
    (u) => !idsToDelete.includes(u.user_id)
  );
  if (remainingSuperAdmins.length === 0) {
    throw new Error('Minimal harus tersisa satu akun Super Admin aktif.');
  }

  const nextUsers = users.filter((u) => !idsToDelete.includes(u.user_id));
  saveLocal(STORAGE_KEYS.USERS, nextUsers);
  return idsToDelete.length;
}

export async function superAdminSwitchUser(
  session: AuthSession,
  targetUserId: string
): Promise<AuthSession> {
  if (session.user.role !== 'Super Admin') {
    throw new Error('Hanya Super Admin yang berwenang bertukar pengguna (Login ke akun lain).');
  }
  const cleanTargetId = String(targetUserId || '').trim();
  if (!cleanTargetId) {
    throw new Error('ID akun tujuan tidak valid.');
  }

  const gasUrl = getGasUrl();
  if (gasUrl) {
    try {
      const res = await callGasPostWithSession<{
        token: string;
        user: Omit<AdminUser, 'password'>;
      }>(gasUrl, session, {
        action: 'superAdminSwitchUser',
        target_user_id: cleanTargetId,
      });
      const nextSession: AuthSession = {
        token: res.token,
        user: { ...res.user, role: normalizeUserRole(res.user?.role) },
      };
      setStoredSession(nextSession);
      return nextSession;
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('Action POST tidak dikenali')) {
        throw new Error(
          'Script Code.gs di Google Apps Script Anda masih versi lama dan belum mendukung Tukar Pengguna (Login) v2.27.0. Salin Code.gs v2.27.0 dari tab Database lalu Deploy > Manage deployments > New version.'
        );
      }
      throw err;
    }
  }

  const users = loadUsersLocal();
  const idx = users.findIndex((u) => u.user_id === cleanTargetId);
  if (idx === -1) {
    throw new Error('Akun tujuan tidak ditemukan.');
  }
  if (users[idx].status_akun !== 'Aktif') {
    throw new Error(
      'Akun tujuan sedang Nonaktif. Aktifkan akun terlebih dahulu sebelum bertukar pengguna.'
    );
  }
  users[idx].last_login = new Date().toISOString();
  saveLocal(STORAGE_KEYS.USERS, users);

  const { password: _omit, ...safeUser } = users[idx];
  const nextSession: AuthSession = {
    token: `local-demo-${users[idx].user_id}`,
    user: safeUser,
  };
  setStoredSession(nextSession);
  return nextSession;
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

export interface DatabaseStatusInfo {
  state: 'online' | 'offline' | 'local';
  label: string;
  detail: string;
  latencyMs?: number;
  spreadsheetName?: string;
  checkedAt: string;
}

export async function checkDatabaseConnectionStatus(): Promise<DatabaseStatusInfo> {
  await syncDatabaseConfigFromServer();
  const checkedAt = new Date().toISOString();
  const gasUrl = getGasUrl();
  if (!gasUrl) {
    return {
      state: 'local',
      label: 'Mode Lokal',
      detail: 'Penyimpanan lokal browser (belum terhubung ke Google Sheets)',
      checkedAt,
    };
  }
  const start = Date.now();
  try {
    let json: { spreadsheetName?: string; version?: string };
    try {
      json = await callGasGet<{ spreadsheetName?: string; version?: string }>(
        gasUrl,
        { action: 'ping' },
        6500
      );
    } catch (pingErr) {
      const msg = pingErr instanceof Error ? pingErr.message : '';
      if (msg.includes('Action GET tidak dikenali')) {
        try {
          json = await callGasGet<{ spreadsheetName?: string; version?: string }>(
            gasUrl,
            { action: 'getVersion' },
            6500
          );
        } catch (verErr) {
          const verMsg = verErr instanceof Error ? verErr.message : '';
          if (verMsg.includes('Action GET tidak dikenali')) {
            json = await callGasGet<{ spreadsheetName?: string; version?: string }>(
              gasUrl,
              { action: 'getPublicData' },
              8000
            );
          } else {
            throw verErr;
          }
        }
      } else {
        throw pingErr;
      }
    }
    const latencyMs = Date.now() - start;
    const ssName = json.spreadsheetName ? String(json.spreadsheetName) : '';
    return {
      state: 'online',
      label: 'DB Online',
      detail: ssName
        ? `Terhubung: ${ssName} (${latencyMs}ms)`
        : `Terhubung ke Google Sheets (${latencyMs}ms)`,
      latencyMs,
      spreadsheetName: ssName || undefined,
      checkedAt,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Koneksi ke database terputus.';
    return {
      state: 'offline',
      label: 'DB Offline',
      detail: msg,
      checkedAt,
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
  if (!id_alumnis.length) return 0;
  return adminBatchUpdateAlumni(session, id_alumnis, {
    status_verifikasi: 'Terverifikasi',
  });
}

export async function adminImportAlumni(
  session: AuthSession,
  importedRecords: AlumniRecord[]
): Promise<{
  addedCount: number;
  updatedCount: number;
  skippedCount: number;
  mergedList: AlumniRecord[];
  syncedToDatabase: boolean;
  syncedAt?: string;
  lastSyncBy?: string;
  message: string;
}> {
  const isSuperAdmin = session.user.role === 'Super Admin';
  const normalizedIncoming = importedRecords.map(normalizeRecord);
  const storedLocal = loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI).map(
    normalizeRecord
  );
  const scopedIncoming = isSuperAdmin
    ? normalizedIncoming
    : normalizedIncoming.filter((r) => isAlumniInUserScope(r, session.user));
  const skippedCount = normalizedIncoming.length - scopedIncoming.length;

  const mergedMap = new Map<string, AlumniRecord>();
  storedLocal.forEach((a) => mergedMap.set(a.id_alumni, a));

  let addedCount = 0;
  let updatedCount = 0;
  scopedIncoming.forEach((rec) => {
    const byId = mergedMap.get(rec.id_alumni);
    if (byId) {
      mergedMap.set(rec.id_alumni, rec);
      updatedCount++;
      return;
    }
    const normEmail = rec.email.toLowerCase().trim();
    const normWa = normalizePhone(rec.no_whatsapp);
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
      mergedMap.set(existingId, { ...rec, id_alumni: existingId });
      updatedCount++;
    } else {
      mergedMap.set(rec.id_alumni, rec);
      addedCount++;
    }
  });

  const mergedList = Array.from(mergedMap.values());
  saveLocal(STORAGE_KEYS.ALUMNI, mergedList);

  const gasUrl = getGasUrl();
  if (gasUrl && scopedIncoming.length > 0) {
    try {
      const res = await callGasPostWithSession<{
        addedCount?: number;
        updatedCount?: number;
        skippedCount?: number;
        lastSyncAt?: string;
        lastSyncBy?: string;
        message?: string;
      }>(gasUrl, session, {
        action: 'adminImportAlumni',
        alumni: scopedIncoming,
      });
      if (res.lastSyncAt) setLastSyncAt(res.lastSyncAt);
      if (res.lastSyncBy) setLastSyncBy(res.lastSyncBy);
      const added = res.addedCount ?? addedCount;
      const updated = res.updatedCount ?? updatedCount;
      const skipped = (res.skippedCount ?? 0) + skippedCount;
      return {
        addedCount: added,
        updatedCount: updated,
        skippedCount: skipped,
        mergedList,
        syncedToDatabase: true,
        syncedAt: res.lastSyncAt,
        lastSyncBy: res.lastSyncBy,
        message:
          res.message ||
          `Berhasil mengimpor ${scopedIncoming.length} data alumni (${added} baru, ${updated} diperbarui${
            skipped > 0 ? `, ${skipped} di luar cakupan unit dilewati` : ''
          }) dan langsung dikirim ke Google Sheets!`,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('Action POST tidak dikenali') && isSuperAdmin) {
        const syncRes = await syncPushToGas(session, mergedList);
        return {
          addedCount,
          updatedCount,
          skippedCount,
          mergedList,
          syncedToDatabase: true,
          syncedAt: syncRes.syncedAt,
          lastSyncBy: syncRes.lastSyncBy,
          message: `Berhasil mengimpor ${scopedIncoming.length} data alumni (${addedCount} baru, ${updatedCount} diperbarui) dan langsung dikirim ke Google Sheets!`,
        };
      }
      throw err;
    }
  }

  return {
    addedCount,
    updatedCount,
    skippedCount,
    mergedList,
    syncedToDatabase: false,
    message: `Berhasil mengimpor ${scopedIncoming.length} data alumni (${addedCount} baru, ${updatedCount} diperbarui${
      skippedCount > 0 ? `, ${skippedCount} di luar cakupan unit dilewati` : ''
    }) ke penyimpanan lokal.`,
  };
}

export async function adminResetDatabase(session: AuthSession): Promise<{
  deletedAlumniCount: number;
  deletedInfoCount: number;
  deletedCoordinatorCount: number;
  syncedToDatabase: boolean;
  syncedAt?: string;
  lastSyncBy?: string;
  message: string;
}> {
  if (session.user.role !== 'Super Admin') {
    throw new Error('Hanya Super Admin yang berwenang melakukan Reset Data Database.');
  }

  const prevAlumni = loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, []);
  const prevInfo = loadLocal<InfoReuni[]>(STORAGE_KEYS.INFO, []);
  const prevUsers = loadUsersLocal();

  const superAdminsOnly = prevUsers.filter((u) => u.role === 'Super Admin');
  const deletedCoordinatorCount = prevUsers.length - superAdminsOnly.length;

  saveLocal(STORAGE_KEYS.ALUMNI, []);
  saveLocal(STORAGE_KEYS.INFO, []);
  saveLocal(STORAGE_KEYS.USERS, superAdminsOnly.length > 0 ? superAdminsOnly : [INITIAL_USERS[0]]);
  saveStoredCategoryMeta([]);
  saveCustomAgendaCategoriesLocal([]);

  const gasUrl = getGasUrl();
  if (gasUrl) {
    try {
      const res = await callGasPostWithSession<{
        deletedAlumniCount?: number;
        deletedInfoCount?: number;
        deletedCoordinatorCount?: number;
        lastSyncAt?: string;
        lastSyncBy?: string;
        message?: string;
      }>(gasUrl, session, {
        action: 'adminResetDatabase',
      });
      if (res.lastSyncAt) setLastSyncAt(res.lastSyncAt);
      if (res.lastSyncBy) setLastSyncBy(res.lastSyncBy);
      return {
        deletedAlumniCount: res.deletedAlumniCount ?? prevAlumni.length,
        deletedInfoCount: res.deletedInfoCount ?? prevInfo.length,
        deletedCoordinatorCount: res.deletedCoordinatorCount ?? deletedCoordinatorCount,
        syncedToDatabase: true,
        syncedAt: res.lastSyncAt,
        lastSyncBy: res.lastSyncBy,
        message:
          res.message ||
          `Reset Database berhasil! Menghapus ${res.deletedAlumniCount ?? prevAlumni.length} alumni, ${
            res.deletedInfoCount ?? prevInfo.length
          } agenda reuni, dan ${
            res.deletedCoordinatorCount ?? deletedCoordinatorCount
          } akun Koordinator. Pengaturan tampilan & akun Super Admin tetap dipertahankan.`,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('Action POST tidak dikenali')) {
        throw new Error(
          'Script Code.gs di Google Apps Script Anda belum diperbarui ke v2.34.0 yang mendukung Reset Data Database. Salin Code.gs v2.34.0 lalu Deploy > Manage deployments > New version.'
        );
      }
      throw err;
    }
  }

  return {
    deletedAlumniCount: prevAlumni.length,
    deletedInfoCount: prevInfo.length,
    deletedCoordinatorCount,
    syncedToDatabase: false,
    message: `Reset Database lokal berhasil! Menghapus ${prevAlumni.length} alumni, ${prevInfo.length} agenda reuni, dan ${deletedCoordinatorCount} akun Koordinator. Pengaturan tampilan & akun Super Admin tetap dipertahankan.`,
  };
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
      !isAlumniInUserScope(item, session.user)
    ) {
      return true;
    }
    if (
      item.email &&
      session.user.email &&
      item.email.toLowerCase().trim() === session.user.email.toLowerCase().trim()
    ) {
      return true; // Lindungi akun aktif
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

  const isSuperAdmin = session.user.role === 'Super Admin';
  const userUnit = String(session.user.unit_sekolah || '').trim();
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
    if (!isSuperAdmin && key === 'unit_sekolah' && !isGlobalUnitScope(userUnit)) {
      return;
    }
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
    if (!isSuperAdmin && !isAlumniInUserScope(item, session.user)) {
      return item;
    }
    const isActiveSessionRecord =
      Boolean(item.email && session.user.email) &&
      item.email.toLowerCase().trim() === session.user.email.toLowerCase().trim();
    const effectivePatch = { ...cleanPatch };
    if (
      isActiveSessionRecord &&
      item.status_verifikasi === 'Terverifikasi' &&
      effectivePatch.status_verifikasi === 'Menunggu Verifikasi'
    ) {
      delete effectivePatch.status_verifikasi;
    }
    if (Object.keys(effectivePatch).length === 0) {
      return item;
    }
    updatedCount++;
    return normalizeRecord({
      ...item,
      ...effectivePatch,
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
  if (session.user.role !== 'Super Admin') {
    throw new Error('Hanya Super Admin yang berwenang mengubah pengaturan notifikasi email.');
  }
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
): Promise<{ categories: string[]; categoryItems: AgendaCategoryRecord[]; message: string }> {
  const isSuperAdmin = session.user.role === 'Super Admin';
  const cleaned = String(categoryName || '').trim();
  if (!cleaned) {
    return {
      categories: getAgendaCategories(),
      categoryItems: getAllAgendaCategoryItems(),
      message: 'Nama kategori agenda tidak boleh kosong.',
    };
  }
  const defaultStatus: StatusPersetujuan = isSuperAdmin ? 'Disetujui' : 'Menunggu Persetujuan';
  addCustomAgendaCategory(cleaned, {
    status: defaultStatus,
    dibuatOleh: session.user.nama_lengkap,
  });

  const gasUrl = getGasUrl();
  if (gasUrl) {
    try {
      const res = await callGasPostWithSession<{
        agendaCategories?: string[];
        customAgendaCategories?: string[];
        agendaCategoryItems?: AgendaCategoryRecord[];
        message?: string;
      }>(gasUrl, session, {
        action: 'adminSaveAgendaCategory',
        nama_kategori: cleaned,
      });
      syncCategoryItemsFromGas(res.agendaCategories, res.customAgendaCategories, res.agendaCategoryItems);
      return {
        categories: getAgendaCategories(),
        categoryItems: res.agendaCategoryItems || getAllAgendaCategoryItems(),
        message:
          res.message ||
          (isSuperAdmin
            ? `Kategori agenda "${cleaned}" berhasil disimpan ke database Google Sheets.`
            : `Usulan kategori "${cleaned}" disimpan dan menunggu persetujuan Super Admin.`),
      };
    } catch (err) {
      const fallbackMsg = err instanceof Error ? err.message : 'Gagal sinkron ke GS.';
      return {
        categories: getAgendaCategories(),
        categoryItems: getAllAgendaCategoryItems(),
        message: `Kategori "${cleaned}" tersimpan lokal, namun database mengembalikan catatan: ${fallbackMsg}`,
      };
    }
  }

  return {
    categories: getAgendaCategories(),
    categoryItems: getAllAgendaCategoryItems(),
    message: isSuperAdmin
      ? `Kategori agenda "${cleaned}" berhasil ditambahkan & langsung disetujui.`
      : `Usulan kategori "${cleaned}" ditambahkan (Menunggu Persetujuan Super Admin).`,
  };
}

export async function adminApproveAgendaCategory(
  session: AuthSession,
  categoryName: string,
  statusPersetujuan: StatusPersetujuan
): Promise<{ categories: string[]; categoryItems: AgendaCategoryRecord[]; message: string }> {
  if (session.user.role !== 'Super Admin') {
    throw new Error('Hanya Super Admin yang berwenang menyetujui atau menolak kategori agenda.');
  }
  const cleaned = String(categoryName || '').trim();
  if (!cleaned) {
    throw new Error('Nama kategori tidak valid.');
  }

  const gasUrl = getGasUrl();
  if (gasUrl) {
    const res = await callGasPostWithSession<{
      agendaCategories?: string[];
      customAgendaCategories?: string[];
      agendaCategoryItems?: AgendaCategoryRecord[];
      message?: string;
    }>(gasUrl, session, {
      action: 'adminApproveAgendaCategory',
      nama_kategori: cleaned,
      status_persetujuan: statusPersetujuan,
    });
    syncCategoryItemsFromGas(res.agendaCategories, res.customAgendaCategories, res.agendaCategoryItems);
    return {
      categories: getAgendaCategories(),
      categoryItems: res.agendaCategoryItems || getAllAgendaCategoryItems(),
      message:
        res.message ||
        (statusPersetujuan === 'Disetujui'
          ? `Kategori "${cleaned}" telah DISETUJUI dan aktif untuk publik.`
          : `Status kategori "${cleaned}" diubah menjadi "${statusPersetujuan}".`),
    };
  }

  const currentMeta = getAllAgendaCategoryItems().filter((c) => c.jenis === 'Kustom');
  const idx = currentMeta.findIndex((c) => c.nama_kategori.toLowerCase() === cleaned.toLowerCase());
  if (idx !== -1) {
    currentMeta[idx] = { ...currentMeta[idx], status_persetujuan: statusPersetujuan };
  } else if (!isDefaultCategoryName(cleaned)) {
    currentMeta.push({
      nama_kategori: cleaned,
      jenis: 'Kustom',
      dibuat_oleh: session.user.nama_lengkap,
      created_at: new Date().toISOString(),
      status_persetujuan: statusPersetujuan,
    });
  }
  saveStoredCategoryMeta(currentMeta);

  return {
    categories: getAgendaCategories(),
    categoryItems: getAllAgendaCategoryItems(),
    message:
      statusPersetujuan === 'Disetujui'
        ? `Kategori "${cleaned}" telah DISETUJUI dan aktif untuk publik.`
        : `Status kategori "${cleaned}" diubah menjadi "${statusPersetujuan}".`,
  };
}

export async function adminDeleteAgendaCategory(
  session: AuthSession,
  categoryName: string
): Promise<{ categories: string[]; categoryItems: AgendaCategoryRecord[]; message: string }> {
  const isSuperAdmin = session.user.role === 'Super Admin';
  const cleaned = String(categoryName || '').trim();
  if (!cleaned) {
    throw new Error('Nama kategori tidak valid.');
  }
  if (isDefaultCategoryName(cleaned)) {
    throw new Error('Kategori bawaan sistem tidak dapat dihapus.');
  }

  const existingMeta = getAllAgendaCategoryItems().find(
    (c) => c.nama_kategori.toLowerCase() === cleaned.toLowerCase()
  );
  if (
    !isSuperAdmin &&
    existingMeta &&
    (existingMeta.status_persetujuan === 'Disetujui' ||
      String(existingMeta.dibuat_oleh || '') !== String(session.user.nama_lengkap || ''))
  ) {
    throw new Error('Koordinator hanya dapat membatalkan kategori usulan sendiri yang belum disetujui.');
  }

  removeCustomAgendaCategory(cleaned);

  const gasUrl = getGasUrl();
  if (gasUrl && cleaned) {
    try {
      const res = await callGasPostWithSession<{
        agendaCategories?: string[];
        customAgendaCategories?: string[];
        agendaCategoryItems?: AgendaCategoryRecord[];
        message?: string;
      }>(gasUrl, session, {
        action: 'adminDeleteAgendaCategory',
        nama_kategori: cleaned,
      });
      syncCategoryItemsFromGas(res.agendaCategories, res.customAgendaCategories, res.agendaCategoryItems);
      return {
        categories: getAgendaCategories(),
        categoryItems: res.agendaCategoryItems || getAllAgendaCategoryItems(),
        message:
          res.message || `Kategori kustom "${cleaned}" berhasil dihapus dari database Google Sheets.`,
      };
    } catch (err) {
      const fallbackMsg = err instanceof Error ? err.message : 'Gagal sinkron ke GS.';
      return {
        categories: getAgendaCategories(),
        categoryItems: getAllAgendaCategoryItems(),
        message: `Kategori kustom "${cleaned}" dihapus secara lokal, catatan database: ${fallbackMsg}`,
      };
    }
  }

  return {
    categories: getAgendaCategories(),
    categoryItems: getAllAgendaCategoryItems(),
    message: `Kategori kustom "${cleaned}" dihapus dari daftar pilihan.`,
  };
}

export async function adminSetAutoSync(
  session: AuthSession,
  enabled: boolean
): Promise<{ enabled: boolean; message: string }> {
  if (session.user.role !== 'Super Admin') {
    throw new Error('Hanya Super Admin yang berwenang mengubah pengaturan Auto-Kirim 10 Menit.');
  }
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
  patch: Record<string, string | boolean>,
  options?: { throwOnError?: boolean }
): Promise<{ savedToDb: boolean }> {
  const gasUrl = getGasUrl();
  const session = getStoredSession();
  if (!gasUrl || !session || session.token.startsWith('local-demo-')) {
    return { savedToDb: false };
  }
  if (session.user.role !== 'Super Admin') {
    return { savedToDb: false };
  }
  try {
    await callGasPostWithSession(gasUrl, session, {
      action: 'adminSetSettings',
      settings: patch,
    });
    return { savedToDb: true };
  } catch (err) {
    if (options?.throwOnError) {
      throw err;
    }
    return { savedToDb: false };
  }
}

export async function syncPushToGas(
  session: AuthSession,
  recordsOverride?: AlumniRecord[],
  infoOverride?: InfoReuni[],
  categoriesOverride?: string[],
  usersOverride?: AdminUser[],
  categoryItemsOverride?: AgendaCategoryRecord[]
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
  if (session.user.role !== 'Super Admin') {
    throw new Error('Hanya Super Admin yang berwenang melakukan Kirim Data Ke Database.');
  }
  const gasUrl = getGasUrl();
  if (!gasUrl) {
    throw new Error(
      'Link Google Apps Script (GS) belum diatur. Masukkan Link GS terlebih dahulu di tab Database.'
    );
  }
  const rawAlumni =
    recordsOverride !== undefined
      ? recordsOverride.map(normalizeRecord)
      : loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI).map(normalizeRecord);

  const sourceRecords = rawAlumni;

  const rawInfo =
    infoOverride !== undefined
      ? infoOverride.map(normalizeInfoReuni)
      : loadLocal<InfoReuni[]>(STORAGE_KEYS.INFO, INITIAL_INFO_REUNI).map(normalizeInfoReuni);

  const sourceInfo = rawInfo;

  const categoriesToPush =
    categoriesOverride !== undefined ? categoriesOverride : getAgendaCategories(rawInfo);

  const categoryItemsToPush =
    categoryItemsOverride !== undefined
      ? categoryItemsOverride
      : getAllAgendaCategoryItems(rawInfo);

  const defaultCatSet = new Set(DEFAULT_AGENDA_CATEGORIES.map((c) => c.toLowerCase()));
  const customCategoriesToPush = Array.from(
    new Set(
      [...getCustomAgendaCategories(), ...categoriesToPush]
        .map((c) => String(c || '').trim())
        .filter((c) => c && !defaultCatSet.has(c.toLowerCase()))
    )
  );

  const branding = getStoredBranding();
  const minTabsObj = getMinimizedSheetTabsLocal();
  const minTabsList = Object.entries(minTabsObj)
    .filter(([, v]) => Boolean(v))
    .map(([k]) => k);
  const localSort = getAlumniSortLocal();
  const localUserSort = getUsersSortLocal();
  const settingsToPush = {
    emailNotifEnabled: getEmailNotifEnabled(),
    autoSyncEnabled: getAutoSyncEnabled(),
    themeMode: getThemeModeLocal(),
    defaultDirektoriView: getDirektoriGroupByUnit() ? 'grouped' : 'list',
    sheetsBlueprintMinimized: getSheetsBlueprintMinimizedLocal(),
    codeGsMinimized: getCodeGsMinimizedLocal(),
    alumniToolsMinimized: getAlumniToolsMinimizedLocal(),
    minimizedSheetTabs: minTabsList.join(','),
    alumniSortKey: localSort.key,
    alumniSortDir: localSort.dir,
    alumniViewMode: getAlumniViewModeLocal(),
    alumniLayoutMode: getAlumniLayoutModeLocal(),
    usersSortKey: localUserSort.key,
    usersSortDir: localUserSort.dir,
    usersViewMode: getUsersViewModeLocal(),
    usersLayoutMode: getUsersLayoutModeLocal(),
    blueprintLayoutMode: getBlueprintLayoutModeLocal(),
    customSchoolUnits: JSON.stringify(getCustomSchoolUnits()),
    chartsMinimized: JSON.stringify(getChartsMinimizedLocal()),
    spreadsheetUrl: getSpreadsheetUrl(),
    gasUrl,
    appName: branding.appName,
    appTagline: branding.appTagline,
    appCreator: DEFAULT_APP_CREATOR,
    logoUrl: branding.logoUrl,
    bannerUrl: branding.bannerUrl,
    pdfExportColumns: getPdfExportColumns().join(','),
  };

  const usersToPush = (usersOverride !== undefined ? usersOverride : loadStoredUsersRaw()).filter(
    (u) => u.email
  );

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
    agendaCategoryItems?: AgendaCategoryRecord[];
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
      agendaCategoryItems: categoryItemsToPush,
      syncCategoriesExact: true,
      settings: settingsToPush,
      users: usersToPush,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('Action POST tidak dikenali')) {
      throw new Error(
        'Script Code.gs di Google Apps Script Anda masih versi lama dan belum mendukung Kirim Data v2.34.0. Salin Code.gs v2.34.0 dari tab Database, jalankan setupInitialDatabase(), lalu Deploy > Manage deployments > New version.'
      );
    }
    throw err;
  }

  saveLocal(STORAGE_KEYS.ALUMNI, sourceRecords);
  saveLocal(STORAGE_KEYS.INFO, sourceInfo);
  if (usersToPush.length > 0) {
    saveLocal(STORAGE_KEYS.USERS, usersToPush);
  }
  syncCategoryItemsFromGas(res.agendaCategories, res.customAgendaCategories, res.agendaCategoryItems);

  const syncedAt = res.lastSyncAt || new Date().toISOString();
  const syncedBy =
    res.lastSyncBy ||
    `${session.user.nama_lengkap} (${formatUserRoleLabel(session.user.role, session.user.unit_sekolah)})`;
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
  accountDirectory: AccountDirectoryEntry[];
  agendaCategories?: string[];
  agendaCategoryItems: AgendaCategoryRecord[];
  emailNotifEnabled?: boolean;
  autoSyncEnabled?: boolean;
  themeMode?: 'light' | 'dark';
  defaultDirektoriView?: 'grouped' | 'list';
  sheetsBlueprintMinimized?: boolean;
  codeGsMinimized?: boolean;
  alumniToolsMinimized?: boolean;
  minimizedSheetTabs?: Record<string, boolean>;
  alumniSortKey?: StoredAlumniSortKey;
  alumniSortDir?: 'asc' | 'desc';
  alumniViewMode?: StoredAlumniViewMode;
  alumniLayoutMode?: StoredTableLayoutMode;
  usersSortKey?: StoredUserSortKey;
  usersSortDir?: 'asc' | 'desc';
  usersViewMode?: StoredAlumniViewMode;
  usersLayoutMode?: StoredTableLayoutMode;
  blueprintLayoutMode?: StoredTableLayoutMode;
  customSchoolUnits?: string[];
  chartsMinimized?: ChartsMinimizedMap;
  spreadsheetUrl?: string;
  spreadsheetName?: string;
  gasUrl?: string;
  lastSyncBy?: string;
  appName?: string;
  appTagline?: string;
  appCreator?: string;
  logoUrl?: string;
  bannerUrl?: string;
  pdfExportColumns?: string[];
  syncedAt: string;
  message: string;
}> {
  if (session.user.role !== 'Super Admin') {
    throw new Error('Hanya Super Admin yang berwenang melakukan Tarik Data Dari Database.');
  }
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
    accountDirectory?: AccountDirectoryEntry[];
    agendaCategories?: string[];
    customAgendaCategories?: string[];
    agendaCategoryItems?: AgendaCategoryRecord[];
    emailNotifEnabled?: boolean;
    autoSyncEnabled?: boolean;
    themeMode?: string;
    defaultDirektoriView?: string;
    sheetsBlueprintMinimized?: boolean | string;
    codeGsMinimized?: boolean | string;
    alumniToolsMinimized?: boolean | string;
    minimizedSheetTabs?: string | string[];
    alumniSortKey?: string;
    alumniSortDir?: string;
    alumniViewMode?: string;
    alumniLayoutMode?: string;
    usersSortKey?: string;
    usersSortDir?: string;
    usersViewMode?: string;
    usersLayoutMode?: string;
    blueprintLayoutMode?: string;
    customSchoolUnits?: unknown;
    chartsMinimized?: unknown;
    lastSyncAt?: string;
    lastSyncBy?: string;
    spreadsheetUrl?: string;
    spreadsheetName?: string;
    gasUrl?: string;
    appName?: string;
    appTagline?: string;
    appCreator?: string;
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
  const infoReuni = (res.infoReuni || []).map(normalizeInfoReuni);
  const mergedUsers = mergeUsersWithLocalPasswords(res.users || []);

  saveLocal(STORAGE_KEYS.ALUMNI, normalizedAlumni);
  saveLocal(STORAGE_KEYS.INFO, infoReuni);
  if (mergedUsers.length > 0) {
    saveLocal(STORAGE_KEYS.USERS, mergedUsers);
  }
  applyPulledSettingsFromGas(res);

  const syncedAt = res.lastSyncAt || new Date().toISOString();
  setLastSyncAt(syncedAt);
  if (res.lastSyncBy) {
    setLastSyncBy(res.lastSyncBy);
  }
  const syncedCategoryItems =
    Array.isArray(res.agendaCategoryItems) && res.agendaCategoryItems.length > 0
      ? res.agendaCategoryItems
      : getAllAgendaCategoryItems(infoReuni);
  const syncedCategories = getAgendaCategories(infoReuni);
  const syncedPdfCols = res.pdfExportColumns
    ? parsePdfColumnsList(res.pdfExportColumns)
    : getPdfExportColumns();
  const accountDirectory =
    Array.isArray(res.accountDirectory) && res.accountDirectory.length > 0
      ? res.accountDirectory
      : buildLocalAccountDirectory(mergedUsers);
  const syncedSort = getAlumniSortLocal();
  const syncedUserSort = getUsersSortLocal();

  return {
    alumni: normalizedAlumni,
    infoReuni,
    users: mergedUsers,
    accountDirectory,
    agendaCategories: syncedCategories,
    agendaCategoryItems: syncedCategoryItems,
    emailNotifEnabled: res.emailNotifEnabled,
    autoSyncEnabled: res.autoSyncEnabled,
    themeMode: res.themeMode === 'dark' ? 'dark' : res.themeMode === 'light' ? 'light' : undefined,
    defaultDirektoriView:
      res.defaultDirektoriView === 'list'
        ? 'list'
        : res.defaultDirektoriView === 'grouped'
          ? 'grouped'
          : undefined,
    sheetsBlueprintMinimized: getSheetsBlueprintMinimizedLocal(),
    codeGsMinimized: getCodeGsMinimizedLocal(),
    alumniToolsMinimized: getAlumniToolsMinimizedLocal(),
    minimizedSheetTabs: getMinimizedSheetTabsLocal(),
    alumniSortKey: syncedSort.key,
    alumniSortDir: syncedSort.dir,
    alumniViewMode: getAlumniViewModeLocal(),
    alumniLayoutMode: getAlumniLayoutModeLocal(),
    usersSortKey: syncedUserSort.key,
    usersSortDir: syncedUserSort.dir,
    usersViewMode: getUsersViewModeLocal(),
    usersLayoutMode: getUsersLayoutModeLocal(),
    blueprintLayoutMode: getBlueprintLayoutModeLocal(),
    customSchoolUnits: getCustomSchoolUnits(),
    chartsMinimized: getChartsMinimizedLocal(),
    spreadsheetUrl: res.spreadsheetUrl,
    spreadsheetName: res.spreadsheetName,
    gasUrl: res.gasUrl,
    lastSyncBy: res.lastSyncBy,
    appName: res.appName,
    appTagline: res.appTagline,
    appCreator: DEFAULT_APP_CREATOR,
    logoUrl: res.logoUrl,
    bannerUrl: res.bannerUrl,
    pdfExportColumns: syncedPdfCols,
    syncedAt,
    message: `Tarik semua data dari Database berhasil! Memuat ${normalizedAlumni.length} alumni, ${infoReuni.length} agenda, ${syncedCategories.length} kategori${mergedUsers.length > 0 ? `, ${mergedUsers.length} akun pengurus` : ''} & seluruh pengaturan branding/tampilan aplikasi.`,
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
  agendaCategoryItems?: AgendaCategoryRecord[];
  settings?: {
    email_notif_enabled?: boolean;
    auto_sync_10m?: boolean;
    theme_mode?: 'light' | 'dark';
    default_direktori_view?: 'grouped' | 'list';
    pdf_export_columns?: string[];
    sheets_blueprint_minimized?: boolean;
    code_gs_minimized?: boolean;
    alumni_tools_minimized?: boolean;
    minimized_sheet_tabs?: string[];
    alumni_sort_key?: StoredAlumniSortKey;
    alumni_sort_dir?: 'asc' | 'desc';
    alumni_view_mode?: StoredAlumniViewMode;
    alumni_layout_mode?: StoredTableLayoutMode;
    users_sort_key?: StoredUserSortKey;
    users_sort_dir?: 'asc' | 'desc';
    users_view_mode?: StoredAlumniViewMode;
    users_layout_mode?: StoredTableLayoutMode;
    blueprint_layout_mode?: StoredTableLayoutMode;
    custom_school_units?: string[];
    charts_minimized?: ChartsMinimizedMap;
    app_name?: string;
    app_tagline?: string;
    app_creator?: string;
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
  let categoryItemsRaw: unknown[] = [];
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
      if (Array.isArray(dataObj.agenda_category_items)) categoryItemsRaw = dataObj.agenda_category_items;
      else if (Array.isArray(dataObj.agendaCategoryItems)) categoryItemsRaw = dataObj.agendaCategoryItems;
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
      if (Array.isArray(obj.agenda_category_items)) categoryItemsRaw = obj.agenda_category_items;
      else if (Array.isArray(obj.agendaCategoryItems)) categoryItemsRaw = obj.agendaCategoryItems;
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

  const validInfo = infoRaw
    .filter((item): item is InfoReuni => {
      if (!item || typeof item !== 'object') return false;
      const inf = item as Partial<InfoReuni>;
      return Boolean(inf.judul);
    })
    .map(normalizeInfoReuni);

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
      role: normalizeUserRole(u.role),
      unit_sekolah: u.unit_sekolah || 'ALL',
      angkatan_pic: 'ALL',
      status_akun: (u.status_akun || 'Aktif') as AdminUser['status_akun'],
      last_login: u.last_login || '',
    }));

  const validCategories = Array.from(
    new Set(categoriesRaw.map((c) => String(c || '').trim()).filter(Boolean))
  );

  const validCategoryItems: AgendaCategoryRecord[] = categoryItemsRaw
    .filter((item): item is AgendaCategoryRecord => {
      if (!item || typeof item !== 'object') return false;
      return Boolean((item as Partial<AgendaCategoryRecord>).nama_kategori);
    })
    .map((item) => ({
      ...item,
      nama_kategori: String(item.nama_kategori).trim(),
      jenis: isDefaultCategoryName(item.nama_kategori) ? 'Standar' : 'Kustom',
      status_persetujuan: isDefaultCategoryName(item.nama_kategori)
        ? 'Disetujui'
        : normalizeApprovalStatus(item.status_persetujuan),
    }));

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
        ...(settingsRaw.sheets_blueprint_minimized !== undefined
          ? {
              sheets_blueprint_minimized:
                settingsRaw.sheets_blueprint_minimized === true ||
                String(settingsRaw.sheets_blueprint_minimized).toLowerCase() === 'true',
            }
          : {}),
        ...(settingsRaw.code_gs_minimized !== undefined
          ? {
              code_gs_minimized:
                settingsRaw.code_gs_minimized === true ||
                String(settingsRaw.code_gs_minimized).toLowerCase() === 'true',
            }
          : {}),
        ...(settingsRaw.alumni_tools_minimized !== undefined
          ? {
              alumni_tools_minimized:
                settingsRaw.alumni_tools_minimized === true ||
                String(settingsRaw.alumni_tools_minimized).toLowerCase() === 'true',
            }
          : {}),
        ...(settingsRaw.minimized_sheet_tabs !== undefined
          ? { minimized_sheet_tabs: parseMinimizedSheetTabs(settingsRaw.minimized_sheet_tabs) }
          : {}),
        ...(settingsRaw.alumni_sort_key
          ? { alumni_sort_key: normalizeAlumniSortKey(settingsRaw.alumni_sort_key) }
          : {}),
        ...(settingsRaw.alumni_sort_dir === 'desc' || settingsRaw.alumni_sort_dir === 'asc'
          ? { alumni_sort_dir: settingsRaw.alumni_sort_dir as 'asc' | 'desc' }
          : {}),
        ...(settingsRaw.alumni_view_mode === 'grouped' || settingsRaw.alumni_view_mode === 'table'
          ? { alumni_view_mode: normalizeAlumniViewMode(settingsRaw.alumni_view_mode) }
          : {}),
        ...(settingsRaw.alumni_layout_mode === 'table' || settingsRaw.alumni_layout_mode === 'card'
          ? { alumni_layout_mode: normalizeTableLayoutMode(settingsRaw.alumni_layout_mode) }
          : {}),
        ...(settingsRaw.users_sort_key
          ? { users_sort_key: normalizeUserSortKey(settingsRaw.users_sort_key) }
          : {}),
        ...(settingsRaw.users_sort_dir === 'desc' || settingsRaw.users_sort_dir === 'asc'
          ? { users_sort_dir: settingsRaw.users_sort_dir as 'asc' | 'desc' }
          : {}),
        ...(settingsRaw.users_view_mode === 'grouped' || settingsRaw.users_view_mode === 'table'
          ? { users_view_mode: normalizeAlumniViewMode(settingsRaw.users_view_mode) }
          : {}),
        ...(settingsRaw.users_layout_mode === 'table' || settingsRaw.users_layout_mode === 'card'
          ? { users_layout_mode: normalizeTableLayoutMode(settingsRaw.users_layout_mode) }
          : {}),
        ...(settingsRaw.blueprint_layout_mode === 'table' || settingsRaw.blueprint_layout_mode === 'card'
          ? { blueprint_layout_mode: normalizeTableLayoutMode(settingsRaw.blueprint_layout_mode) }
          : {}),
        ...(settingsRaw.custom_school_units !== undefined
          ? { custom_school_units: parseCustomSchoolUnits(settingsRaw.custom_school_units) }
          : {}),
        ...(settingsRaw.charts_minimized !== undefined
          ? { charts_minimized: parseChartsMinimizedMap(settingsRaw.charts_minimized) }
          : {}),
        ...(settingsRaw.app_name ? { app_name: String(settingsRaw.app_name) } : {}),
        ...(settingsRaw.app_tagline ? { app_tagline: String(settingsRaw.app_tagline) } : {}),
        app_creator: DEFAULT_APP_CREATOR,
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
    validCategoryItems.length === 0 &&
    !parsedSettings
  ) {
    throw new Error(
      'File JSON tidak berisi data alumni atau agenda reuni ALSTAR yang dapat dipulihkan.'
    );
  }

  return {
    alumni: validAlumni,
    infoReuni: validInfo,
    users: validUsers.length > 0 ? validUsers : undefined,
    agendaCategories: validCategories.length > 0 ? validCategories : undefined,
    agendaCategoryItems: validCategoryItems.length > 0 ? validCategoryItems : undefined,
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
  if (session.user.role !== 'Super Admin') {
    throw new Error('Hanya Super Admin yang berwenang melakukan Restore JSON Database.');
  }
  const incomingAlumni = backup.alumni;
  const incomingInfo = backup.infoReuni;
  const incomingUsers = backup.users || [];
  const incomingCategories = backup.agendaCategories || [];
  const incomingCategoryItems = backup.agendaCategoryItems || [];

  if (
    incomingAlumni.length === 0 &&
    incomingInfo.length === 0 &&
    incomingUsers.length === 0 &&
    incomingCategories.length === 0 &&
    incomingCategoryItems.length === 0 &&
    !backup.settings
  ) {
    throw new Error('Tidak ada data valid di dalam file backup untuk dipulihkan.');
  }

  const currentAlumni = loadLocal<AlumniRecord[]>(STORAGE_KEYS.ALUMNI, INITIAL_ALUMNI).map(
    normalizeRecord
  );
  const currentInfo = loadLocal<InfoReuni[]>(STORAGE_KEYS.INFO, INITIAL_INFO_REUNI).map(
    normalizeInfoReuni
  );

  let nextAlumni: AlumniRecord[];
  if (options.mode === 'replace') {
    nextAlumni = incomingAlumni;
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
    if (options.mode === 'replace') {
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
  if (incomingUsers.length > 0) {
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

  if (incomingCategoryItems.length > 0) {
    if (options.mode === 'replace') {
      saveStoredCategoryMeta(incomingCategoryItems);
    } else {
      const mergedCatMap = new Map<string, AgendaCategoryRecord>();
      getStoredCategoryMeta().forEach((c) => mergedCatMap.set(c.nama_kategori.toLowerCase(), c));
      incomingCategoryItems.forEach((c) => mergedCatMap.set(c.nama_kategori.toLowerCase(), c));
      saveStoredCategoryMeta(Array.from(mergedCatMap.values()));
    }
  } else if (incomingCategories.length > 0) {
    if (options.mode === 'replace') {
      saveCustomAgendaCategoriesLocal(incomingCategories);
    } else {
      saveCustomAgendaCategoriesLocal([...getCustomAgendaCategories(), ...incomingCategories]);
    }
  }

  if (backup.settings) {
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
    if (typeof backup.settings.sheets_blueprint_minimized === 'boolean') {
      setSheetsBlueprintMinimizedLocal(backup.settings.sheets_blueprint_minimized);
    }
    if (typeof backup.settings.code_gs_minimized === 'boolean') {
      setCodeGsMinimizedLocal(backup.settings.code_gs_minimized);
    }
    if (typeof backup.settings.alumni_tools_minimized === 'boolean') {
      setAlumniToolsMinimizedLocal(backup.settings.alumni_tools_minimized);
    }
    if (backup.settings.minimized_sheet_tabs !== undefined) {
      setMinimizedSheetTabsLocal(backup.settings.minimized_sheet_tabs);
    }
    if (backup.settings.alumni_sort_key || backup.settings.alumni_sort_dir) {
      const curSort = getAlumniSortLocal();
      setAlumniSortLocal(
        backup.settings.alumni_sort_key || curSort.key,
        backup.settings.alumni_sort_dir || curSort.dir
      );
    }
    if (backup.settings.alumni_view_mode) {
      setAlumniViewModeLocal(backup.settings.alumni_view_mode);
    }
    if (backup.settings.alumni_layout_mode) {
      setAlumniLayoutModeLocal(backup.settings.alumni_layout_mode);
    }
    if (backup.settings.users_sort_key || backup.settings.users_sort_dir) {
      const curUserSort = getUsersSortLocal();
      setUsersSortLocal(
        backup.settings.users_sort_key || curUserSort.key,
        backup.settings.users_sort_dir || curUserSort.dir
      );
    }
    if (backup.settings.users_view_mode) {
      setUsersViewModeLocal(backup.settings.users_view_mode);
    }
    if (backup.settings.users_layout_mode) {
      setUsersLayoutModeLocal(backup.settings.users_layout_mode);
    }
    if (backup.settings.blueprint_layout_mode) {
      setBlueprintLayoutModeLocal(backup.settings.blueprint_layout_mode);
    }
    if (backup.settings.custom_school_units !== undefined) {
      setCustomSchoolUnitsLocal(backup.settings.custom_school_units, true);
    }
    if (backup.settings.charts_minimized !== undefined) {
      setChartsMinimizedLocal(backup.settings.charts_minimized);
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
        nextAlumni,
        nextInfo,
        incomingCategories.length > 0 ? incomingCategories : getAgendaCategories(nextInfo),
        nextUsersForSync,
        getAllAgendaCategoryItems(nextInfo)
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
  const userUnit = String(session.user.unit_sekolah || '').trim();
  const hasUnitScope = !isGlobalUnitScope(userUnit);
  const forcedAngkatan =
    isSuperAdmin || hasUnitScope ? undefined : Number(session.user.angkatan_pic) || 1;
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

export async function adminGenerateAccountsFromAlumni(
  session: AuthSession,
  targetAlumni: AlumniRecord[]
): Promise<{
  createdCount: number;
  skippedExistingCount: number;
  skippedNoEmailCount: number;
  skippedScopeCount: number;
  createdUsers: AdminUser[];
  accountDirectory: AccountDirectoryEntry[];
  syncedToDatabase: boolean;
  syncedAt?: string;
  lastSyncBy?: string;
  message: string;
}> {
  if (session.user.role !== 'Super Admin') {
    throw new Error('Hanya Super Admin yang berwenang memilih Koordinator Alumni dan membuat akun alumni.');
  }
  const isSuperAdmin = true;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const gasUrl = getGasUrl();

  const buildSummaryMessage = (
    created: number,
    skippedExisting: number,
    skippedNoEmail: number,
    skippedScope: number,
    synced: boolean
  ) => {
    const parts: string[] = [];
    if (created > 0) {
      parts.push(`${created} akun Koordinator Alumni baru dibuat (sandi awal: tarki123)`);
    } else {
      parts.push('0 akun baru dibuat');
    }
    if (skippedExisting > 0) {
      parts.push(`${skippedExisting} alumni dilewati karena sudah menjadi Koordinator / punya akun`);
    }
    if (skippedNoEmail > 0) {
      parts.push(`${skippedNoEmail} alumni dilewati (email kosong/tidak valid)`);
    }
    if (skippedScope > 0) {
      parts.push(`${skippedScope} di luar cakupan`);
    }
    return `Penetapan Koordinator Alumni selesai: ${parts.join(', ')}.${synced ? ' Tersinkronisasi ke Database Google Sheets!' : ''}`;
  };

  if (gasUrl) {
    try {
      const res = await callGasPostWithSession<{
        createdCount?: number;
        skippedExistingCount?: number;
        skippedNoEmailCount?: number;
        skippedScopeCount?: number;
        createdUsers?: AdminUser[];
        users?: AdminUser[];
        accountDirectory?: AccountDirectoryEntry[];
        lastSyncAt?: string;
        lastSyncBy?: string;
        message?: string;
      }>(gasUrl, session, {
        action: 'adminGenerateAlumniUsers',
        alumni: targetAlumni,
      });

      const createdUsers = (res.createdUsers || []).map((u) => {
        const unit = !isGlobalUnitScope(u.unit_sekolah)
          ? String(u.unit_sekolah).trim()
          : TARAKANITA_SCHOOL_UNITS[0] || 'SMA Tarakanita Citra Raya';
        return {
          ...u,
          role: normalizeUserRole(u.role),
          unit_sekolah: unit,
          angkatan_pic: String(u.angkatan_pic || 'ALL'),
        };
      });

      let updatedUsersCache = loadStoredUsersRaw();
      if (Array.isArray(res.users) && res.users.length > 0 && isSuperAdmin) {
        updatedUsersCache = mergeUsersWithLocalPasswords(res.users);
        saveLocal(STORAGE_KEYS.USERS, updatedUsersCache);
      } else if (createdUsers.length > 0) {
        const existingEmailSet = new Set(
          updatedUsersCache.map((u) => String(u.email || '').toLowerCase().trim())
        );
        const merged = [...updatedUsersCache];
        createdUsers.forEach((cu) => {
          const em = String(cu.email || '').toLowerCase().trim();
          if (em && !existingEmailSet.has(em)) {
            existingEmailSet.add(em);
            merged.push(cu);
          }
        });
        updatedUsersCache = merged;
        saveLocal(STORAGE_KEYS.USERS, merged);
      }

      if (res.lastSyncAt) setLastSyncAt(res.lastSyncAt);
      if (res.lastSyncBy) setLastSyncBy(res.lastSyncBy);

      const createdCount = res.createdCount ?? createdUsers.length;
      const skippedExistingCount = res.skippedExistingCount ?? 0;
      const skippedNoEmailCount = res.skippedNoEmailCount ?? 0;
      const skippedScopeCount = res.skippedScopeCount ?? 0;

      return {
        createdCount,
        skippedExistingCount,
        skippedNoEmailCount,
        skippedScopeCount,
        createdUsers,
        accountDirectory:
          res.accountDirectory && res.accountDirectory.length > 0
            ? res.accountDirectory.map((entry) => ({
                ...entry,
                role: normalizeUserRole(entry.role),
              }))
            : buildLocalAccountDirectory(updatedUsersCache),
        syncedToDatabase: true,
        syncedAt: res.lastSyncAt,
        lastSyncBy: res.lastSyncBy,
        message:
          res.message ||
          buildSummaryMessage(
            createdCount,
            skippedExistingCount,
            skippedNoEmailCount,
            skippedScopeCount,
            true
          ),
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('Action POST tidak dikenali')) {
        throw err;
      }
      // Fallback untuk Code.gs versi sebelumnya
      let baseUsers = loadUsersLocal();
      try {
        const dash = await fetchAdminDashboard(session);
        if (dash.users.length > 0) baseUsers = dash.users;
      } catch {
        // pakai baseUsers lokal
      }
      const existingEmailSet = new Set(
        baseUsers.map((u) => String(u.email || '').toLowerCase().trim()).filter(Boolean)
      );
      const workingUsers = [...baseUsers];
      const createdUsers: AdminUser[] = [];
      let skippedExistingCount = 0;
      let skippedNoEmailCount = 0;

      targetAlumni.forEach((a) => {
        const email = String(a.email || '').trim().toLowerCase();
        if (!email || !emailRegex.test(email)) {
          skippedNoEmailCount++;
          return;
        }
        if (existingEmailSet.has(email)) {
          skippedExistingCount++;
          return;
        }
        existingEmailSet.add(email);
        const resolvedUnit = !isGlobalUnitScope(a.unit_sekolah)
          ? String(a.unit_sekolah).trim()
          : TARAKANITA_SCHOOL_UNITS[0] || 'SMA Tarakanita Citra Raya';
        const newUser: AdminUser = {
          user_id: getNextUserId(workingUsers),
          nama_lengkap: a.nama_lengkap,
          email,
          password: 'tarki123',
          role: 'Koordinator Alumni',
          unit_sekolah: resolvedUnit,
          angkatan_pic: 'ALL',
          status_akun: 'Aktif',
          last_login: '',
        };
        workingUsers.push(newUser);
        createdUsers.push(newUser);
      });

      if (createdUsers.length > 0) {
        saveLocal(STORAGE_KEYS.USERS, workingUsers);
        const syncRes = await syncPushToGas(session, undefined, undefined, undefined, workingUsers);
        return {
          createdCount: createdUsers.length,
          skippedExistingCount,
          skippedNoEmailCount,
          skippedScopeCount: 0,
          createdUsers,
          accountDirectory: buildLocalAccountDirectory(workingUsers),
          syncedToDatabase: true,
          syncedAt: syncRes.syncedAt,
          lastSyncBy: syncRes.lastSyncBy,
          message: buildSummaryMessage(
            createdUsers.length,
            skippedExistingCount,
            skippedNoEmailCount,
            0,
            true
          ),
        };
      }

      return {
        createdCount: createdUsers.length,
        skippedExistingCount,
        skippedNoEmailCount,
        skippedScopeCount: 0,
        createdUsers,
        accountDirectory: buildLocalAccountDirectory(workingUsers),
        syncedToDatabase: false,
        message: buildSummaryMessage(
          createdUsers.length,
          skippedExistingCount,
          skippedNoEmailCount,
          0,
          false
        ),
      };
    }
  }

  // Mode Lokal (browser localStorage)
  const localUsers = loadUsersLocal();
  const existingEmailSet = new Set(
    localUsers.map((u) => String(u.email || '').toLowerCase().trim()).filter(Boolean)
  );
  const createdUsers: AdminUser[] = [];
  let skippedExistingCount = 0;
  let skippedNoEmailCount = 0;

  targetAlumni.forEach((a) => {
    const email = String(a.email || '').trim().toLowerCase();
    if (!email || !emailRegex.test(email)) {
      skippedNoEmailCount++;
      return;
    }
    if (existingEmailSet.has(email)) {
      skippedExistingCount++;
      return;
    }
    existingEmailSet.add(email);
    const resolvedUnit = !isGlobalUnitScope(a.unit_sekolah)
      ? String(a.unit_sekolah).trim()
      : TARAKANITA_SCHOOL_UNITS[0] || 'SMA Tarakanita Citra Raya';
    const newUser: AdminUser = {
      user_id: getNextUserId(localUsers),
      nama_lengkap: a.nama_lengkap,
      email,
      password: 'tarki123',
      role: 'Koordinator Alumni',
      unit_sekolah: resolvedUnit,
      angkatan_pic: 'ALL',
      status_akun: 'Aktif',
      last_login: '',
    };
    localUsers.push(newUser);
    createdUsers.push(newUser);
  });

  if (createdUsers.length > 0) {
    saveLocal(STORAGE_KEYS.USERS, localUsers);
  }

  return {
    createdCount: createdUsers.length,
    skippedExistingCount,
    skippedNoEmailCount,
    skippedScopeCount: 0,
    createdUsers,
    accountDirectory: buildLocalAccountDirectory(localUsers),
    syncedToDatabase: false,
    message: buildSummaryMessage(
      createdUsers.length,
      skippedExistingCount,
      skippedNoEmailCount,
      0,
      false
    ),
  };
}




