import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  GraduationCap,
  HeartHandshake,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { TARAKANITA_SCHOOL_UNITS } from '../data/seedData';
import { AppView } from '../types/alumni';
import { useBranding, AppLogo } from '../context/BrandingContext';

interface TentangViewProps {
  onNavigate: (view: AppView) => void;
  onSelectUnit?: (unit: string) => void;
  totalAlumni: number;
  totalInfo: number;
}

export function TentangView({ onNavigate, onSelectUnit, totalAlumni, totalInfo }: TentangViewProps) {
  const { appName, appCreator } = useBranding();
  const pillars = [
    {
      title: 'Compassion',
      desc: 'Kepedulian tulus antarangkatan melalui program mentoring karier, beasiswa alumni, dan bakti sosial bersama.',
    },
    {
      title: 'Celebration',
      desc: 'Merayakan setiap capaian studi, profesi, dan pengabdian lulusan Tarakanita di kancah nasional maupun global.',
    },
    {
      title: 'Competence',
      desc: 'Pemetaan jejak studi & karier (Tracer Study) yang akurat untuk penguatan kurikulum serta akreditasi sekolah.',
    },
    {
      title: 'Conviction',
      desc: 'Menjaga nilai integritas, kejujuran, dan semangat persaudaraan alumni dari Angkatan ke-1 hingga angkatan terbaru.',
    },
    {
      title: 'Creativity & Community',
      desc: 'Kolaborasi jejaring profesional, wirausaha, dan komunitas lintas 13 unit Sekolah Yayasan Tarakanita.',
    },
  ];

  const capabilities = [
    {
      icon: Users,
      title: 'Direktori 13 Unit & Grafik Persebaran Recharts',
      desc: 'Menyajikan grafik interaktif Recharts persebaran alumni per Angkatan dan 13 Unit Sekolah Yayasan Tarakanita pada Beranda & Dashboard, serta filter berdasarkan Unit Sekolah, Angkatan, Kota, dan Profesi.',
    },
    {
      icon: GraduationCap,
      title: 'Tracer Study Mandiri Anti-Duplikasi',
      desc: 'Alumni dapat mendaftar atau memperbarui data riwayat kuliah dan karier melalui fitur Cek Status & Muat Data tanpa menimbulkan baris ganda.',
    },
    {
      icon: FileSpreadsheet,
      title: 'Data Alumni per Unit Sekolah, Edit 32 Kolom, Pilih Koordinator & Ekspor PDF',
      desc: 'Tab Data Alumni dilengkapi bilah Pengelompokan & Filter Cepat per Unit Sekolah (mode Kelompok Unit Sekolah dengan tombol Pilih Unit vs Tabel Daftar, serta pengurutan bawaan unit_sekolah), batas 10 baris per halaman, tombol Edit langsung (form lengkap 32 kolom) di sebelah dropdown Action CRUD, penanda status akun ("Sudah Punya Akun"), serta pemilih selektif "Pilih Koordinator / Generate Akun" berbasis Unit Sekolah (bawaan angkatan ALL) yang otomatis melewati alumni yang sudah punya akun.',
    },
    {
      icon: Database,
      title: 'Menu Database 5 Tab (Minimize) & Sinkronisasi Penuh (v2.27.0)',
      desc: 'Eksklusif untuk Super Admin: integrasi Mode Lokal maupun menu Database dengan Google Sheets & Code.gs v2.27.0 (5 tab: Data_Alumni 32 kolom, Users 10 kolom, Info_Reuni 13 kolom + status persetujuan, Kategori_Agenda 6 kolom + status persetujuan, Pengaturan 24 kunci). Panel alat Data Alumni (dengan Filter Data Alumni & bilah Unit Sekolah tetap tampil), Struktur 5 Tab Google Sheets, maupun kartu Code.gs Lengkap dapat di-minimize/tampilkan sesuai kebutuhan, serta mendukung Kirim & Tarik Data dua arah untuk seluruh detail terkecil: branding, app_creator, banner, kolom PDF A4, tema, mode direktori, mode tampilan & urutan Data Alumni per Unit Sekolah (alumni_view_mode), status minimize panel Data Alumni, 5 tab & Code.gs, urutan Akun PIC, notifikasi (termasuk notifikasi status antarmuka yang otomatis menutup setelah 10 detik di semua pengguna), auto-sync, URL database, sekolah asal Koordinator, usulan & persetujuan agenda, tombol Isi Contoh Data (2/Sekolah), serta Backup & Restore JSON.',
    },
    {
      icon: ShieldCheck,
      title: 'Scoping Sekolah Asal Koordinator Alumni (<Nama Sekolah>), Filter & Bulk Akun, serta Tukar Pengguna',
      desc: 'Peran Koordinator tampil sesuai sekolah asalnya menjadi Koordinator Alumni <Nama Sekolah> (contoh: Koordinator Alumni SMA Tarakanita Citra Raya). Saat login dengan akun koordinator, tabel Data Alumni menampilkan seluruh data alumni dari sekolah asal koordinator lintas semua angkatan, dan Antrean Konfirmasi hanya menampilkan serta mengonfirmasi alumni yang berasal dari sekolah asal koordinator tersebut (sekolah lain disembunyikan). Koordinator dapat memfilter, mengedit (kolom Unit Sekolah terkunci sesuai sekolah asal), mengekspor, mengusulkan pengumuman & kategori agenda dengan persetujuan Super Admin, serta melihat notifikasi status yang menutup otomatis dalam 10 detik; tanpa akses ke Database, Pengaturan Tampilan, Backup/Restore JSON, ataupun Kirim/Tarik Data. Di Manajemen Akun PIC (khusus Super Admin), tersedia Filter Bar, seleksi massal dengan Bulk Edit & Hapus Terpilih, badge peran lengkap per sekolah, serta tombol Login untuk bertukar pengguna langsung.',
    },
    {
      icon: Lock,
      title: 'Perlindungan Privasi Data Pribadi',
      desc: 'Nomor WhatsApp, email, tanggal lahir, dan alamat lengkap otomatis disamarkan pada Direktori Publik dan hanya terlihat oleh pengurus berwenang.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Hero Header Card */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 lg:p-10 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-3">
              <AppLogo size={46} />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#3E92CC] dark:text-sky-300">
                  Tentang Aplikasi Resmi
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0A2463] dark:text-sky-100">
                  {appName}
                </h1>
              </div>
            </div>

            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              <strong>{appName}</strong> adalah platform resmi pendataan alumni,{' '}
              <em>Tracer Study</em> pendidikan lanjutan dan karier, serta pusat jejaring lintas angkatan untuk <strong>{TARAKANITA_SCHOOL_UNITS.length} unit Sekolah Yayasan Tarakanita</strong> — mulai dari Angkatan ke-1 hingga lulusan terbaru.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('tracer')}
                className="min-h-[42px] px-5 py-2.5 rounded-xl bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <span>Isi / Perbarui Tracer Study</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('direktori')}
                className="min-h-[42px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 hover:border-[#3E92CC] text-xs sm:text-sm font-semibold text-[#0A2463] dark:text-sky-100 cursor-pointer transition-colors"
              >
                Jelajahi Direktori Alumni
              </button>
              <button
                type="button"
                onClick={() => onNavigate('panduan')}
                className="min-h-[42px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#3E92CC] text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <BookOpen className="w-4 h-4 text-[#3E92CC]" />
                <span>Buku Panduan</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-3 shrink-0 lg:w-64">
            <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <p className="text-xs text-slate-500 dark:text-slate-400">Alumni Tercatat</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#0A2463] dark:text-sky-100 tabular-nums">
                {totalAlumni}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <p className="text-xs text-slate-500 dark:text-slate-400">Unit Sekolah</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#0A2463] dark:text-sky-100 tabular-nums">
                {TARAKANITA_SCHOOL_UNITS.length}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 col-span-2 sm:col-span-1">
              <p className="text-xs text-slate-500 dark:text-slate-400">Agenda &amp; Kegiatan</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#0A2463] dark:text-sky-100 tabular-nums">
                {totalInfo}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Fitur Utama Grid */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0A2463] dark:text-sky-100 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#F4B400]" />
            <span>Kapabilitas Utama Platform</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Dirancang untuk melayani kebutuhan alumni, Koordinator Alumni (&lt;Nama Sekolah&gt;), Humas Sekolah, dan Tim Akreditasi Yayasan Tarakanita.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {capabilities.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.title}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2.5"
              >
                <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-100 dark:border-sky-800/70 flex items-center justify-center text-[#0A2463] dark:text-sky-300">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-[#0A2463] dark:text-sky-100">
                  {cap.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {cap.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Informasi Pembuat */}
      <section className="bg-gradient-to-r from-[#0A2463] to-[#143685] text-white rounded-2xl p-6 sm:p-8 shadow-sm relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="absolute right-0 bottom-0 translate-x-6 translate-y-6 w-48 h-48 rounded-full bg-white/5 pointer-events-none blur-xl" />
        <div className="space-y-2 relative z-10">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#F4B400] text-[#0A2463]">
            Pengembang &amp; Pembuat Sistem
          </span>
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
            {appCreator}
          </h3>
          <p className="text-xs sm:text-sm text-sky-200 max-w-xl leading-relaxed">
            Inisiator, perancang arsitektur sistem, dan pengembang platform <strong>{appName}</strong> (Sistem Pendataan, Tracer Study &amp; Jejaring Alumni Sekolah Yayasan Tarakanita).
          </p>
        </div>
        <div className="shrink-0 relative z-10">
          <div className="px-4 py-2.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-xs font-medium text-white inline-flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#F4B400]" />
            <span>Yayasan Tarakanita</span>
          </div>
        </div>
      </section>

      {/* Nilai Spiritualitas Cc5 & Jaringan Unit Sekolah */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100 flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-[#3E92CC]" />
            <span>Berakar pada Nilai Tarakanita (Cc5)</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Setiap jejaring dan kolaborasi alumni di portal ini dilandasi oleh semangat pendidikan Yayasan Tarakanita agar lulusan tetap terhubung, saling menguatkan, dan berkontribusi nyata bagi sekolah serta masyarakat.
          </p>
          <div className="space-y-2.5">
            {pillars.map((p) => (
              <div
                key={p.title}
                className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm">
                  <span className="font-bold text-[#0A2463] dark:text-sky-200">{p.title}: </span>
                  <span className="text-slate-600 dark:text-slate-300">{p.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#F4B400]" />
            <span>Jaringan {TARAKANITA_SCHOOL_UNITS.length} Unit Sekolah Tarakanita</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Klik salah satu unit sekolah di bawah ini untuk langsung menelusuri direktori alumninya:
          </p>
          <ul className="space-y-2">
            {TARAKANITA_SCHOOL_UNITS.map((unit, idx) => (
              <li key={unit}>
                <button
                  type="button"
                  onClick={() => (onSelectUnit ? onSelectUnit(unit) : onNavigate('direktori'))}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-[#3E92CC] text-xs sm:text-sm font-medium text-[#0A2463] dark:text-sky-100 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="w-5 h-5 rounded-md bg-sky-100 dark:bg-sky-900/60 text-[#0A2463] dark:text-sky-200 font-mono text-[11px] font-semibold flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="truncate">{unit}</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
