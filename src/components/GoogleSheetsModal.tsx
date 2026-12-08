import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Download,
  ExternalLink,
  Link2,
  Loader2,
  X,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  CODE_GS_RELEASE_DATE,
  CODE_GS_VERSION,
  SHEETS_BLUEPRINT,
  buildCodeGsSource,
} from '../data/appsScriptBlueprint';
import {
  getGasUrl,
  resetDemoDatabase,
  setGasUrl,
  testGasConnection,
} from '../services/alumniService';

interface GoogleSheetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnectionChanged: () => void;
}

export function GoogleSheetsModal({
  isOpen,
  onClose,
  onConnectionChanged,
}: GoogleSheetsModalProps) {
  const [urlInput, setUrlInput] = useState(() => getGasUrl());
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
    rowCount?: number;
    latencyMs?: number;
    remoteVersion?: string;
    isLatestVersion?: boolean;
    resolvedUrl?: string;
    spreadsheetName?: string;
    spreadsheetUrl?: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string>('');

  const completeCodeGs = useMemo(() => buildCodeGsSource(), []);

  if (!isOpen) return null;

  const currentGasUrl = getGasUrl();
  const isConnected = Boolean(currentGasUrl);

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
    setTestResult(res);
    setTesting(false);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setGasUrl(urlInput);
    onConnectionChanged();

    setTestResult({
      ok: true,
      message: urlInput.trim()
        ? 'Link Google Apps Script berhasil disimpan! Seluruh data sekarang membaca & menulis langsung ke Spreadsheet yang tertaut di Code.gs.'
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

    SHEETS_BLUEPRINT.forEach((sheet) => {
      const headers = sheet.columns.map((c) => c.name);
      const rows: (string | number)[][] = [headers];

      if (sheet.tabName === 'Users') {
        rows.push([
          'USR-001',
          'Administrator',
          'admin@tarakanita.sch.id',
          '@Admin123456',
          '',
          'Super Admin',
          'ALL',
          'Aktif',
          '',
        ]);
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
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="gas-modal-title"
                  className="font-display text-lg sm:text-xl font-bold text-[#0A2463] dark:text-sky-100"
                >
                  Koneksi Google Apps Script (GS)
                </h2>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/60 text-[#0A2463] dark:text-sky-200 border border-sky-200 dark:border-sky-800">
                  Code.gs v{CODE_GS_VERSION}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Link Database Spreadsheet tertanam langsung di dalam <strong>Code.gs</strong> — aplikasi ini cukup menerima <strong>1 Link GS</strong> (mendukung URL penuh maupun <strong>s.id</strong>).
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

        {/* Status Indicator */}
        <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
          <div>
            <span className="text-slate-500 dark:text-slate-400">Status Saat Ini: </span>
            <strong
              className={
                isConnected
                  ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                  : 'text-[#0A2463] dark:text-sky-200 font-semibold'
              }
            >
              {isConnected ? 'Terhubung ke Google Sheets Live' : 'Mode Simulasi Lokal (Demo Aktif)'}
            </strong>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isConnected
                ? 'Seluruh data alumni, agenda reuni, dan pengguna tersinkronisasi melalui Google Apps Script Anda.'
                : 'Sebelum GS dipasang, aplikasi tetap berjalan normal di Mode Lokal agar Admin bisa menyiapkan & memasukkan Link GS.'}
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
              Template &amp; Code.gs otomatis menyertakan akun Admin awal:{' '}
              <code className="font-mono font-semibold text-[#0A2463] dark:text-[#F4B400]">
                admin@tarakanita.sch.id
              </code>{' '}
              · Sandi:{' '}
              <code className="font-mono font-semibold text-[#0A2463] dark:text-[#F4B400]">
                @Admin123456
              </code>
            </p>
          </div>

          <button
            type="button"
            onClick={downloadBlankSpreadsheet}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh Template Spreadsheet (.xlsx)</span>
          </button>
        </div>

        {/* Single GS Link Input Form */}
        <form onSubmit={handleSave} className="space-y-4">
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
                    <span>Uji &amp; Cek Versi</span>
                  </>
                )}
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Simpan Link GS</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              Link Database Spreadsheet sudah ditanamkan di dalam <strong>Code.gs</strong> (otomatis terhubung lewat <em>Extensions &gt; Apps Script</em> di Spreadsheet atau diisi pada konstanta <code className="font-mono text-[#0A2463] dark:text-sky-300">SPREADSHEET_LINK</code>).
            </p>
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
                {testResult.remoteVersion && (
                  <p
                    className={`text-[11px] font-semibold ${
                      testResult.isLatestVersion
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {testResult.isLatestVersion
                      ? `Status Versi GS: Sudah menggunakan versi terbaru (v${CODE_GS_VERSION}).`
                      : `Peringatan Versi: Server GS masih memakai ${testResult.remoteVersion}, sedangkan aplikasi menggunakan Code.gs v${CODE_GS_VERSION}. Salin ulang & deploy ulang Code.gs untuk fitur terbaru!`}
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-[#0A2463] dark:text-sky-100">
              Panduan Pemasangan Link DB di Google Apps Script (Code.gs v{CODE_GS_VERSION})
            </h3>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Pembaruan: {CODE_GS_RELEASE_DATE}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-600 dark:text-slate-300">
            <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
              <p className="font-semibold text-[#0A2463] dark:text-sky-200">
                1. Siapkan Spreadsheet &amp; Buka Apps Script
              </p>
              <p>
                Buat Spreadsheet baru di Google Drive (atau unggah template di atas), lalu dari dalam Spreadsheet buka menu <strong>Extensions &gt; Apps Script</strong> agar otomatis terhubung ke DB.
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
                      <span>Salin Code.gs v{CODE_GS_VERSION}</span>
                    </>
                  )}
                </button>
              </div>
              <p>
                Tempel script ini (jika terpisah, isi <code>SPREADSHEET_LINK</code> di baris atas script), lalu jalankan fungsi <code>setupInitialDatabase</code> sekali untuk mengunci link DB, 3 tab, dan akun <code>Administrator</code>.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
              <p className="font-semibold text-[#0A2463] dark:text-sky-200">
                3. Deploy sebagai Web App
              </p>
              <p>
                Klik <strong>Deploy &gt; New Deployment</strong> &gt; pilih <strong>Web App</strong>. Setel <em>Execute as: Me</em> dan <em>Who has access: Anyone</em>.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
              <p className="font-semibold text-[#0A2463] dark:text-sky-200">
                4. Tempel Hanya Link GS di Aplikasi Ini
              </p>
              <p>
                Tempel URL Web App <code>/exec</code> (atau shortlink <code>s.id</code> Anda) pada kolom di atas, klik <strong>Uji &amp; Cek Versi</strong> lalu <strong>Simpan Link GS</strong>.
              </p>
            </div>
          </div>
        </div>

        {/* 3 Tab Header Quick Copy */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-slate-500 dark:text-slate-400">Salin Header Kolom Google Sheets:</span>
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
