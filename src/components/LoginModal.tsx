import { Eye, EyeOff, Info, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import {
  AuthSession,
  getGasUrl,
  loginAdmin,
  loginLocalAdministrator,
} from '../services/alumniService';
import { TarkiLogo } from './TarkiLogo';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (session: AuthSession) => void;
}

export function LoginModal({ isOpen, onClose, onSuccess }: LoginModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const isGasConnected = Boolean(getGasUrl());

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

  const handleDirectLocalAdmin = (clearBrokenGas = false) => {
    setError('');
    const session = loginLocalAdministrator(clearBrokenGas);
    onSuccess(session);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md my-6 p-6 space-y-4 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <TarkiLogo size={40} className="shrink-0" />
            <div>
              <h2
                id="login-modal-title"
                className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100"
              >
                Masuk Dashboard Pengurus
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Super Admin Yayasan/Sekolah &amp; Koordinator Angkatan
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

        {/* Info box */}
        <div className="p-3.5 rounded-xl bg-sky-50/80 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70 text-xs">
          <div className="flex items-start gap-2 text-[#0A2463] dark:text-sky-100">
            <Info className="w-4 h-4 text-[#3E92CC] shrink-0 mt-0.5" />
            <div className="leading-relaxed space-y-1">
              {isGasConnected ? (
                <>
                  <p>
                    Aplikasi terhubung ke <strong>Google Apps Script</strong> &amp; Google Sheets.
                  </p>
                  <p>
                    Akun <strong>Super Admin</strong>:{' '}
                    <code className="font-mono font-semibold text-[#0A2463] dark:text-[#F4B400]">
                      admin@tarakanita.sch.id
                    </code>{' '}
                    · Sandi:{' '}
                    <code className="font-mono font-semibold text-[#0A2463] dark:text-[#F4B400]">
                      @Admin123456
                    </code>{' '}
                    (atau akun pengurus di tab <code className="font-mono">Users</code>).
                  </p>
                </>
              ) : (
                <p>
                  <strong>Google Script (GS) belum diatur.</strong> Aplikasi berjalan di{' '}
                  <strong>Mode Simulasi Lokal</strong> menggunakan akun pengurus yang terdaftar.
                </p>
              )}
            </div>
          </div>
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
              placeholder="admin@tarakanita.sch.id"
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
            <div className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/70 rounded-lg px-3 py-2.5 space-y-2">
              <p>{error}</p>
              {isGasConnected && (
                <button
                  type="button"
                  onClick={() => handleDirectLocalAdmin(true)}
                  className="w-full min-h-[36px] px-3 py-1.5 rounded-lg bg-amber-100 dark:bg-amber-950/70 hover:bg-amber-200 dark:hover:bg-amber-900/70 border border-amber-300 dark:border-amber-700 text-amber-950 dark:text-amber-100 font-semibold text-xs cursor-pointer transition-colors"
                >
                  Masuk Mode Lokal (Reset Link GS yang Bermasalah)
                </button>
              )}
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
      </div>
    </div>
  );
}
