import {
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  GraduationCap,
  MapPin,
  Shield,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getAllSchoolUnits } from '../services/alumniService';
import { AlumniRecord, AppView, InfoReuni } from '../types/alumni';
import { useBranding, AppLogo, DEFAULT_BANNER_URL } from '../context/BrandingContext';
import { resolveAppAssetUrl } from '../utils/appPath';
import { AlumniDistributionCharts } from './AlumniDistributionCharts';

interface BerandaViewProps {
  alumni: AlumniRecord[];
  infoReuni: InfoReuni[];
  onNavigate: (view: AppView) => void;
  onSelectAlumni: (record: AlumniRecord) => void;
  onSelectAngkatan?: (angkatan: number) => void;
  onSelectUnit?: (unit: string) => void;
  onSelectBidang?: (bidang: string) => void;
}

export function BerandaView({
  alumni,
  infoReuni,
  onNavigate,
  onSelectAlumni,
  onSelectAngkatan,
  onSelectUnit,
  onSelectBidang,
}: BerandaViewProps) {
  const { appName, appTagline, bannerUrl } = useBranding();
  const [heroImgError, setHeroImgError] = useState(false);
  const [schoolsRevision, setSchoolsRevision] = useState(0);

  useEffect(() => {
    setHeroImgError(false);
  }, [bannerUrl]);

  useEffect(() => {
    const syncSchools = () => setSchoolsRevision((v) => v + 1);
    window.addEventListener('alstar-schools-changed', syncSchools);
    return () => window.removeEventListener('alstar-schools-changed', syncSchools);
  }, []);

  const schoolUnits = useMemo(() => {
    void schoolsRevision;
    return getAllSchoolUnits(alumni);
  }, [alumni, schoolsRevision]);

  const stats = useMemo(() => {
    const total = alumni.length;
    const verifiedCount = alumni.filter((a) => a.status_verifikasi === 'Terverifikasi').length;
    const angkatanSet = new Set(alumni.map((a) => a.angkatan));
    const unitSet = new Set(alumni.map((a) => a.unit_sekolah).filter(Boolean));
    const studiCount = alumni.filter((a) => a.status_studi !== 'Tidak Kuliah').length;
    const karierCount = alumni.filter(
      (a) => a.status_aktivitas === 'Bekerja' || a.status_aktivitas === 'Wirausaha'
    ).length;

    const cityFreq = new Map<string, number>();
    const unitFreq = new Map<string, number>();
    alumni.forEach((a) => {
      if (a.kota_domisili) {
        cityFreq.set(a.kota_domisili, (cityFreq.get(a.kota_domisili) || 0) + 1);
      }
      const unit = a.unit_sekolah || 'SMA Tarakanita Citra Raya';
      unitFreq.set(unit, (unitFreq.get(unit) || 0) + 1);
    });
    const topCity =
      Array.from(cityFreq.entries()).sort((a, b) => b[1] - a[1])[0] || ['Tangerang', 0];

    const studiPct = total ? Math.round((studiCount / total) * 100) : 0;
    const karierPct = total ? Math.round((karierCount / total) * 100) : 0;
    const mentorCount = alumni.filter((a) => a.bersedia_mentor === 'Ya').length;

    return {
      total,
      verifiedCount,
      angkatanCount: angkatanSet.size,
      unitAktifCount: unitSet.size,
      totalUnitJaringan: schoolUnits.length,
      studiPct,
      karierPct,
      topCityName: topCity[0],
      topCityCount: topCity[1],
      mentorCount,
      unitFreq,
    };
  }, [alumni, schoolUnits]);

  const spotlightAlumni = useMemo(() => {
    const verified = alumni.filter((a) => a.status_verifikasi === 'Terverifikasi');
    const source = verified.length >= 3 ? verified : alumni;
    return source.slice(0, 3);
  }, [alumni]);

  const upcomingAgenda = infoReuni.slice(0, 3);

  const handleOpenUnit = (unit: string) => {
    if (onSelectUnit) {
      onSelectUnit(unit);
    } else {
      onNavigate('direktori');
    }
  };

  return (
    <div className="space-y-12 md:space-y-16 pb-10">
      {/* Hero Section */}
      <section className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="flex items-center gap-3">
                <AppLogo size={40} className="shrink-0" />
                <p className="text-xs sm:text-sm font-semibold text-[#3E92CC] dark:text-sky-300">
                  {stats.totalUnitJaringan} Unit Sekolah Yayasan Tarakanita · Angkatan 1 s.d. Terbaru
                </p>
              </div>

              <h1
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#0A2463] dark:text-sky-100 leading-[1.12]"
                style={{ textWrap: 'balance' }}
              >
                Jejaring Persaudaraan &amp; Jejak Karya Alumni Lintas Sekolah Tarakanita
              </h1>

              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                Portal resmi pendataan alumni dan Tracer Study Yayasan Tarakanita yang menjembatani
                lulusan dari{' '}
                <span className="font-medium text-slate-800 dark:text-slate-100">
                  Jakarta, Gading Serpong, Citra Raya, Bengkulu, Lahat, Magelang, Yogyakarta, hingga Surabaya
                </span>{' '}
                untuk memetakan studi lanjut, jejaring profesi, dan kolaborasi antarangkatan.
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('tracer')}
                  className="min-h-[44px] px-6 py-3 rounded-xl bg-[#F4B400] hover:bg-[#DDA300] text-[#0A2463] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Isi / Perbarui Data Tracer</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('direktori')}
                  className="min-h-[44px] px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-[#0A2463] dark:text-sky-100 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Users className="w-4 h-4 text-[#3E92CC]" />
                  <span>Jelajahi Direktori</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('tentang')}
                  className="min-h-[44px] px-4 py-3 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0A2463] dark:hover:text-sky-200 inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Tentang Aplikasi</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Right Visual Column */}
            <div className="lg:col-span-6">
              <div className="relative h-64 sm:h-80 lg:h-full min-h-[290px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                {!heroImgError ? (
                  <img
                    src={resolveAppAssetUrl(bannerUrl || DEFAULT_BANNER_URL)}
                    alt={appName}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#0A2463] to-[#3E92CC] flex flex-col items-center justify-center p-6 text-white text-center">
                    <GraduationCap className="w-12 h-12 mb-3 text-[#F4B400]" />
                    <p className="font-display font-semibold text-lg">
                      Keluarga Besar Sekolah Tarakanita
                    </p>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A2463]/85 via-[#0A2463]/20 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white space-y-1">
                  <p className="text-xs font-medium text-sky-200">
                    Nilai Spiritualitas Yayasan Tarakanita (Cc5)
                  </p>
                  <p className="font-display text-sm sm:text-base font-semibold leading-snug">
                    Compassion · Celebration · Competence · Conviction · Creativity · Community
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Full-Width KPI Strip Below Hero */}
          <div className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Alumni Terdata</p>
              <p className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#0A2463] dark:text-sky-100 tabular-nums">
                {stats.total}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                {stats.verifiedCount} terkonfirmasi · {stats.mentorCount} mentor karier
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Jaringan Unit &amp; Angkatan</p>
              <p className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#0A2463] dark:text-sky-100 tabular-nums">
                {stats.totalUnitJaringan} Unit · {stats.angkatanCount} Akt
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                {stats.unitAktifCount} unit aktif terisi data alumni
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Sebaran Studi &amp; Karier</p>
              <p className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#0A2463] dark:text-sky-100 tabular-nums">
                {stats.studiPct}% · {stats.karierPct}%
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Studi lanjut perguruan tinggi · Bekerja/usaha
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Kota Domisili Terbanyak</p>
              <p className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#0A2463] dark:text-sky-100">
                {stats.topCityName}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                {stats.topCityCount} alumni berdomisili di wilayah ini
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Grafik Recharts Persebaran Alumni berdasarkan Angkatan, Unit Sekolah & Bidang Pekerjaan */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AlumniDistributionCharts
          alumni={alumni}
          onSelectAngkatan={onSelectAngkatan}
          onSelectUnit={handleOpenUnit}
          onSelectBidang={onSelectBidang}
        />
      </section>

      {/* Jaringan 13 Unit Sekolah Yayasan Tarakanita */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0A2463] dark:text-sky-100">
              Jaringan Unit Sekolah Yayasan Tarakanita
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Pilih unit sekolah SMA atau SMK Tarakanita di seluruh wilayah layanan untuk langsung menelusuri direktori alumninya.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('direktori')}
            className="text-sm font-semibold text-[#3E92CC] hover:text-[#0A2463] dark:hover:text-sky-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Lihat semua unit di direktori</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {schoolUnits.map((unit) => {
            const count = stats.unitFreq.get(unit) || 0;
            return (
              <button
                key={unit}
                type="button"
                onClick={() => handleOpenUnit(unit)}
                className="group text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#3E92CC] dark:hover:border-sky-500 rounded-xl p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-100 dark:border-sky-800/70 flex items-center justify-center text-[#0A2463] dark:text-sky-300 shrink-0 mt-0.5">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-[#0A2463] dark:text-sky-100 group-hover:text-[#3E92CC] dark:group-hover:text-sky-300 transition-colors line-clamp-2">
                      {unit}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                      {count > 0 ? `${count} alumni terdata` : 'Terbuka untuk pendataan'}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-[#3E92CC] shrink-0 transition-colors" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Spotlight Alumni Direktori */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0A2463] dark:text-sky-100">
              Profil Alumni Lintas Angkatan
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Terhubung dengan kakak dan adik tingkat dari berbagai kota serta bidang profesi.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('direktori')}
            className="text-sm font-semibold text-[#3E92CC] hover:text-[#0A2463] dark:hover:text-sky-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Lihat seluruh direktori</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {spotlightAlumni.map((item) => {
            const initials = item.nama_lengkap
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map((w) => w[0])
              .join('')
              .toUpperCase();

            return (
              <article
                key={item.id_alumni}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-[#3E92CC] dark:hover:border-sky-500 transition-colors"
              >
                <div>
                  <div className="flex items-start gap-3">
                    {item.foto_url ? (
                      <img
                        src={item.foto_url}
                        alt={item.nama_lengkap}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 font-display font-semibold text-sm flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#3E92CC] dark:text-sky-300 line-clamp-1">
                        {item.unit_sekolah}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                        Angkatan {item.angkatan} · Lulus {item.tahun_lulus} · {item.jurusan_sma}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectAlumni(item)}
                    className="mt-3 text-left font-display text-lg font-bold text-[#0A2463] dark:text-sky-100 hover:text-[#3E92CC] dark:hover:text-sky-300 transition-colors cursor-pointer line-clamp-1"
                  >
                    {item.nama_lengkap}
                  </button>
                  <p className="mt-1.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                    {item.jabatan_posisi || item.status_aktivitas}
                    {item.nama_perusahaan ? ` · ${item.nama_perusahaan}` : ''}
                  </p>
                  {item.nama_kampus && (
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      {item.status_studi} · {item.nama_kampus}
                    </p>
                  )}
                  <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#3E92CC] shrink-0" />
                    <span>
                      {item.kota_domisili}, {item.negara_domisili}
                    </span>
                  </p>
                  {item.bersedia_mentor === 'Ya' && (
                    <p className="mt-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Bersedia menjadi mentor karier adik kelas</span>
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Shield className="w-3.5 h-3.5 text-[#3E92CC] shrink-0" />
                    <span>Kontak pribadi dilindungi</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectAlumni(item)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
                  >
                    Detail Profil
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Papan Info & Agenda Reuni */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0A2463] dark:text-sky-100">
              Papan Info &amp; Agenda Reuni
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Pengumuman resmi sekolah, jadwal temu kangen, bakti sosial, dan forum karier alumni.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('agenda')}
            className="text-sm font-semibold text-[#3E92CC] hover:text-[#0A2463] dark:hover:text-sky-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Semua agenda ({infoReuni.length})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {upcomingAgenda.map((agenda) => (
            <article
              key={agenda.info_id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col hover:border-[#3E92CC] dark:hover:border-sky-500 transition-colors"
            >
              {agenda.gambar && (
                <div className="aspect-[4/3] w-full bg-slate-100 dark:bg-slate-800 overflow-hidden border-b border-slate-100 dark:border-slate-800">
                  <img
                    src={resolveAppAssetUrl(agenda.gambar)}
                    alt={agenda.judul}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#3E92CC] dark:text-sky-300">
                    {agenda.kategori} · {agenda.target_angkatan}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-bold text-[#0A2463] dark:text-sky-100 leading-snug">
                    {agenda.judul}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 line-clamp-3">{agenda.ringkasan}</p>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 space-y-1">
                  <p className="flex items-center gap-1.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-[#0A2463] dark:text-sky-300 shrink-0" />
                    <span>{agenda.tanggal_acara}</span>
                  </p>
                  <p className="truncate">{agenda.waktu_lokasi}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Closing Tracer Study Invitation Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0A2463] dark:bg-slate-900 border border-[#0A2463] dark:border-slate-800 rounded-2xl p-6 sm:p-8 lg:p-10 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#F4B400]">
              Partisipasi Alumni Lintas Angkatan
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold leading-snug">
              Sudahkah data studi dan karier Anda tercatat di {appName}?
            </h2>
            <p className="text-sm text-sky-100/90 leading-relaxed">
              Pembaruan data mandiri menggunakan fitur <strong>Cek Status &amp; Muat Data</strong>{' '}
              memastikan profil Anda selalu mutakhir tanpa duplikasi data serta memperkuat jejaring mentoring bagi adik kelas di seluruh unit Tarakanita.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('tracer')}
              className="min-h-[44px] px-6 py-3 rounded-xl bg-[#F4B400] hover:bg-[#DDA300] text-[#0A2463] font-semibold text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
            >
              <span>Mulai Isi Tracer Study</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('panduan')}
              className="min-h-[44px] px-5 py-3 rounded-xl border border-white/25 hover:bg-white/10 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
            >
              <BookOpen className="w-4 h-4 text-sky-300" />
              <span>Buku Panduan</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
