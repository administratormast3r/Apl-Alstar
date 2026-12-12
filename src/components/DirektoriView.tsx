import {
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Layers,
  LayoutGrid,
  MapPin,
  Search,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ANGKATAN_LIST } from '../data/seedData';
import {
  adminSaveSettingsPatch,
  getAllSchoolUnits,
  getDirektoriGroupByUnit,
  setDirektoriGroupByUnit,
} from '../services/alumniService';
import { AlumniRecord } from '../types/alumni';

interface DirektoriViewProps {
  alumni: AlumniRecord[];
  onSelectAlumni: (record: AlumniRecord) => void;
  initialUnitFilter?: string;
  initialAngkatanFilter?: string;
  initialIndustriFilter?: string;
}

export function DirektoriView({
  alumni,
  onSelectAlumni,
  initialUnitFilter,
  initialAngkatanFilter,
  initialIndustriFilter,
}: DirektoriViewProps) {
  const [search, setSearch] = useState('');
  const [filterSekolah, setFilterSekolah] = useState<string>(initialUnitFilter || 'ALL');
  const [filterAngkatan, setFilterAngkatan] = useState<string>(initialAngkatanFilter || 'ALL');
  const [filterJurusan, setFilterJurusan] = useState<string>('ALL');
  const [filterKota, setFilterKota] = useState<string>('ALL');
  const [filterIndustri, setFilterIndustri] = useState<string>(initialIndustriFilter || 'ALL');
  const [filterStatus, setFilterStatus] = useState<string>('Terverifikasi');
  const [groupByUnit, setGroupByUnit] = useState<boolean>(() => getDirektoriGroupByUnit());
  const [schoolsRevision, setSchoolsRevision] = useState(0);

  useEffect(() => {
    const syncSchools = () => setSchoolsRevision((v) => v + 1);
    window.addEventListener('alstar-schools-changed', syncSchools);
    return () => window.removeEventListener('alstar-schools-changed', syncSchools);
  }, []);

  useEffect(() => {
    if (initialUnitFilter !== undefined) {
      setFilterSekolah(initialUnitFilter || 'ALL');
    }
  }, [initialUnitFilter]);

  useEffect(() => {
    if (initialAngkatanFilter !== undefined) {
      setFilterAngkatan(initialAngkatanFilter || 'ALL');
    }
  }, [initialAngkatanFilter]);

  useEffect(() => {
    if (initialIndustriFilter !== undefined) {
      setFilterIndustri(initialIndustriFilter || 'ALL');
    }
  }, [initialIndustriFilter]);

  useEffect(() => {
    const handleSettingsSync = (ev: Event) => {
      const detail = (ev as CustomEvent<{ grouped?: boolean }>).detail;
      if (detail && typeof detail.grouped === 'boolean') {
        setGroupByUnit(detail.grouped);
      } else {
        setGroupByUnit(getDirektoriGroupByUnit());
      }
    };
    window.addEventListener('alstar-settings-sync', handleSettingsSync);
    window.addEventListener('jejak-tarki-settings-sync', handleSettingsSync);
    return () => {
      window.removeEventListener('alstar-settings-sync', handleSettingsSync);
      window.removeEventListener('jejak-tarki-settings-sync', handleSettingsSync);
    };
  }, []);

  const handleChangeGroupByUnit = (grouped: boolean) => {
    setGroupByUnit(grouped);
    setDirektoriGroupByUnit(grouped, false);
    void adminSaveSettingsPatch({ default_direktori_view: grouped ? 'grouped' : 'list' });
  };

  const sekolahOptions = useMemo(() => {
    void schoolsRevision;
    return getAllSchoolUnits(alumni);
  }, [alumni, schoolsRevision]);

  const unitCountsAll = useMemo(() => {
    const map: Record<string, number> = {};
    alumni.forEach((a) => {
      if (filterStatus !== 'ALL' && a.status_verifikasi !== filterStatus) return;
      const unit = a.unit_sekolah || 'SMA Tarakanita Citra Raya';
      map[unit] = (map[unit] || 0) + 1;
    });
    return map;
  }, [alumni, filterStatus]);

  const kotaOptions = useMemo(
    () => Array.from(new Set(alumni.map((a) => a.kota_domisili).filter(Boolean))).sort(),
    [alumni]
  );

  const industriOptions = useMemo(
    () => Array.from(new Set(alumni.map((a) => a.bidang_industri).filter(Boolean))).sort(),
    [alumni]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return alumni.filter((a) => {
      if (filterStatus !== 'ALL' && a.status_verifikasi !== filterStatus) return false;
      if (filterSekolah !== 'ALL' && (a.unit_sekolah || 'SMA Tarakanita Citra Raya') !== filterSekolah) return false;
      if (filterAngkatan !== 'ALL' && String(a.angkatan) !== filterAngkatan) return false;
      if (filterJurusan !== 'ALL' && a.jurusan_sma !== filterJurusan) return false;
      if (filterKota !== 'ALL' && a.kota_domisili !== filterKota) return false;
      if (filterIndustri !== 'ALL' && a.bidang_industri !== filterIndustri) return false;
      if (!q) return true;
      const haystack = [
        a.unit_sekolah,
        a.nama_lengkap,
        a.nama_panggilan,
        a.nama_kampus,
        a.fakultas_prodi,
        a.nama_perusahaan,
        a.jabatan_posisi,
        a.bidang_industri,
        a.kota_domisili,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [alumni, search, filterSekolah, filterAngkatan, filterJurusan, filterKota, filterIndustri, filterStatus]);

  const groupedByUnit = useMemo(() => {
    const groups = new Map<string, AlumniRecord[]>();
    filtered.forEach((item) => {
      const unit = item.unit_sekolah || 'SMA Tarakanita Citra Raya';
      const arr = groups.get(unit) || [];
      arr.push(item);
      groups.set(unit, arr);
    });

    const orderedUnits: { unit: string; records: AlumniRecord[] }[] = [];
    sekolahOptions.forEach((unit) => {
      const records = groups.get(unit);
      if (records && records.length > 0) {
        orderedUnits.push({ unit, records });
        groups.delete(unit);
      }
    });
    groups.forEach((records, unit) => {
      orderedUnits.push({ unit, records });
    });
    return orderedUnits;
  }, [filtered, sekolahOptions]);

  const hasFilters =
    search !== '' ||
    filterStatus !== 'Terverifikasi' ||
    filterSekolah !== 'ALL' ||
    filterAngkatan !== 'ALL' ||
    filterJurusan !== 'ALL' ||
    filterKota !== 'ALL' ||
    filterIndustri !== 'ALL';

  const resetFilters = () => {
    setSearch('');
    setFilterStatus('Terverifikasi');
    setFilterSekolah('ALL');
    setFilterAngkatan('ALL');
    setFilterJurusan('ALL');
    setFilterKota('ALL');
    setFilterIndustri('ALL');
  };

  const renderAlumniCard = (item: AlumniRecord) => {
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
          <div className="flex items-start gap-3.5">
            {item.foto_url ? (
              <img
                src={item.foto_url}
                alt={item.nama_lengkap}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 font-display font-semibold text-sm flex items-center justify-center shrink-0">
                {initials}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <p className="text-[11px] font-semibold text-[#3E92CC] dark:text-sky-300 line-clamp-1">
                  {item.unit_sekolah}
                </p>
                {item.status_verifikasi === 'Terverifikasi' ? (
                  <span className="text-[10px] font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 px-1.5 py-0.5 rounded inline-flex items-center gap-1 shrink-0">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    <span>Terverifikasi</span>
                  </span>
                ) : (
                  <span className="text-[10px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 px-1.5 py-0.5 rounded inline-flex items-center gap-1 shrink-0">
                    <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                    <span>Belum Terverifikasi</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                Angkatan {item.angkatan} · {item.tahun_lulus} · {item.jurusan_sma}
              </p>
              <button
                type="button"
                onClick={() => onSelectAlumni(item)}
                className="mt-1 text-left font-display text-base font-bold text-[#0A2463] dark:text-sky-100 hover:text-[#3E92CC] dark:hover:text-sky-300 transition-colors line-clamp-1 cursor-pointer"
              >
                {item.nama_lengkap}
              </button>
              {item.nama_panggilan && (
                <p className="text-xs text-slate-500 dark:text-slate-400">Sapaan: Kak {item.nama_panggilan}</p>
              )}
            </div>
          </div>

          <div className="mt-4 space-y-1.5 text-sm">
            <p className="font-medium text-slate-800 dark:text-slate-200">
              {item.jabatan_posisi || item.status_aktivitas}
              {item.nama_perusahaan ? ` · ${item.nama_perusahaan}` : ''}
            </p>
            {item.bidang_industri && (
              <p className="text-xs text-slate-500 dark:text-slate-400">Bidang: {item.bidang_industri}</p>
            )}
            {item.nama_kampus && (
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {item.status_studi} · {item.nama_kampus}
                {item.fakultas_prodi ? ` (${item.fakultas_prodi})` : ''}
              </p>
            )}
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 pt-1">
              <MapPin className="w-3.5 h-3.5 text-[#3E92CC] shrink-0" />
              <span>
                {item.kota_domisili}, {item.negara_domisili}
              </span>
            </p>
            {item.bersedia_mentor === 'Ya' && (
              <p className="text-xs font-medium text-[#0A2463] dark:text-sky-200">
                Bersedia menjadi mentor karier adik kelas
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1.5">
              <Shield className="w-3 h-3 text-[#3E92CC] shrink-0" />
              <span>Kontak dilindungi</span>
            </span>

            {item.linkedin_url && (
              <a
                href={item.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`LinkedIn ${item.nama_lengkap}`}
                className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#3E92CC] text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 transition-colors"
              >
                <span>LinkedIn</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelectAlumni(item)}
            className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
          >
            Profil Lengkap
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0A2463] dark:text-sky-100">
            Direktori Jejaring Alumni
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Temukan teman seangkatan, kakak/adik kelas, maupun jejaring profesional seluruh
            Sekolah Yayasan Tarakanita terkelompok berdasarkan unit sekolah asal.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => handleChangeGroupByUnit(true)}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                groupByUnit
                  ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0A2463]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Kelompok Unit Sekolah</span>
            </button>
            <button
              type="button"
              onClick={() => handleChangeGroupByUnit(false)}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                !groupByUnit
                  ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#0A2463]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid Gabungan</span>
            </button>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 tabular-nums">
            Menampilkan <strong className="text-[#0A2463] dark:text-sky-100">{filtered.length}</strong> dari{' '}
            <strong className="text-[#0A2463] dark:text-sky-100">{alumni.length}</strong> alumni
          </p>
        </div>
      </div>

      {/* Kebijakan Privasi Alumni */}
      <div className="bg-sky-50/80 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70 rounded-xl px-4 py-3 text-xs text-sky-900 dark:text-sky-100 flex items-center gap-2.5">
        <ShieldCheck className="w-4 h-4 text-[#3E92CC] shrink-0" />
        <span>
          <strong>Kebijakan Perlindungan Privasi:</strong> Nomor telepon/WhatsApp, alamat rumah lengkap, email, dan tanggal lahir alumni tidak ditampilkan di publik demi keamanan dan privasi. Seluruh data kontak lengkap tersimpan rahasia dan hanya dapat diakses oleh Admin Sekolah.
        </span>
      </div>

      {/* Search & Multi-Filter Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama alumni, sekolah Tarakanita, perguruan tinggi, perusahaan, atau kota..."
            className="w-full min-h-[44px] pl-10 pr-4 py-2.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC] focus:bg-white dark:focus:bg-slate-800 transition-colors"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div>
            <label htmlFor="dir-sekolah" className="block text-xs font-semibold text-[#0A2463] dark:text-sky-200 mb-1">
              Pilih Unit Sekolah
            </label>
            <select
              id="dir-sekolah"
              value={filterSekolah}
              onChange={(e) => setFilterSekolah(e.target.value)}
              className="w-full min-h-[42px] px-3 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-[#3E92CC] dark:border-sky-600 rounded-xl focus:outline-none focus:border-[#0A2463] font-medium"
            >
              <option value="ALL">Semua Unit Sekolah ({alumni.filter((a) => filterStatus === 'ALL' || a.status_verifikasi === filterStatus).length})</option>
              {sekolahOptions.map((sek) => (
                <option key={sek} value={sek}>
                  {sek} ({unitCountsAll[sek] || 0})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="dir-status" className="block text-xs font-semibold text-[#0A2463] dark:text-sky-200 mb-1">
              Status Konfirmasi
            </label>
            <select
              id="dir-status"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full min-h-[42px] px-3 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC] font-medium"
            >
              <option value="Terverifikasi">Terverifikasi</option>
              <option value="ALL">Semua Data Alumni</option>
              <option value="Menunggu Verifikasi">Belum Terverifikasi</option>
            </select>
          </div>

          <div>
            <label htmlFor="dir-angkatan" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Angkatan Lulus
            </label>
            <select
              id="dir-angkatan"
              value={filterAngkatan}
              onChange={(e) => setFilterAngkatan(e.target.value)}
              className="w-full min-h-[42px] px-3 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
            >
              <option value="ALL">Semua Angkatan (1–22)</option>
              {ANGKATAN_LIST.map((item) => (
                <option key={item.angkatan} value={String(item.angkatan)}>
                  Angkatan {item.angkatan} ({item.tahunLulus})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="dir-jurusan" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Jurusan / Peminatan
            </label>
            <select
              id="dir-jurusan"
              value={filterJurusan}
              onChange={(e) => setFilterJurusan(e.target.value)}
              className="w-full min-h-[42px] px-3 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
            >
              <option value="ALL">Semua Jurusan</option>
              <option value="IPA">IPA</option>
              <option value="IPS">IPS</option>
              <option value="Bahasa">Bahasa</option>
              <option value="Kurikulum Merdeka">Kurikulum Merdeka</option>
            </select>
          </div>

          <div>
            <label htmlFor="dir-kota" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Kota Domisili
            </label>
            <select
              id="dir-kota"
              value={filterKota}
              onChange={(e) => setFilterKota(e.target.value)}
              className="w-full min-h-[42px] px-3 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
            >
              <option value="ALL">Semua Kota</option>
              {kotaOptions.map((kota) => (
                <option key={kota} value={kota}>
                  {kota}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="dir-industri" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Bidang Profesi / Sektor
            </label>
            <select
              id="dir-industri"
              value={filterIndustri}
              onChange={(e) => setFilterIndustri(e.target.value)}
              className="w-full min-h-[42px] px-3 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
            >
              <option value="ALL">Semua Bidang</option>
              {industriOptions.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
          </div>
        </div>

        {hasFilters && (
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter aktif diterapkan</span>
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-[#0A2463] dark:text-sky-300 hover:text-[#3E92CC] inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Atur Ulang Filter</span>
            </button>
          </div>
        )}
      </div>

      {/* Results Area */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-[#0A2463] dark:text-sky-100">
            Belum ada data alumni yang cocok
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            Coba ubah kata kunci pencarian atau reset filter unit sekolah, angkatan, kota, dan bidang profesi.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-2 min-h-[42px] px-5 py-2 rounded-xl bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 text-sm font-semibold cursor-pointer"
          >
            Tampilkan Semua Alumni
          </button>
        </div>
      ) : groupByUnit ? (
        <div className="space-y-8">
          {groupedByUnit.map((group) => (
            <section key={group.unit} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#0A2463] dark:bg-sky-900/70 text-white flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4 text-[#F4B400]" />
                  </div>
                  <div>
                    <h2 className="font-display text-base sm:text-lg font-bold text-[#0A2463] dark:text-sky-100">
                      {group.unit}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {group.records.length} alumni terdaftar pada kelompok unit ini
                    </p>
                  </div>
                </div>

                {filterSekolah === 'ALL' ? (
                  <button
                    type="button"
                    onClick={() => setFilterSekolah(group.unit)}
                    className="text-xs font-semibold text-[#0A2463] dark:text-sky-300 hover:text-[#3E92CC] underline cursor-pointer"
                  >
                    Fokus unit ini saja
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setFilterSekolah('ALL')}
                    className="text-xs font-semibold text-[#3E92CC] hover:text-[#0A2463] dark:hover:text-sky-200 underline cursor-pointer"
                  >
                    Tampilkan semua unit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {group.records.map((item) => renderAlumniCard(item))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => renderAlumniCard(item))}
        </div>
      )}
    </div>
  );
}
