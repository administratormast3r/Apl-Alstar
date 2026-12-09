import {
  AlertCircle,
  CheckCircle2,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Link2,
  Loader2,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  AuthSession,
  formatSpreadsheetOpenUrl,
  getGasUrl,
  getSpreadsheetUrl,
  loginAdmin,
  setGasUrl,
  setSpreadsheetUrl,
  testGasConnection,
} from '../services/alumniService';
import { TarkiLogo } from './TarkiLogo';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (session: AuthSession) => void;
  onConnectionChanged?: () => void;
}

export function LoginModal({
  isOpen,
  onClose,
  onSuccess,
  onConnectionChanged,
}: LoginModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Pengaturan Google Apps Script tersembunyi (hanya dibuka lewat gestur admin: klik logo 3x atau Alt+G)
  const [showHiddenGasConfig, setShowHiddenGasConfig] = useState(false);
  const [gasUrlInput, setGasUrlInput] = useState(() => getGasUrl());
  const [spreadsheetUrlInput, setSpreadsheetUrlInput] = useState(() => getSpreadsheetUrl());
  const [testingGas, setTestingGas] = useState(false);
  const [gasStatus, setGasStatus] = useState<{
    ok: boolean;
    message: string;
    spreadsheetUrl?: string;
    spreadsheetName?: string;
  } | null>(null);

  const logoTapCountRef = useRef(0);
  const logoTapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setShowHiddenGasConfig(false);
      setGasStatus(null);
      setError('');
      logoTapCountRef.current = 0;
      return;
    }
    setGasUrlInput(getGasUrl());
    setSpreadsheetUrlInput(getSpreadsheetUrl());

    const handleKeyDown = (ev: KeyboardEvent) => {
      if (ev.altKey && ev.key.toLowerCase() === 'g') {
        ev.preventDefault();
        setShowHiddenGasConfig((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (logoTapTimerRef.current) {
        window.clearTimeout(logoTapTimerRef.current);
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSecretLogoClick = () => {
    logoTapCountRef.current += 1;
    if (logoTapTimerRef.current) {
      window.clearTimeout(logoTapTimerRef.current);
    }
    if (logoTapCountRef.current >= 3) {
      logoTapCountRef.current = 0;
      setShowHiddenGasConfig((prev) => !prev);
      return;
    }
    logoTapTimerRef.current = window.setTimeout(() => {
      logoTapCountRef.current = 0;
    }, 1800);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const session = await loginAdmin(email, password);
      onSuccess(session);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk.');
    } finally {
      setLoading(false);
    }
  };

  const handleTestGas = async () => {
    if (!gasUrlInput.trim()) {
      setGasStatus({
        ok: false,
        message: 'Masukkan Link Web App Google Apps Script (/exec atau shortlink) terlebih dahulu.',
      });
      return;
    }
    setTestingGas(true);
    setGasStatus(null);
    const res = await testGasConnection(gasUrlInput);
    if (res.spreadsheetUrl && !spreadsheetUrlInput.trim()) {
      setSpreadsheetUrlInput(res.spreadsheetUrl);
    }
    setGasStatus({
      ok: res.ok,
      message: res.message,
      spreadsheetUrl: res.spreadsheetUrl,
      spreadsheetName: res.spreadsheetName,
    });
    setTestingGas(false);
  };

  const handleSaveHiddenGas = async () => {
    setTestingGas(true);
    setGasUrl(gasUrlInput);
    setSpreadsheetUrl(spreadsheetUrlInput);

    if (gasUrlInput.trim()) {
      const check = await testGasConnection(gasUrlInput);
      if (check.spreadsheetUrl && !spreadsheetUrlInput.trim()) {
        setSpreadsheetUrlInput(check.spreadsheetUrl);
        setSpreadsheetUrl(check.spreadsheetUrl);
      }
      setGasStatus({
        ok: check.ok,
        message: check.ok
          ? `Koneksi tersimpan. ${check.message}`
          : `Link GS disimpan. ${check.message}`,
        spreadsheetUrl: check.spreadsheetUrl,
        spreadsheetName: check.spreadsheetName,
      });
    } else {
      setGasStatus({
        ok: true,
        message: 'Link GS dikosongkan. Aplikasi menggunakan Mode Lokal.',
      });
    }

    onConnectionChanged?.();
    setTestingGas(false);
  };

  const handleResetToLocal = () => {
    setGasUrlInput('');
    setGasUrl('');
    setGasStatus({
      ok: true,
      message: 'Beralih ke Mode Lokal (penyimpanan browser).',
    });
    onConnectionChanged?.();
  };

  const openDbUrl = formatSpreadsheetOpenUrl(
    spreadsheetUrlInput || gasStatus?.spreadsheetUrl || getSpreadsheetUrl()
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md my-6 p-6 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              onClick={handleSecretLogoClick}
              className="shrink-0 select-none"
            >
              <TarkiLogo size={40} />
            </div>
            <div>
              <h2
                id="login-modal-title"
                className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100"
              >
                Masuk Dashboard Pengurus
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Khusus Pengurus Sekolah &amp; Koordinator Angkatan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog login"
            className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-[#0A2463] dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Username / Email Pengurus
            </label>
            <input
              id="login-email"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="pengurus@tarakanita.sch.id"
              className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Kata Sandi
            </label>
            <div className="relative">
              <input
                id="login-password"
                required
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="w-full min-h-[44px] pl-3.5 pr-11 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                title={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[34px] min-w-[34px] rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-[#0A2463] dark:hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/70 rounded-lg px-3 py-2.5">
              <p>{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] py-2.5 rounded-xl bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Memverifikasi...' : 'Masuk ke Dashboard'}
          </button>
        </form>

        {/* Pengaturan Google Apps Script & Database Tersembunyi */}
        {showHiddenGasConfig && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0A2463] dark:text-sky-200">
                <Database className="w-3.5 h-3.5 text-[#3E92CC]" />
                <span>Pengaturan Koneksi Database (Admin)</span>
              </div>
              <button
                type="button"
                onClick={() => setShowHiddenGasConfig(false)}
                className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-[#0A2463] dark:hover:text-white underline cursor-pointer"
              >
                Sembunyikan
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2.5">
              <div>
                <label
                  htmlFor="hidden-gas-url"
                  className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1 mb-1"
                >
                  <Link2 className="w-3 h-3 text-[#3E92CC]" />
                  <span>Link Web App Google Apps Script (/exec atau shortlink)</span>
                </label>
                <input
                  id="hidden-gas-url"
                  type="text"
                  value={gasUrlInput}
                  onChange={(e) => setGasUrlInput(e.target.value)}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="w-full min-h-[38px] px-3 text-xs font-mono bg-white dark:bg-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-[#3E92CC]"
                />
              </div>

              <div>
                <label
                  htmlFor="hidden-sheet-url"
                  className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1 mb-1"
                >
                  <FileSpreadsheet className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  <span>Link / ID Google Spreadsheet (Opsional)</span>
                </label>
                <input
                  id="hidden-sheet-url"
                  type="text"
                  value={spreadsheetUrlInput}
                  onChange={(e) => setSpreadsheetUrlInput(e.target.value)}
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  className="w-full min-h-[38px] px-3 text-xs font-mono bg-white dark:bg-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-[#3E92CC]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={testingGas}
                  onClick={handleTestGas}
                  className="min-h-[34px] px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-[#3E92CC] text-[11px] font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                >
                  {testingGas ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <ExternalLink className="w-3 h-3" />
                  )}
                  <span>Uji Koneksi</span>
                </button>
                <button
                  type="button"
                  disabled={testingGas}
                  onClick={handleSaveHiddenGas}
                  className="min-h-[34px] px-3.5 py-1 rounded-lg bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-[11px] font-semibold cursor-pointer disabled:opacity-60"
                >
                  Simpan Pengaturan
                </button>
                <button
                  type="button"
                  onClick={handleResetToLocal}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 underline cursor-pointer"
                >
                  Mode Lokal
                </button>
                {openDbUrl && (
                  <a
                    href={openDbUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[34px] px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold inline-flex items-center gap-1 ml-auto"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Buka Database</span>
                  </a>
                )}
              </div>

              {gasStatus && (
                <div
                  className={`p-2.5 rounded-lg border text-[11px] flex items-start gap-2 ${
                    gasStatus.ok
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                      : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  {gasStatus.ok ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  )}
                  <span className="leading-relaxed">{gasStatus.message}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
