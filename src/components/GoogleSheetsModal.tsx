import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  Loader2,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { SHEETS_BLUEPRINT, buildCodeGsSource } from '../data/appsScriptBlueprint';
import {
  AuthSession,
  fetchPublicData,
  formatSpreadsheetOpenUrl,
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
  linkSpreadsheetToGas,
  resetDemoDatabase,
  saveDatabaseConfig,
  setGasUrl,
  setSpreadsheetUrl,
  syncPullFromGas,
  testGasConnection,
} from '../services/alumniService';
import { getStoredBranding } from '../context/BrandingContext';
import { DEFAULT_AGENDA_CATEGORIES } from '../types/alumni';

interface GoogleSheetsModalProps {
  isOpen: boolean;
  session?: AuthSession | null;
  onClose: () => void;
  onConnectionChanged: () => void;
  onSessionUpdated?: (session: AuthSession) => void;
  onRequireDatabaseAuth?: (opts: { message: string; needsAdminSetup?: boolean }) => void;
}

export function GoogleSheetsModal({
  isOpen,
  session,
  onClose,
  onConnectionChanged,
  onRequireDatabaseAuth,
}: GoogleSheetsModalProps) {
  const [urlInput, setUrlInput] = useState(() => getGasUrl());
  const [spreadsheetUrlInput, setSpreadsheetUrlInput] = useState(() => getSpreadsheetUrl());
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
    rowCount?: number;
    latencyMs?: number;
    resolvedUrl?: string;
    spreadsheetName?: string;
    spreadsheetUrl?: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setUrlInput(getGasUrl());
      setSpreadsheetUrlInput(getSpreadsheetUrl());
    }
  }, [isOpen]);

  useEffect(() => {
    if (!testResult) return;
    const timeout = window.setTimeout(() => setTestResult(null), 5000);
    return () => window.clearTimeout(timeout);
  }, [testResult]);

  const completeCodeGs = useMemo(
    () => buildCodeGsSource(spreadsheetUrlInput),
    [spreadsheetUrlInput]
  );

  if (!isOpen) return null;

  const currentGasUrl = getGasUrl();
  const isConnected = Boolean(currentGasUrl);
  const openDatabaseUrl = formatSpreadsheetOpenUrl(
    spreadsheetUrlInput || testResult?.spreadsheetUrl || getSpreadsheetUrl()
  );

  const handleTest = async () => {
    if (!urlInput.trim()) {
      setTestResult({
        ok: false,
        message: 'Masukkan Link Web App Google Apps Script atau shortlink s.id terlebih dahulu.',
      });
      return;
    }
    setTesting(true);
    setTestResult(null);
    const res = await testGasConnection(urlInput);
    if (res.spreadsheetUrl && !spreadsheetUrlInput.trim()) {
      setSpreadsheetUrlInput(res.spreadsheetUrl);
      setSpreadsheetUrl(res.spreadsheetUrl);
    }
    setTestResult(res);
    setTesting(false);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    saveDatabaseConfig(urlInput, spreadsheetUrlInput);

    if (urlInput.trim()) {
      const check = await testGasConnection(urlInput);
      if (check.spreadsheetUrl && !spreadsheetUrlInput.trim()) {
        setSpreadsheetUrlInput(check.spreadsheetUrl);
        setSpreadsheetUrl(check.spreadsheetUrl);
      }

      if (check.ok) {
        const isLocalSession = Boolean(session?.token.startsWith('local-demo-'));
        if (
          session &&
          !isLocalSession &&
          session.user.role === 'Super Admin' &&
          spreadsheetUrlInput.trim()
        ) {
          try {
            const linkRes = await linkSpreadsheetToGas(session, spreadsheetUrlInput);
            if (linkRes.spreadsheetUrl) {
              setSpreadsheetUrlInput(linkRes.spreadsheetUrl);
            }
          } catch {
            // Lanjutkan tarik data & keluar agar login ulang memakai endpoint baru
          }
        }

        // Otomatis tarik data terbaru dari database saat koneksi berhasil & disimpan
        try {
          if (session && !isLocalSession) {
            await syncPullFromGas(session).catch(() => fetchPublicData());
          } else {
            await fetchPublicData();
          }
        } catch {
          // Tetap lanjutkan agar proses pembaruan status & keluar sesi tidak terhambat
        }

        onConnectionChanged();
        setSaving(false);

        if (session && onRequireDatabaseAuth) {
          const needsAdminSetup = check.hasUsers === false;
          await onRequireDatabaseAuth({
            needsAdminSetup,
            message: needsAdminSetup
              ? 'Koneksi database Google Sheets berhasil & data terbaru telah ditarik! Tab Users masih kosong—silakan buat akun Super Admin pertama untuk masuk.'
              : 'Koneksi database Google Sheets berhasil & data terbaru otomatis ditarik! Anda telah keluar dari aplikasi—silakan masuk kembali menggunakan akun yang terdaftar di database.',
          });
          return;
        }

        setTestResult({
          ...check,
          message: `${check.message} Data terbaru otomatis ditarik dari database.`,
        });
        return;
      }

      onConnectionChanged();
      setSaving(false);
      setTestResult({
        ok: false,
        message: `Link GS disimpan, tetapi uji koneksi gagal: ${check.message}`,
      });
      return;
    }

    onConnectionChanged();
    setSaving(false);
    setTestResult({
      ok: true,
      message: spreadsheetUrlInput.trim()
        ? 'Link Google Spreadsheet disimpan dan disematkan otomatis ke konstanta SPREADSHEET_LINK pada Code.gs.'
        : 'Mode Simulasi Lokal diaktifkan.',
    });
  };

  const handleSwitchToLocal = () => {
    setUrlInput('');
    setGasUrl('');
    setTestResult({
      ok: true,
      message: 'Beralih ke Mode Simulasi Lokal (Database tersimpan di browser Anda).',
    });
    onConnectionChanged();
  };

  const handleCopy = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const downloadBlankSpreadsheet = () => {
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
            'Mode tampilan Data Alumni (grouped per Unit Sekolah / table)',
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
            'spreadsheet_url',
            spreadsheetUrlInput.trim() || getSpreadsheetUrl(),
            'Tautan Google Spreadsheet database aktif',
            nowIso,
          ],
          [
            'gas_web_app_url',
            urlInput.trim() || getGasUrl(),
            'Link Web App Google Apps Script (/exec atau shortlink)',
            nowIso,
          ],
          [
            'alumni_layout_mode',
            getAlumniLayoutModeLocal(),
            'Bentuk tampilan Data Alumni (table / card)',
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
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gas-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-3xl my-8 p-6 space-y-6 max-h-[92vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0A2463] text-[#3E92CC] flex items-center justify-center shrink-0">
              <Database className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2
                id="gas-modal-title"
                className="font-display text-lg sm:text-xl font-bold text-[#0A2463] dark:text-sky-100"
              >
                Database
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pengaturan koneksi Google Spreadsheet &amp; Google Apps Script (<code>Code.gs v2.34.0</code>) untuk sinkronisasi penuh 5 tab.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog koneksi"
            className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-[#0A2463] dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Status Indicator & Quick Actions */}
        <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs sm:text-sm">
          <div>
            <span className="text-slate-500 dark:text-slate-400">Status Saat Ini: </span>
            <strong
              className={
                isConnected
                  ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                  : 'text-[#0A2463] dark:text-sky-200 font-semibold'
              }
            >
              {isConnected ? 'Terhubung ke Database Live' : 'Mode Simulasi Lokal (Demo Aktif)'}
            </strong>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isConnected
                ? 'Seluruh data alumni, agenda reuni, dan pengguna tersinkronisasi melalui Google Apps Script Anda.'
                : 'Sebelum GS dipasang, aplikasi tetap berjalan normal di Mode Lokal agar Admin bisa menyiapkan & memasukkan Link GS.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {openDatabaseUrl && (
              <a
                href={openDatabaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Buka Database</span>
              </a>
            )}
            <button
              type="button"
              onClick={downloadBlankSpreadsheet}
              className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh Template (.xlsx)</span>
            </button>
          </div>
        </div>

        {/* Spreadsheet + GS Link Input Form */}
        <form onSubmit={handleSave} className="space-y-4">
          {/* Input Link Spreadsheet (otomatis masuk ke SPREADSHEET_LINK di Code.gs) */}
          <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/70 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="modal-spreadsheet-url"
                className="text-xs font-bold text-[#0A2463] dark:text-sky-100 flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>Link / ID Google Spreadsheet (Otomatis Disematkan ke Code.gs)</span>
              </label>
              {openDatabaseUrl && (
                <a
                  href={openDatabaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:underline inline-flex items-center gap-1"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Buka Google Sheets</span>
                </a>
              )}
            </div>
            <input
              id="modal-spreadsheet-url"
              type="text"
              value={spreadsheetUrlInput}
              onChange={(e) => setSpreadsheetUrlInput(e.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/1AbCdEfGh.../edit  atau  ID Spreadsheet"
              className="w-full min-h-[42px] px-3.5 text-xs sm:text-sm font-mono bg-white dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-emerald-500"
            />
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              Nilai di atas otomatis tertulis ke <code className="font-mono font-semibold">const SPREADSHEET_LINK = &apos;...&apos;</code> saat Anda menyalin <code className="font-mono">Code.gs</code>.
            </p>
          </div>

          {/* Input Link Web App GAS */}
          <div className="p-4 rounded-xl bg-sky-50/60 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/70 space-y-2.5">
            <label
              htmlFor="gas-url-input"
              className="text-xs font-bold text-[#0A2463] dark:text-sky-100 flex items-center gap-1.5"
            >
              <Link2 className="w-3.5 h-3.5 text-[#3E92CC]" />
              <span>Link Web App Google Apps Script (URL /exec atau Shortlink s.id / bit.ly)</span>
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                id="gas-url-input"
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://s.id/gs-tarki  atau  https://script.google.com/macros/s/.../exec"
                className="flex-1 min-h-[44px] px-3.5 text-xs sm:text-sm font-mono bg-white dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              />
              <button
                type="button"
                disabled={testing}
                onClick={handleTest}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#3E92CC] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                {testing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Menguji...</span>
                  </>
                ) : (
                  <>
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Uji Koneksi</span>
                  </>
                )}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <span>{saving ? 'Menyimpan...' : 'Simpan Koneksi'}</span>
              </button>
            </div>
          </div>

          {testResult && (
            <div
              className={`p-3.5 rounded-xl border text-xs font-medium flex items-start gap-2.5 ${
                testResult.ok
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-200'
                  : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/70 text-amber-900 dark:text-amber-200'
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 space-y-1">
                <p>{testResult.message}</p>
                {testResult.spreadsheetName && (
                  <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    Spreadsheet tertaut di GS: {testResult.spreadsheetName}
                  </p>
                )}
                {testResult.resolvedUrl && (
                  <p className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300 break-all">
                    Shortlink terurai ke: {testResult.resolvedUrl}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={handleSwitchToLocal}
              className="text-xs text-slate-500 dark:text-slate-400 hover:text-[#0A2463] dark:hover:text-sky-200 underline cursor-pointer"
            >
              Kembali ke Mode Simulasi Lokal
            </button>
            <button
              type="button"
              onClick={() => {
                resetDemoDatabase();
                onConnectionChanged();
                setTestResult({
                  ok: true,
                  message: 'Data simulasi lokal telah direset kembali ke data awal.',
                });
              }}
              className="text-xs text-slate-500 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-400 underline cursor-pointer"
            >
              Reset Data Demo Lokal
            </button>
          </div>
        </form>

        {/* 4-Step Quick Setup Guide + Copy Complete Code.gs */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-5 space-y-4">
          <h3 className="font-display text-sm font-bold text-[#0A2463] dark:text-sky-100">
            Panduan Pemasangan Link DB di Google Apps Script (Code.gs)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-600 dark:text-slate-300">
            <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
              <p className="font-semibold text-[#0A2463] dark:text-sky-200">
                1. Siapkan Spreadsheet &amp; Tempel Linknya
              </p>
              <p>
                Buat Spreadsheet di Google Drive (atau unggah template di atas), tempel link Spreadsheet tersebut ke kolom hijau di atas agar otomatis masuk ke <code className="font-mono">Code.gs</code>, lalu buka <strong>Extensions &gt; Apps Script</strong>.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-[#0A2463] dark:text-sky-200">
                  2. Salin &amp; Jalankan Code.gs
                </p>
                <button
                  type="button"
                  onClick={() => handleCopy('code_gs_modal', completeCodeGs)}
                  className="font-bold text-[#0A2463] bg-[#F4B400] hover:bg-[#DDA300] px-2.5 py-1 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === 'code_gs_modal' ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-700" />
                      <span>Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Salin Code.gs</span>
                    </>
                  )}
                </button>
              </div>
              <p>
                Tempel script lengkap ke editor Apps Script (link Spreadsheet sudah otomatis terisi di konstanta <code className="font-mono">SPREADSHEET_LINK</code>), lalu jalankan fungsi <code className="font-mono">setupInitialDatabase</code> sekali.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
              <p className="font-semibold text-[#0A2463] dark:text-sky-200">
                3. Deploy sebagai Web App
              </p>
              <p>
                Klik <strong>Deploy &gt; New Deployment</strong> &gt; pilih <strong>Web App</strong>. Setel <em>Execute as: Me</em> dan <em>Who has access: Anyone</em> (jika akun Workspace sekolah terkena HTTP 401, deploy lewat akun <code className="font-mono">@gmail.com</code> pribadi).
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
              <p className="font-semibold text-[#0A2463] dark:text-sky-200">
                4. Simpan Link GS &amp; Sinkronisasi
              </p>
              <p>
                Tempel URL Web App <code className="font-mono">/exec</code> (atau shortlink <code className="font-mono">s.id</code>), klik <strong>Uji Koneksi</strong> lalu <strong>Simpan Koneksi</strong>. Aplikasi otomatis <strong>menarik data terbaru</strong> lalu <strong>keluar dari akun</strong> agar Anda login ulang memakai akun database. Setelah masuk, tombol <strong>Tarik Data Dari Database</strong> di Dashboard hanya menarik data tanpa keluar akun.
              </p>
            </div>
          </div>
        </div>

        {/* 5 Tab Header Quick Copy */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-slate-500 dark:text-slate-400">Salin Header 5 Tab Google Sheets:</span>
          <div className="flex flex-wrap gap-2">
            {SHEETS_BLUEPRINT.map((s) => {
              const headersText = s.columns.map((c) => c.name).join('\t');
              return (
                <button
                  key={s.tabName}
                  type="button"
                  onClick={() => handleCopy(`tab_${s.tabName}`, headersText)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#3E92CC] text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer font-medium"
                >
                  {copiedKey === `tab_${s.tabName}` ? (
                    <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="w-3 h-3 text-slate-400" />
                  )}
                  <span>Tab {s.tabName}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
