import { ArrowRight, Calendar, GraduationCap, MapPin, Shield, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AlumniRecord, AppView, InfoReuni } from '../types/alumni';
import { TarkiLogo } from './TarkiLogo';

interface BerandaViewProps {
  alumni: AlumniRecord[];
  infoReuni: InfoReuni[];
  onNavigate: (view: AppView) => void;
  onSelectAlumni: (record: AlumniRecord) => void;
}

export function BerandaView({
  alumni,
  infoReuni,
  onNavigate,
  onSelectAlumni,
}: BerandaViewProps) {
  const [heroImgError, setHeroImgError] = useState(false);

  const stats = useMemo(() => {
    const total = alumni.length;
    const angkatanSet = new Set(alumni.map((a) => a.angkatan));
    const unitSet = new Set(alumni.map((a) => a.unit_sekolah).filter(Boolean));
    const studiCount = alumni.filter((a) => a.status_studi !== 'Tidak Kuliah').length;
    const karierCount = alumni.filter(
      (a) => a.status_aktivitas === 'Bekerja' || a.status_aktivitas === 'Wirausaha'
    ).length;

    const cityFreq = new Map<string, number>();
    alumni.forEach((a) => {
      if (a.kota_domisili) {
        cityFreq.set(a.kota_domisili, (cityFreq.get(a.kota_domisili) || 0) + 1);
      }
    });
    const topCity =
      Array.from(cityFreq.entries()).sort((a, b) => b[1] - a[1])[0] || ['Tangerang', 0];

    const studiPct = total ? Math.round((studiCount / total) * 100) : 0;
    const karierPct = total ? Math.round((karierCount / total) * 100) : 0;
    const mentorCount = alumni.filter((a) => a.bersedia_mentor === 'Ya').length;

    return {
      total,
      angkatanCount: angkatanSet.size,
      unitCount: unitSet.size,
      studiPct,
      karierPct,
      topCityName: topCity[0],
      topCityCount: topCity[1],
      mentorCount,
    };
  }, [alumni]);

  const spotlightAlumni = alumni.slice(0, 3);
  const upcomingAgenda = infoReuni.slice(0, 3);

  return (
    <div className="space-y-12 md:space-y-16">
      {/* Hero Section */}
      <section className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="flex items-center gap-3">
                <TarkiLogo size={38} className="shrink-0" />
                <p className="text-xs sm:text-sm font-medium text-[#3E92CC] dark:text-sky-300">
                  Seluruh Sekolah Yayasan Tarakanita · Angkatan 1 s.d. Terbaru
                </p>
              </div>
              <h1
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#0A2463] dark:text-sky-100 leading-[1.12]"
                style={{ textWrap: 'balance' }}
              >
                Jejaring Persaudaraan &amp; Jejak Karya Alumni Lintas Sekolah Tarakanita
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                Bank data resmi dan portal Tracer Study Yayasan Tarakanita untuk seluruh unit
                sekolah (Citra Raya, Jakarta, Gading Serpong, Yogyakarta, Magelang, hingga Surabaya)
                guna menjaga persaudaraan serta memetakan studi lanjut dan karier alumni.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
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
                  className="min-h-[44px] px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-[#0A2463] dark:text-sky-100 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Users className="w-4 h-4 text-[#3E92CC]" />
                  <span>Jelajahi Direktori Alumni</span>
                </button>
              </div>
            </div>

            {/* Right Visual Column */}
            <div className="lg:col-span-6">
              <div className="relative h-64 sm:h-80 lg:h-full min-h-[280px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/hero_tarakanita_campus_1796718381736.jpg"
                    alt="Lingkungan Kampus Sekolah Tarakanita"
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
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A2463]/75 via-[#0A2463]/15 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <p className="text-xs text-slate-200">Komunitas Alumni Yayasan Tarakanita</p>
                  <p className="font-display text-base sm:text-lg font-semibold">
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
                {stats.mentorCount} alumni siap jadi mentor karier
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Unit Sekolah &amp; Angkatan</p>
              <p className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#0A2463] dark:text-sky-100 tabular-nums">
                {stats.unitCount} Unit · {stats.angkatanCount} Akt
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">Seluruh jaringan sekolah Tarakanita</p>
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
            return (
              <article
                key={item.id_alumni}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-[#3E92CC] dark:hover:border-sky-500 transition-colors"
              >
                <div>
                  <p className="text-xs font-semibold text-[#3E92CC] dark:text-sky-300">
                    {item.unit_sekolah}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                    Angkatan {item.angkatan} · Lulus {item.tahun_lulus} · {item.jurusan_sma}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectAlumni(item)}
                    className="mt-2 text-left font-display text-lg font-bold text-[#0A2463] dark:text-sky-100 hover:text-[#3E92CC] dark:hover:text-sky-300 transition-colors cursor-pointer"
                  >
                    {item.nama_lengkap}
                  </button>
                  <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-200">
                    {item.jabatan_posisi || item.status_aktivitas}
                    {item.nama_perusahaan ? ` · ${item.nama_perusahaan}` : ''}
                  </p>
                  {item.nama_kampus && (
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      {item.status_studi} · {item.nama_kampus}
                    </p>
                  )}
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#3E92CC] shrink-0" />
                    <span>
                      {item.kota_domisili}, {item.negara_domisili}
                    </span>
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Shield className="w-3.5 h-3.5 text-slate-400 shrink-0" />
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
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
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
            <span>Semua agenda</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {upcomingAgenda.map((agenda) => (
            <article
              key={agenda.info_id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col"
            >
              {agenda.gambar && (
                <div className="aspect-[4/3] w-full bg-slate-100 dark:bg-slate-800 overflow-hidden border-b border-slate-100 dark:border-slate-800">
                  <img
                    src={agenda.gambar}
                    alt={agenda.judul}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-[#3E92CC] dark:text-sky-300">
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
    </div>
  );
}
