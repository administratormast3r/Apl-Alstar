import { BookOpen, Calendar, HelpCircle, Home, Info, Loader2, Moon, Shield, Sun, Users } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useBranding, AppLogo } from '../context/BrandingContext';
import { DatabaseStatusInfo } from '../services/alumniService';
import { AppView, formatUserRoleLabel } from '../types/alumni';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  isLoggedIn: boolean;
  onOpenLogin: () => void;
  currentUser?: { nama_lengkap: string; role: string; unit_sekolah?: string; angkatan_pic?: string } | null;
  dbStatus?: DatabaseStatusInfo | null;
  checkingDbStatus?: boolean;
  onRefreshDbStatus?: () => void;
}

export function Navbar({
  activeView,
  onNavigate,
  isLoggedIn,
  onOpenLogin,
  currentUser,
  dbStatus,
  checkingDbStatus,
  onRefreshDbStatus,
}: NavbarProps) {
  const { isDark, toggleTheme } = useTheme();
  const { appName } = useBranding();

  const navItems: { id: AppView; label: string }[] = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'direktori', label: 'Direktori' },
    { id: 'tracer', label: 'Isi Tracer' },
    { id: 'agenda', label: 'Agenda' },
    { id: 'panduan', label: 'Panduan' },
    { id: 'tentang', label: 'Tentang' },
  ];

  const handlePrimaryAction = () => {
    if (isLoggedIn) {
      onNavigate('dashboard');
    } else {
      onOpenLogin();
    }
  };

  return (
    <>
      {/* Desktop & Mobile Top Header — strict 3-zone contract */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand mark + Official Logo */}
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="inline-flex items-center gap-2.5 font-display text-lg md:text-xl font-bold tracking-tight text-[#0A2463] dark:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3E92CC] rounded"
          >
            <AppLogo size={30} />
            <span>{appName}</span>
          </button>

          {/* Zone 2: 5 single-line text nav links (Desktop) */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Navigasi Utama">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3E92CC] rounded ${
                    isActive
                      ? 'text-[#0A2463] dark:text-[#F4B400] font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#0A2463] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-[#0A2463] dark:bg-[#F4B400]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: DB Status + Theme Switcher + Mobile Guide + Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            {dbStatus && (
              <button
                type="button"
                onClick={onRefreshDbStatus}
                title={`${dbStatus.label} — ${dbStatus.detail} (Otomatis diperbarui setiap 1 menit · Klik untuk cek sekarang)`}
                aria-label={`Status database: ${dbStatus.label}. ${dbStatus.detail}`}
                className={`min-h-[38px] md:min-h-[40px] px-2.5 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 ${
                  dbStatus.state === 'online'
                    ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:border-emerald-400'
                    : dbStatus.state === 'offline'
                      ? 'border-red-200 dark:border-red-800 bg-red-50/80 dark:bg-red-950/40 text-red-700 dark:text-red-300 hover:border-red-400'
                      : 'border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-[#3E92CC]'
                }`}
              >
                {checkingDbStatus ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                ) : (
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      dbStatus.state === 'online'
                        ? 'bg-emerald-500 animate-pulse'
                        : dbStatus.state === 'offline'
                          ? 'bg-red-500'
                          : 'bg-amber-400'
                    }`}
                  />
                )}
                <span className="hidden sm:inline">{dbStatus.label}</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'}
              title={isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
              className="min-h-[38px] min-w-[38px] md:min-h-[40px] md:px-3 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#3E92CC] dark:hover:border-[#3E92CC] inline-flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer transition-colors"
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 text-[#F4B400]" />
                  <span className="hidden lg:inline">Terang</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-[#0A2463]" />
                  <span className="hidden lg:inline">Gelap</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('tentang')}
              aria-label="Tentang Aplikasi"
              title="Tentang Aplikasi"
              className={`md:hidden min-h-[38px] min-w-[38px] px-2 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center justify-center cursor-pointer transition-colors ${
                activeView === 'tentang'
                  ? 'border-[#0A2463] dark:border-[#3E92CC] bg-sky-50 dark:bg-sky-950/60 text-[#0A2463] dark:text-sky-200'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Info className="w-4 h-4 text-[#3E92CC]" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('panduan')}
              aria-label="Buku Panduan"
              className={`md:hidden min-h-[38px] px-2.5 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                activeView === 'panduan'
                  ? 'border-[#0A2463] dark:border-[#3E92CC] bg-sky-50 dark:bg-sky-950/60 text-[#0A2463] dark:text-sky-200'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <HelpCircle className="w-4 h-4 text-[#3E92CC]" />
              <span>Panduan</span>
            </button>
            {isLoggedIn && currentUser && (
              <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-xs shrink-0">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <div className="text-left leading-tight">
                  <p className="font-bold text-[#0A2463] dark:text-sky-100 truncate max-w-[140px]">
                    {currentUser.nama_lengkap}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[180px]">
                    {formatUserRoleLabel(currentUser.role, currentUser.unit_sekolah)}
                  </p>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={handlePrimaryAction}
              className={`min-h-[40px] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3E92CC] ${
                activeView === 'dashboard'
                  ? 'bg-[#F4B400] text-[#0A2463]'
                  : 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 hover:bg-[#071947] dark:hover:bg-sky-400'
              }`}
            >
              {isLoggedIn ? 'Dashboard Pengurus' : 'Masuk Pengurus'}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Tab Bar (Thumb Zone) */}
      <nav
        aria-label="Navigasi Mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-[env(safe-area-inset-bottom)] transition-colors"
      >
        <div className="grid grid-cols-5 h-full">
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium transition-colors ${
              activeView === 'beranda'
                ? 'text-[#0A2463] dark:text-[#F4B400] font-semibold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Home className="w-5 h-5 mb-0.5" strokeWidth={activeView === 'beranda' ? 2.4 : 1.8} />
            <span>Beranda</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('direktori')}
            className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium transition-colors ${
              activeView === 'direktori'
                ? 'text-[#0A2463] dark:text-[#F4B400] font-semibold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Users className="w-5 h-5 mb-0.5" strokeWidth={activeView === 'direktori' ? 2.4 : 1.8} />
            <span>Direktori</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('tracer')}
            className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium transition-colors ${
              activeView === 'tracer'
                ? 'text-[#0A2463] dark:text-[#F4B400] font-semibold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <BookOpen className="w-5 h-5 mb-0.5" strokeWidth={activeView === 'tracer' ? 2.4 : 1.8} />
            <span>Tracer</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('agenda')}
            className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium transition-colors ${
              activeView === 'agenda'
                ? 'text-[#0A2463] dark:text-[#F4B400] font-semibold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Calendar className="w-5 h-5 mb-0.5" strokeWidth={activeView === 'agenda' ? 2.4 : 1.8} />
            <span>Agenda</span>
          </button>
          <button
            type="button"
            onClick={handlePrimaryAction}
            className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-medium transition-colors ${
              activeView === 'dashboard'
                ? 'text-[#0A2463] dark:text-[#F4B400] font-semibold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Shield className="w-5 h-5 mb-0.5" strokeWidth={activeView === 'dashboard' ? 2.4 : 1.8} />
            <span>{isLoggedIn ? 'Panel' : 'Masuk'}</span>
          </button>
        </div>
      </nav>
    </>
  );
}
