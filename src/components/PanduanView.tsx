import {
  BookOpenCheck,
  CheckCircle2,
  Download,
  GraduationCap,
  Lock,
  Shield,
  Users,
  X,
  ZoomIn,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AuthSession } from '../services/alumniService';
import { formatUserRoleLabel } from '../types/alumni';
import {
  ManualRoleId,
  ScreenshotId,
  USER_MANUAL_GUIDES,
  downloadUserManualPdf,
  renderManualScreenshotPng,
} from '../utils/userManualGenerator';
import { TarkiLogo } from './TarkiLogo';
import { useBranding } from '../context/BrandingContext';

interface PanduanViewProps {
  session: AuthSession | null;
}

export function PanduanView({ session }: PanduanViewProps) {
  const { appName } = useBranding();
  const defaultRole: ManualRoleId = useMemo(() => {
    if (!session) return 'alumni';
    return session.user.role === 'Super Admin' ? 'super_admin' : 'koordinator';
  }, [session]);

  const [activeRole, setActiveRole] = useState<ManualRoleId>(defaultRole);
  const [downloadingRole, setDownloadingRole] = useState<ManualRoleId | null>(null);
  const [zoomedShot, setZoomedShot] = useState<{ src: string; caption: string } | null>(null);
  const [screenshots, setScreenshots] = useState<Record<string, string>>({});

  useEffect(() => {
    setActiveRole(defaultRole);
  }, [defaultRole]);

  const currentGuide = useMemo(
    () => USER_MANUAL_GUIDES.find((g) => g.roleId === activeRole) || USER_MANUAL_GUIDES[0],
    [activeRole]
  );

  useEffect(() => {
    const map: Record<string, string> = {};
    const ids: ScreenshotId[] = ['statistik', 'direktori', 'tracer', 'koordinator', 'admin', 'sync'];
    ids.forEach((id) => {
      map[id] = renderManualScreenshotPng(id);
    });
    setScreenshots(map);
  }, []);

  const handleDownloadPdf = async (roleId: ManualRoleId) => {
    setDownloadingRole(roleId);
    try {
      await downloadUserManualPdf(roleId);
    } finally {
      setDownloadingRole(null);
    }
  };

  const roleTabs: { id: ManualRoleId; label: string; shortDesc: string }[] = [
    {
      id: 'alumni',
      label: 'Alumni & Umum',
      shortDesc: 'Logo Tarakanita, Status DB Navbar (1 Menit), Grafik Interaktif + Minimize, Direktori Sekolah & Tracer Auto-Fit (Notif 5 Detik)',
    },
    {
      id: 'koordinator',
      label: 'Koordinator Alumni (<Nama Sekolah>)',
      shortDesc: 'Menu di Atas Banner, Grafik Sekolah Asal (Bisa Minimize), PDF Khusus Sekolah Asal, Upload Excel Sync DB & Notif 5 Detik',
    },
    {
      id: 'super_admin',
      label: 'Super Admin Sekolah / Yayasan',
      shortDesc: 'PDF Per Unit Sekolah, Reset Database & Contoh Data, Kategori Sekolah Kustom, Sync Lintas Perangkat, Code.gs v2.34.0 & Port 9630',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Header Banner */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex items-center gap-3">
            <TarkiLogo size={42} />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#3E92CC] dark:text-sky-300">
                Dokumentasi &amp; Buku Panduan Resmi
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0A2463] dark:text-sky-100">
                Buku Panduan Pengguna {appName} (Alumni Sekolah Tarakanita)
              </h1>
            </div>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Panduan langkah demi langkah lengkap dengan <strong>tangkapan layar antarmuka aplikasi</strong> untuk setiap jenis pengguna di seluruh jaringan sekolah Yayasan Tarakanita. Dikembangkan oleh <strong>Antonius Seno Pratomo, S.Kom.</strong> — informasi latar belakang dan privasi data juga tersedia di menu <strong>Tentang</strong>. Anda dapat membaca langsung atau mengunduh buku panduan dalam format PDF.
          </p>
          {session && (
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 px-3 py-1 rounded-lg">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>
                Anda sedang masuk sebagai {formatUserRoleLabel(session.user.role, session.user.unit_sekolah)} — panduan khusus peran Anda otomatis terpilih di bawah.
              </span>
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
          <button
            type="button"
            disabled={downloadingRole !== null}
            onClick={() => handleDownloadPdf(activeRole)}
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#F4B400] hover:bg-[#DDA300] text-[#0A2463] text-sm font-bold inline-flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-colors disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            <span>
              {downloadingRole === activeRole
                ? 'Menyiapkan PDF...'
                : `Unduh Buku Panduan PDF (${
                    activeRole === 'alumni'
                      ? 'Alumni'
                      : activeRole === 'koordinator'
                        ? 'Koordinator Alumni'
                        : 'Super Admin'
                  })`}
            </span>
          </button>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
            Sudah termasuk tangkapan layar resolusi tinggi &amp; tabel panduan A4.
          </p>
        </div>
      </section>

      {/* Role Selector Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {roleTabs.map((tab) => {
          const isSelected = activeRole === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveRole(tab.id)}
              className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                isSelected
                  ? 'bg-[#0A2463] dark:bg-sky-900 text-white border-[#0A2463] dark:border-sky-600 shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-[#3E92CC] dark:hover:border-sky-500'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isSelected ? 'bg-[#F4B400] text-[#0A2463]' : 'bg-sky-50 dark:bg-sky-950/60 text-[#3E92CC]'
                }`}
              >
                {tab.id === 'alumni' && <GraduationCap className="w-5 h-5" />}
                {tab.id === 'koordinator' && <Users className="w-5 h-5" />}
                {tab.id === 'super_admin' && <Shield className="w-5 h-5" />}
              </div>
              <div>
                <p className={`font-display text-sm font-bold ${isSelected ? 'text-white' : 'text-[#0A2463] dark:text-sky-100'}`}>
                  {tab.label}
                </p>
                <p className={`text-xs mt-0.5 ${isSelected ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'}`}>
                  {tab.shortDesc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Role Manual Content */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-8">
        {/* Manual Summary */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0A2463] dark:text-sky-100">
              {currentGuide.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{currentGuide.subtitle}</p>
            <p className="text-xs font-medium text-[#3E92CC] dark:text-sky-300 mt-1.5">
              Sasaran Pengguna: {currentGuide.targetAudience}
            </p>
          </div>

          <button
            type="button"
            disabled={downloadingRole !== null}
            onClick={() => handleDownloadPdf(currentGuide.roleId)}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#F4B400] dark:text-[#0A2463]" />
            <span>Unduh PDF Peran Ini</span>
          </button>
        </div>

        {/* Access Scope Card */}
        <div className="p-5 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
          <h3 className="font-display text-sm font-bold text-[#0A2463] dark:text-sky-100 flex items-center gap-2">
            <BookOpenCheck className="w-4 h-4 text-[#3E92CC]" />
            <span>Ringkasan Fitur &amp; Hak Akses</span>
          </h3>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {currentGuide.accessSummary.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          {activeRole === 'alumni' && (
            <div className="mt-2 pt-3 border-t border-slate-200 dark:border-slate-700 flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
              <Lock className="w-4 h-4 text-[#3E92CC] shrink-0 mt-0.5" />
              <span>
                Catatan Keamanan: Pengaturan koneksi database Google Spreadsheet (termasuk pengaturan tersembunyi di halaman Login) dan data kontak pribadi (Nomor HP/WA, Email, TTL, Alamat) tidak ditampilkan kepada pengunjung umum dan hanya dapat diakses oleh pengurus resmi.
              </span>
            </div>
          )}
        </div>

        {/* Chapters + Screenshots */}
        <div className="space-y-10">
          {currentGuide.chapters.map((chapter, cIdx) => {
            const imgSrc = screenshots[chapter.screenshotId] || '';
            return (
              <article key={cIdx} className="space-y-5">
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#0A2463] dark:text-sky-100">
                  {chapter.title}
                </h3>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Screenshot Figure */}
                  <div className="lg:col-span-7 space-y-2">
                    <div className="relative group rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 shadow-xs">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={chapter.caption}
                          className="w-full h-auto block"
                        />
                      ) : (
                        <div className="aspect-video flex items-center justify-center text-xs text-slate-400">
                          Memuat tangkapan layar...
                        </div>
                      )}
                      {imgSrc && (
                        <button
                          type="button"
                          onClick={() => setZoomedShot({ src: imgSrc, caption: chapter.caption })}
                          className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-[#0A2463]/90 hover:bg-[#0A2463] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow cursor-pointer transition-opacity"
                        >
                          <ZoomIn className="w-3.5 h-3.5" />
                          <span>Perbesar Gambar</span>
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 italic">{chapter.caption}</p>
                  </div>

                  {/* Step by step instructions */}
                  <div className="lg:col-span-5 space-y-3">
                    {chapter.steps.map((step, sIdx) => (
                      <div
                        key={sIdx}
                        className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-start gap-3"
                      >
                        <span className="w-6 h-6 rounded-full bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                          {sIdx + 1}
                        </span>
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Download all 3 quick bar */}
      <section className="bg-[#0A2463] dark:bg-slate-900 border border-transparent dark:border-slate-800 text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-bold">
            Butuh Semua Buku Panduan untuk Arsip Sekolah?
          </h3>
          <p className="text-xs sm:text-sm text-sky-100 dark:text-slate-300 mt-0.5">
            Unduh PDF panduan khusus untuk masing-masing peran agar dapat dibagikan ke alumni, Koordinator Alumni tiap sekolah, dan tim IT sekolah.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {USER_MANUAL_GUIDES.map((g) => (
            <button
              key={g.roleId}
              type="button"
              disabled={downloadingRole !== null}
              onClick={() => handleDownloadPdf(g.roleId)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#F4B400]" />
              <span>
                PDF{' '}
                {g.roleId === 'alumni'
                  ? 'Alumni'
                  : g.roleId === 'koordinator'
                    ? 'Koordinator'
                    : 'Super Admin'}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Lightbox Zoom Modal */}
      {zoomedShot && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-5xl w-full overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <p className="text-xs sm:text-sm font-semibold text-[#0A2463] dark:text-sky-100">{zoomedShot.caption}</p>
              <button
                type="button"
                onClick={() => setZoomedShot(null)}
                aria-label="Tutup pratinjau"
                className="min-h-[36px] min-w-[36px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-950">
              <img src={zoomedShot.src} alt={zoomedShot.caption} className="w-full h-auto rounded-xl border border-slate-200 dark:border-slate-800" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
