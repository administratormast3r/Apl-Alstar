import {
  BarChart3,
  Briefcase,
  Building2,
  GraduationCap,
  Maximize2,
  Minimize2,
  PieChart as PieChartIcon,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../context/ThemeContext';
import { ANGKATAN_LIST } from '../data/seedData';
import {
  ChartPanelKey,
  ChartsMinimizedMap,
  adminSaveSettingsPatch,
  getAllSchoolUnits,
  getChartsMinimizedLocal,
  setChartsMinimizedLocal,
} from '../services/alumniService';
import { AlumniRecord, StatusAktivitas } from '../types/alumni';

interface AlumniDistributionChartsProps {
  alumni: AlumniRecord[];
  onSelectAngkatan?: (angkatan: number) => void;
  onSelectUnit?: (unit: string) => void;
  onSelectBidang?: (bidang: string) => void;
  compact?: boolean;
  scopeNote?: string;
  hideEmptyUnitsToggle?: boolean;
}

interface ChartPoint {
  key: string;
  label: string;
  fullLabel: string;
  total: number;
  terverifikasi: number;
  menunggu: number;
  studiLanjut: number;
  karier: number;
  nonKarier: number;
}

interface BidangPoint {
  key: string;
  label: string;
  fullLabel: string;
  total: number;
  bekerja: number;
  wirausaha: number;
  studiLainnya: number;
  terverifikasi: number;
  pct: number;
  isFallback: boolean;
}

interface ActivitySlice {
  name: StatusAktivitas | string;
  value: number;
  pct: number;
  color: string;
}

interface TooltipPayloadItem<T> {
  payload?: T;
}

function CustomDistributionTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem<ChartPoint>[];
}) {
  if (!active || !payload || payload.length === 0 || !payload[0]?.payload) {
    return null;
  }
  const d = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 shadow-lg text-xs space-y-1 max-w-[260px]">
      <p className="font-display font-bold text-[#0A2463] dark:text-sky-100 leading-snug">
        {d.fullLabel}
      </p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 pt-1 text-slate-600 dark:text-slate-300 tabular-nums">
        <span>Total Alumni</span>
        <span className="text-right font-bold text-[#0A2463] dark:text-sky-100">{d.total}</span>
        <span>Terverifikasi</span>
        <span className="text-right font-semibold text-[#3E92CC]">{d.terverifikasi}</span>
        <span>Menunggu Verifikasi</span>
        <span className="text-right font-semibold text-amber-600 dark:text-amber-400">
          {d.menunggu}
        </span>
        <span>Studi Lanjut</span>
        <span className="text-right font-medium">{d.studiLanjut}</span>
        <span>Bekerja / Usaha</span>
        <span className="text-right font-medium">{d.karier}</span>
      </div>
    </div>
  );
}

function CustomBidangTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem<BidangPoint>[];
}) {
  if (!active || !payload || payload.length === 0 || !payload[0]?.payload) {
    return null;
  }
  const d = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 shadow-lg text-xs space-y-1 max-w-[270px]">
      <p className="font-display font-bold text-[#0A2463] dark:text-sky-100 leading-snug">
        {d.fullLabel}
      </p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 pt-1 text-slate-600 dark:text-slate-300 tabular-nums">
        <span>Total Alumni</span>
        <span className="text-right font-bold text-[#0A2463] dark:text-sky-100">
          {d.total} ({d.pct}%)
        </span>
        <span>Bekerja</span>
        <span className="text-right font-semibold text-[#3E92CC]">{d.bekerja}</span>
        <span>Wirausaha</span>
        <span className="text-right font-semibold text-amber-600 dark:text-amber-400">
          {d.wirausaha}
        </span>
        <span>Studi / Lainnya</span>
        <span className="text-right font-medium text-emerald-600 dark:text-emerald-400">
          {d.studiLainnya}
        </span>
        <span>Terverifikasi</span>
        <span className="text-right font-medium">{d.terverifikasi}</span>
      </div>
    </div>
  );
}

function CustomActivityTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem<ActivitySlice>[];
}) {
  if (!active || !payload || payload.length === 0 || !payload[0]?.payload) {
    return null;
  }
  const d = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 shadow-lg text-xs">
      <p className="font-display font-bold text-[#0A2463] dark:text-sky-100">{d.name}</p>
      <p className="text-slate-600 dark:text-slate-300 tabular-nums mt-0.5">
        <strong className="text-[#0A2463] dark:text-sky-100">{d.value}</strong> alumni ({d.pct}%)
      </p>
    </div>
  );
}

export function AlumniDistributionCharts({
  alumni,
  onSelectAngkatan,
  onSelectUnit,
  onSelectBidang,
  compact = false,
  scopeNote,
  hideEmptyUnitsToggle = false,
}: AlumniDistributionChartsProps) {
  const { isDark } = useTheme();
  const [showAllUnits, setShowAllUnits] = useState(false);
  const [showAllBidang, setShowAllBidang] = useState(false);
  const [angkatanMode, setAngkatanMode] = useState<'verifikasi' | 'karier'>('verifikasi');
  const [schoolsRevision, setSchoolsRevision] = useState(0);
  const [chartsMinimized, setChartsMinimized] = useState<ChartsMinimizedMap>(() =>
    getChartsMinimizedLocal()
  );

  useEffect(() => {
    const syncSchools = () => setSchoolsRevision((v) => v + 1);
    const syncCharts = () => setChartsMinimized(getChartsMinimizedLocal());
    window.addEventListener('alstar-schools-changed', syncSchools);
    window.addEventListener('alstar-charts-minimized-sync', syncCharts);
    window.addEventListener('alstar-connection-changed', syncCharts);
    return () => {
      window.removeEventListener('alstar-schools-changed', syncSchools);
      window.removeEventListener('alstar-charts-minimized-sync', syncCharts);
      window.removeEventListener('alstar-connection-changed', syncCharts);
    };
  }, []);

  const schoolUnits = useMemo(() => {
    void schoolsRevision;
    return getAllSchoolUnits(alumni);
  }, [alumni, schoolsRevision]);

  const allMinimized = useMemo(
    () =>
      chartsMinimized.angkatan &&
      chartsMinimized.unit &&
      chartsMinimized.bidang &&
      chartsMinimized.aktivitas,
    [chartsMinimized]
  );

  const toggleChartMinimized = (key: ChartPanelKey) => {
    const updated = setChartsMinimizedLocal({ [key]: !chartsMinimized[key] });
    setChartsMinimized(updated);
    void adminSaveSettingsPatch({ charts_minimized: JSON.stringify(updated) });
  };

  const toggleAllChartsMinimized = () => {
    const target = !allMinimized;
    const updated = setChartsMinimizedLocal({
      angkatan: target,
      unit: target,
      bidang: target,
      aktivitas: target,
    });
    setChartsMinimized(updated);
    void adminSaveSettingsPatch({ charts_minimized: JSON.stringify(updated) });
  };

  const tahunLulusMap = useMemo(() => {
    const map = new Map<number, number>();
    ANGKATAN_LIST.forEach((item) => map.set(item.angkatan, item.tahunLulus));
    return map;
  }, []);

  const angkatanData = useMemo<ChartPoint[]>(() => {
    const map = new Map<number, ChartPoint>();

    alumni.forEach((item) => {
      const akt = Number(String(item.angkatan ?? '').replace(/[^0-9]/g, '')) || 0;
      if (!akt) return;
      let entry = map.get(akt);
      if (!entry) {
        const tahun = item.tahun_lulus || tahunLulusMap.get(akt);
        entry = {
          key: String(akt),
          label: `Akt ${akt}`,
          fullLabel: tahun ? `Angkatan ${akt} (Lulus ${tahun})` : `Angkatan ${akt}`,
          total: 0,
          terverifikasi: 0,
          menunggu: 0,
          studiLanjut: 0,
          karier: 0,
          nonKarier: 0,
        };
        map.set(akt, entry);
      }
      entry.total += 1;
      if (item.status_verifikasi === 'Terverifikasi') {
        entry.terverifikasi += 1;
      } else {
        entry.menunggu += 1;
      }
      if (item.status_studi && item.status_studi !== 'Tidak Kuliah') {
        entry.studiLanjut += 1;
      }
      if (item.status_aktivitas === 'Bekerja' || item.status_aktivitas === 'Wirausaha') {
        entry.karier += 1;
      } else {
        entry.nonKarier += 1;
      }
    });

    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([, val]) => val);
  }, [alumni, tahunLulusMap]);

  const { activeUnitData, allUnitData } = useMemo(() => {
    const map = new Map<string, ChartPoint>();

    schoolUnits.forEach((unit) => {
      map.set(unit, {
        key: unit,
        label: unit,
        fullLabel: unit,
        total: 0,
        terverifikasi: 0,
        menunggu: 0,
        studiLanjut: 0,
        karier: 0,
        nonKarier: 0,
      });
    });

    alumni.forEach((item) => {
      const unit = (item.unit_sekolah || 'SMA Tarakanita Citra Raya').trim();
      let entry = map.get(unit);
      if (!entry) {
        entry = {
          key: unit,
          label: unit,
          fullLabel: unit,
          total: 0,
          terverifikasi: 0,
          menunggu: 0,
          studiLanjut: 0,
          karier: 0,
          nonKarier: 0,
        };
        map.set(unit, entry);
      }
      entry.total += 1;
      if (item.status_verifikasi === 'Terverifikasi') {
        entry.terverifikasi += 1;
      } else {
        entry.menunggu += 1;
      }
      if (item.status_studi && item.status_studi !== 'Tidak Kuliah') {
        entry.studiLanjut += 1;
      }
      if (item.status_aktivitas === 'Bekerja' || item.status_aktivitas === 'Wirausaha') {
        entry.karier += 1;
      } else {
        entry.nonKarier += 1;
      }
    });

    const sortedAll = Array.from(map.values()).sort((a, b) => {
      if (b.total !== a.total) return b.total - a.total;
      return a.fullLabel.localeCompare(b.fullLabel, 'id');
    });

    const activeOnly = sortedAll.filter((u) => u.total > 0);
    return {
      activeUnitData: activeOnly,
      allUnitData: sortedAll,
    };
  }, [alumni, schoolUnits]);

  const { bidangData, namedBidangCount } = useMemo(() => {
    const map = new Map<string, BidangPoint>();
    const totalAll = alumni.length || 1;

    alumni.forEach((item) => {
      const raw = String(item.bidang_industri || '').replace(/\s+/g, ' ').trim();
      const isCareerStatus =
        item.status_aktivitas === 'Bekerja' || item.status_aktivitas === 'Wirausaha';
      const isFallback = !raw;
      const label = raw
        ? raw
        : isCareerStatus
          ? 'Belum Mengisi Bidang'
          : 'Studi Lanjut / Belum Bekerja';

      let entry = map.get(label);
      if (!entry) {
        entry = {
          key: label,
          label,
          fullLabel: label,
          total: 0,
          bekerja: 0,
          wirausaha: 0,
          studiLainnya: 0,
          terverifikasi: 0,
          pct: 0,
          isFallback,
        };
        map.set(label, entry);
      }

      entry.total += 1;
      if (item.status_aktivitas === 'Bekerja') {
        entry.bekerja += 1;
      } else if (item.status_aktivitas === 'Wirausaha') {
        entry.wirausaha += 1;
      } else {
        entry.studiLainnya += 1;
      }
      if (item.status_verifikasi === 'Terverifikasi') {
        entry.terverifikasi += 1;
      }
    });

    const list = Array.from(map.values())
      .map((entry) => ({
        ...entry,
        pct: Math.round((entry.total / totalAll) * 100),
      }))
      .sort((a, b) => {
        if (a.isFallback !== b.isFallback) return a.isFallback ? 1 : -1;
        if (b.total !== a.total) return b.total - a.total;
        return a.fullLabel.localeCompare(b.fullLabel, 'id');
      });

    return {
      bidangData: list,
      namedBidangCount: list.filter((b) => !b.isFallback).length,
    };
  }, [alumni]);

  const { activitySlices, karierPercent } = useMemo(() => {
    const order: StatusAktivitas[] = [
      'Bekerja',
      'Wirausaha',
      'Studi Lanjut',
      'Mencari Kerja',
      'Ibu Rumah Tangga',
      'Pensiun',
    ];
    const colorMap: Record<string, string> = {
      Bekerja: isDark ? '#3E92CC' : '#0A2463',
      Wirausaha: '#F4B400',
      'Studi Lanjut': '#10B981',
      'Mencari Kerja': '#6366F1',
      'Ibu Rumah Tangga': '#EC4899',
      Pensiun: '#64748B',
    };

    const counts = new Map<string, number>();
    let karierTotal = 0;
    alumni.forEach((item) => {
      const act = String(item.status_aktivitas || 'Bekerja').trim() || 'Bekerja';
      counts.set(act, (counts.get(act) || 0) + 1);
      if (act === 'Bekerja' || act === 'Wirausaha') {
        karierTotal += 1;
      }
    });

    const totalAll = alumni.length || 1;
    const keys = Array.from(new Set([...order, ...Array.from(counts.keys())]));
    const slices: ActivitySlice[] = keys
      .map((name) => {
        const value = counts.get(name) || 0;
        return {
          name,
          value,
          pct: Math.round((value / totalAll) * 100),
          color: colorMap[name] || '#94A3B8',
        };
      })
      .filter((s) => s.value > 0);

    return {
      activitySlices: slices,
      karierPercent: alumni.length ? Math.round((karierTotal / alumni.length) * 100) : 0,
    };
  }, [alumni, isDark]);

  const displayedUnitData = hideEmptyUnitsToggle
    ? activeUnitData
    : showAllUnits || activeUnitData.length === 0
      ? allUnitData
      : activeUnitData;

  const displayedBidangData =
    showAllBidang || bidangData.length <= 8 ? bidangData : bidangData.slice(0, 8);

  const gridStroke = isDark ? '#1E293B' : '#E2E8F0';
  const tickColor = isDark ? '#CBD5E1' : '#475569';
  const verifiedFill = isDark ? '#3E92CC' : '#0A2463';
  const pendingFill = '#F4B400';
  const studiFill = '#10B981';

  const angkatanChartHeight = compact ? 270 : 310;
  const unitChartHeight = Math.max(
    compact ? 270 : 310,
    displayedUnitData.length * (compact ? 32 : 34)
  );
  const bidangChartHeight = Math.max(
    compact ? 250 : 280,
    displayedBidangData.length * (compact ? 34 : 36)
  );

  return (
    <div className="space-y-5">
      {!compact ? (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#3E92CC] dark:text-sky-300 flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Visualisasi Statistik Alumni (Recharts)</span>
            </p>
            <h2 className="font-display text-2xl font-bold text-[#0A2463] dark:text-sky-100 mt-0.5">
              Grafik Persebaran per Angkatan, Unit Sekolah &amp; Bidang Pekerjaan
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              {scopeNote ||
                `Pemetaan interaktif statistik alumni berdasarkan angkatan kelulusan, ${schoolUnits.length} unit sekolah Yayasan Tarakanita, sektor bidang pekerjaan, serta status aktivitas karier.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Cakupan grafik: <strong className="text-[#0A2463] dark:text-sky-100">{alumni.length}</strong> alumni ·{' '}
              <strong className="text-[#0A2463] dark:text-sky-100">{angkatanData.length}</strong> angkatan ·{' '}
              <strong className="text-[#0A2463] dark:text-sky-100">{activeUnitData.length}</strong> unit ·{' '}
              <strong className="text-[#0A2463] dark:text-sky-100">{namedBidangCount}</strong> bidang kerja
            </div>
            {alumni.length > 0 && (
              <button
                type="button"
                onClick={toggleAllChartsMinimized}
                className="min-h-[34px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#3E92CC] text-xs font-semibold text-[#0A2463] dark:text-sky-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                {allMinimized ? (
                  <>
                    <Maximize2 className="w-3.5 h-3.5 text-[#3E92CC]" />
                    <span>Tampilkan Semua Grafik</span>
                  </>
                ) : (
                  <>
                    <Minimize2 className="w-3.5 h-3.5 text-[#3E92CC]" />
                    <span>Minimize Semua Grafik</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      ) : (
        alumni.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Cakupan: <strong className="text-[#0A2463] dark:text-sky-100">{alumni.length}</strong> alumni ·{' '}
              <strong className="text-[#0A2463] dark:text-sky-100">{angkatanData.length}</strong> angkatan ·{' '}
              <strong className="text-[#0A2463] dark:text-sky-100">{activeUnitData.length}</strong> unit
            </p>
            <button
              type="button"
              onClick={toggleAllChartsMinimized}
              className="min-h-[32px] px-3 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#3E92CC] text-xs font-semibold text-[#0A2463] dark:text-sky-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              {allMinimized ? (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-[#3E92CC]" />
                  <span>Tampilkan Semua Grafik</span>
                </>
              ) : (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-[#3E92CC]" />
                  <span>Minimize Semua Grafik</span>
                </>
              )}
            </button>
          </div>
        )
      )}

      {alumni.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          Belum ada data alumni untuk ditampilkan pada grafik persebaran.
        </div>
      ) : (
        <div className="space-y-5">
          {/* Baris 1: Angkatan & Unit Sekolah */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Chart 1: Persebaran Berdasarkan Angkatan */}
            <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col">
              <div className={`flex flex-wrap items-start justify-between gap-2 ${chartsMinimized.angkatan ? '' : 'mb-4'}`}>
                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-100 dark:border-sky-800/70 flex items-center justify-center text-[#0A2463] dark:text-sky-300 shrink-0">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#0A2463] dark:text-sky-100">
                      Persebaran Alumni per Angkatan
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {angkatanData.length} angkatan terdata · urut Angkatan ke-1 hingga terbaru
                      {onSelectAngkatan ? ' · klik batang untuk menyaring' : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {!chartsMinimized.angkatan && (
                    <div
                      className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 p-0.5"
                      role="group"
                      aria-label="Mode tampilan grafik angkatan"
                    >
                      <button
                        type="button"
                        onClick={() => setAngkatanMode('verifikasi')}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                          angkatanMode === 'verifikasi'
                            ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950'
                            : 'text-slate-600 dark:text-slate-300 hover:text-[#0A2463]'
                        }`}
                      >
                        Verifikasi
                      </button>
                      <button
                        type="button"
                        onClick={() => setAngkatanMode('karier')}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                          angkatanMode === 'karier'
                            ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950'
                            : 'text-slate-600 dark:text-slate-300 hover:text-[#0A2463]'
                        }`}
                      >
                        Karier &amp; Studi
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleChartMinimized('angkatan')}
                    title={chartsMinimized.angkatan ? 'Tampilkan grafik angkatan' : 'Minimize grafik angkatan'}
                    aria-label={chartsMinimized.angkatan ? 'Tampilkan grafik angkatan' : 'Minimize grafik angkatan'}
                    className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 hover:border-[#3E92CC] text-slate-600 dark:text-slate-300 flex items-center justify-center cursor-pointer transition-colors shrink-0"
                  >
                    {chartsMinimized.angkatan ? (
                      <Maximize2 className="w-3.5 h-3.5" />
                    ) : (
                      <Minimize2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {!chartsMinimized.angkatan && (
                <div
                  className="w-full min-w-0 shrink-0"
                  style={{ width: '100%', height: `${angkatanChartHeight}px` }}
                >
                <ResponsiveContainer width="100%" height={angkatanChartHeight} minWidth={0}>
                  <BarChart
                    data={angkatanData}
                    margin={{ top: 8, right: 12, left: -12, bottom: 8 }}
                    onClick={(state) => {
                      if (!onSelectAngkatan || !state) return;
                      const lbl = state.activeLabel != null ? String(state.activeLabel) : '';
                      const idx =
                        typeof state.activeTooltipIndex === 'number'
                          ? state.activeTooltipIndex
                          : Number(state.activeTooltipIndex);
                      const matched =
                        angkatanData.find((d) => d.label === lbl || d.key === lbl) ||
                        (Number.isFinite(idx) && idx >= 0 ? angkatanData[idx] : undefined);
                      if (matched) {
                        const aktNum = Number(matched.key);
                        if (aktNum > 0) onSelectAngkatan(aktNum);
                      }
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: tickColor, fontSize: 11 }}
                      tickLine={false}
                      axisLine={{ stroke: gridStroke }}
                      interval={angkatanData.length > 12 ? 1 : 0}
                      angle={angkatanData.length > 10 ? -30 : 0}
                      textAnchor={angkatanData.length > 10 ? 'end' : 'middle'}
                      height={angkatanData.length > 10 ? 44 : 28}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: tickColor, fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      content={<CustomDistributionTooltip />}
                      cursor={{ fill: isDark ? 'rgba(56, 189, 248, 0.08)' : 'rgba(10, 36, 99, 0.05)' }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: 11, paddingTop: 6, color: tickColor }}
                    />
                    {angkatanMode === 'verifikasi' ? (
                      <>
                        <Bar
                          dataKey="terverifikasi"
                          name="Terverifikasi"
                          stackId="angkatan"
                          fill={verifiedFill}
                          radius={[0, 0, 0, 0]}
                          maxBarSize={28}
                          className={onSelectAngkatan ? 'cursor-pointer' : undefined}
                          onClick={(barItem) => {
                            const rec = (barItem as { payload?: ChartPoint })?.payload;
                            const aktNum = Number(rec?.key);
                            if (onSelectAngkatan && aktNum > 0) onSelectAngkatan(aktNum);
                          }}
                        />
                        <Bar
                          dataKey="menunggu"
                          name="Menunggu Verifikasi"
                          stackId="angkatan"
                          fill={pendingFill}
                          radius={[4, 4, 0, 0]}
                          maxBarSize={28}
                          className={onSelectAngkatan ? 'cursor-pointer' : undefined}
                          onClick={(barItem) => {
                            const rec = (barItem as { payload?: ChartPoint })?.payload;
                            const aktNum = Number(rec?.key);
                            if (onSelectAngkatan && aktNum > 0) onSelectAngkatan(aktNum);
                          }}
                        />
                      </>
                    ) : (
                      <>
                        <Bar
                          dataKey="karier"
                          name="Bekerja / Wirausaha"
                          stackId="angkatan"
                          fill={verifiedFill}
                          radius={[0, 0, 0, 0]}
                          maxBarSize={28}
                          className={onSelectAngkatan ? 'cursor-pointer' : undefined}
                          onClick={(barItem) => {
                            const rec = (barItem as { payload?: ChartPoint })?.payload;
                            const aktNum = Number(rec?.key);
                            if (onSelectAngkatan && aktNum > 0) onSelectAngkatan(aktNum);
                          }}
                        />
                        <Bar
                          dataKey="nonKarier"
                          name="Studi Lanjut / Lainnya"
                          stackId="angkatan"
                          fill={studiFill}
                          radius={[4, 4, 0, 0]}
                          maxBarSize={28}
                          className={onSelectAngkatan ? 'cursor-pointer' : undefined}
                          onClick={(barItem) => {
                            const rec = (barItem as { payload?: ChartPoint })?.payload;
                            const aktNum = Number(rec?.key);
                            if (onSelectAngkatan && aktNum > 0) onSelectAngkatan(aktNum);
                          }}
                        />
                      </>
                    )}
                  </BarChart>
                </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Chart 2: Persebaran Berdasarkan Unit Sekolah */}
            <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col">
              <div className={`flex flex-wrap items-start justify-between gap-2 ${chartsMinimized.unit ? '' : 'mb-4'}`}>
                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-100 dark:border-sky-800/70 flex items-center justify-center text-[#0A2463] dark:text-sky-300 shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#0A2463] dark:text-sky-100">
                      Persebaran Alumni per Unit Sekolah
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {hideEmptyUnitsToggle
                        ? `${activeUnitData.length} unit sekolah terisi dalam cakupan ini`
                        : `${activeUnitData.length} dari ${allUnitData.length} unit Tarakanita terisi data`}
                      {onSelectUnit ? ' · klik batang untuk menyaring' : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {!chartsMinimized.unit &&
                    !hideEmptyUnitsToggle &&
                    activeUnitData.length > 0 &&
                    activeUnitData.length < allUnitData.length && (
                      <button
                        type="button"
                        onClick={() => setShowAllUnits((v) => !v)}
                        className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#0A2463] dark:text-sky-200 hover:border-[#3E92CC] cursor-pointer transition-colors"
                      >
                        {showAllUnits
                          ? `Hanya Unit Terisi (${activeUnitData.length})`
                          : `Semua Unit (${allUnitData.length})`}
                      </button>
                    )}
                  <button
                    type="button"
                    onClick={() => toggleChartMinimized('unit')}
                    title={chartsMinimized.unit ? 'Tampilkan grafik unit sekolah' : 'Minimize grafik unit sekolah'}
                    aria-label={chartsMinimized.unit ? 'Tampilkan grafik unit sekolah' : 'Minimize grafik unit sekolah'}
                    className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 hover:border-[#3E92CC] text-slate-600 dark:text-slate-300 flex items-center justify-center cursor-pointer transition-colors shrink-0"
                  >
                    {chartsMinimized.unit ? (
                      <Maximize2 className="w-3.5 h-3.5" />
                    ) : (
                      <Minimize2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {!chartsMinimized.unit && (
                <div
                  className="w-full min-w-0 shrink-0"
                  style={{ width: '100%', height: `${unitChartHeight}px` }}
                >
                <ResponsiveContainer width="100%" height={unitChartHeight} minWidth={0}>
                  <BarChart
                    data={displayedUnitData}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
                    onClick={(state) => {
                      if (!onSelectUnit || !state) return;
                      const lbl = state.activeLabel != null ? String(state.activeLabel) : '';
                      const idx =
                        typeof state.activeTooltipIndex === 'number'
                          ? state.activeTooltipIndex
                          : Number(state.activeTooltipIndex);
                      const matched =
                        displayedUnitData.find((d) => d.label === lbl || d.fullLabel === lbl) ||
                        (Number.isFinite(idx) && idx >= 0 ? displayedUnitData[idx] : undefined);
                      if (matched?.fullLabel) {
                        onSelectUnit(matched.fullLabel);
                      }
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fill: tickColor, fontSize: 11 }}
                      tickLine={false}
                      axisLine={{ stroke: gridStroke }}
                    />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={156}
                      tick={{ fill: tickColor, fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val: string) =>
                        val.length > 24 ? `${val.slice(0, 22)}…` : val
                      }
                    />
                    <Tooltip
                      content={<CustomDistributionTooltip />}
                      cursor={{ fill: isDark ? 'rgba(56, 189, 248, 0.08)' : 'rgba(10, 36, 99, 0.05)' }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: 11, paddingTop: 6, color: tickColor }}
                    />
                    <Bar
                      dataKey="terverifikasi"
                      name="Terverifikasi"
                      stackId="unit"
                      fill={verifiedFill}
                      radius={[0, 0, 0, 0]}
                      barSize={18}
                      className={onSelectUnit ? 'cursor-pointer' : undefined}
                      onClick={(barItem) => {
                        const rec = (barItem as { payload?: ChartPoint })?.payload;
                        if (onSelectUnit && rec?.fullLabel) onSelectUnit(rec.fullLabel);
                      }}
                    />
                    <Bar
                      dataKey="menunggu"
                      name="Menunggu Verifikasi"
                      stackId="unit"
                      fill={pendingFill}
                      radius={[0, 4, 4, 0]}
                      barSize={18}
                      className={onSelectUnit ? 'cursor-pointer' : undefined}
                      onClick={(barItem) => {
                        const rec = (barItem as { payload?: ChartPoint })?.payload;
                        if (onSelectUnit && rec?.fullLabel) onSelectUnit(rec.fullLabel);
                      }}
                    />
                  </BarChart>
                </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Baris 2: Persebaran Berdasarkan Bidang Pekerjaan & Status Aktivitas Karier */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Chart 3: Persebaran Berdasarkan Bidang Pekerjaan */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col">
              <div className={`flex flex-wrap items-start justify-between gap-2 ${chartsMinimized.bidang ? '' : 'mb-4'}`}>
                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/70 flex items-center justify-center text-amber-700 dark:text-amber-300 shrink-0">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#0A2463] dark:text-sky-100">
                      Persebaran Alumni Berdasarkan Bidang Pekerjaan
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {namedBidangCount} sektor bidang industri tercatat
                      {onSelectBidang ? ' · klik batang untuk menyaring' : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {!chartsMinimized.bidang && bidangData.length > 8 && (
                    <button
                      type="button"
                      onClick={() => setShowAllBidang((v) => !v)}
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#0A2463] dark:text-sky-200 hover:border-[#3E92CC] cursor-pointer transition-colors"
                    >
                      {showAllBidang
                        ? 'Top 8 Bidang'
                        : `Semua Bidang (${bidangData.length})`}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleChartMinimized('bidang')}
                    title={chartsMinimized.bidang ? 'Tampilkan grafik bidang pekerjaan' : 'Minimize grafik bidang pekerjaan'}
                    aria-label={chartsMinimized.bidang ? 'Tampilkan grafik bidang pekerjaan' : 'Minimize grafik bidang pekerjaan'}
                    className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 hover:border-[#3E92CC] text-slate-600 dark:text-slate-300 flex items-center justify-center cursor-pointer transition-colors shrink-0"
                  >
                    {chartsMinimized.bidang ? (
                      <Maximize2 className="w-3.5 h-3.5" />
                    ) : (
                      <Minimize2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {!chartsMinimized.bidang && (
                <div
                  className="w-full min-w-0 shrink-0"
                  style={{ width: '100%', height: `${bidangChartHeight}px` }}
                >
                <ResponsiveContainer width="100%" height={bidangChartHeight} minWidth={0}>
                  <BarChart
                    data={displayedBidangData}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
                    onClick={(state) => {
                      if (!onSelectBidang || !state) return;
                      const lbl = state.activeLabel != null ? String(state.activeLabel) : '';
                      const idx =
                        typeof state.activeTooltipIndex === 'number'
                          ? state.activeTooltipIndex
                          : Number(state.activeTooltipIndex);
                      const matched =
                        displayedBidangData.find((b) => b.label === lbl || b.fullLabel === lbl) ||
                        (Number.isFinite(idx) && idx >= 0 ? displayedBidangData[idx] : undefined);
                      if (matched && !matched.isFallback) {
                        onSelectBidang(matched.fullLabel);
                      }
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fill: tickColor, fontSize: 11 }}
                      tickLine={false}
                      axisLine={{ stroke: gridStroke }}
                    />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={156}
                      tick={{ fill: tickColor, fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val: string) =>
                        val.length > 24 ? `${val.slice(0, 22)}…` : val
                      }
                    />
                    <Tooltip
                      content={<CustomBidangTooltip />}
                      cursor={{ fill: isDark ? 'rgba(56, 189, 248, 0.08)' : 'rgba(10, 36, 99, 0.05)' }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: 11, paddingTop: 6, color: tickColor }}
                    />
                    <Bar
                      dataKey="bekerja"
                      name="Bekerja"
                      stackId="bidang"
                      fill={verifiedFill}
                      barSize={18}
                      className={onSelectBidang ? 'cursor-pointer' : undefined}
                      onClick={(barItem) => {
                        const rec = (barItem as { payload?: BidangPoint })?.payload;
                        if (onSelectBidang && rec && !rec.isFallback) onSelectBidang(rec.fullLabel);
                      }}
                    />
                    <Bar
                      dataKey="wirausaha"
                      name="Wirausaha"
                      stackId="bidang"
                      fill={pendingFill}
                      barSize={18}
                      className={onSelectBidang ? 'cursor-pointer' : undefined}
                      onClick={(barItem) => {
                        const rec = (barItem as { payload?: BidangPoint })?.payload;
                        if (onSelectBidang && rec && !rec.isFallback) onSelectBidang(rec.fullLabel);
                      }}
                    />
                    <Bar
                      dataKey="studiLainnya"
                      name="Studi / Lainnya"
                      stackId="bidang"
                      fill={studiFill}
                      radius={[0, 4, 4, 0]}
                      barSize={18}
                      className={onSelectBidang ? 'cursor-pointer' : undefined}
                      onClick={(barItem) => {
                        const rec = (barItem as { payload?: BidangPoint })?.payload;
                        if (onSelectBidang && rec && !rec.isFallback) onSelectBidang(rec.fullLabel);
                      }}
                    />
                  </BarChart>
                </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Chart 4: Komposisi Status Aktivitas & Karier (Pie/Donut) */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
              <div className={`flex items-start justify-between gap-2.5 ${chartsMinimized.aktivitas ? '' : 'mb-3'}`}>
                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/70 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shrink-0">
                    <PieChartIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#0A2463] dark:text-sky-100">
                      Komposisi Status Aktivitas &amp; Karier
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {karierPercent}% alumni aktif bekerja atau berwirausaha
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleChartMinimized('aktivitas')}
                  title={chartsMinimized.aktivitas ? 'Tampilkan grafik status aktivitas' : 'Minimize grafik status aktivitas'}
                  aria-label={chartsMinimized.aktivitas ? 'Tampilkan grafik status aktivitas' : 'Minimize grafik status aktivitas'}
                  className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 hover:border-[#3E92CC] text-slate-600 dark:text-slate-300 flex items-center justify-center cursor-pointer transition-colors shrink-0"
                >
                  {chartsMinimized.aktivitas ? (
                    <Maximize2 className="w-3.5 h-3.5" />
                  ) : (
                    <Minimize2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {!chartsMinimized.aktivitas && (
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center flex-1">
                <div className="sm:col-span-6 relative h-[210px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={activitySlices}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={80}
                        paddingAngle={2}
                        stroke="none"
                      >
                        {activitySlices.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomActivityTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-display text-xl font-bold text-[#0A2463] dark:text-sky-100 tabular-nums">
                      {karierPercent}%
                    </span>
                    <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      Bekerja/Usaha
                    </span>
                  </div>
                </div>

                <div className="sm:col-span-6 space-y-2">
                  {activitySlices.map((slice) => (
                    <div
                      key={slice.name}
                      className="flex items-center justify-between gap-2 text-xs px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: slice.color }}
                        />
                        <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                          {slice.name}
                        </span>
                      </div>
                      <span className="tabular-nums font-bold text-[#0A2463] dark:text-sky-100 shrink-0">
                        {slice.value}{' '}
                        <span className="font-normal text-slate-500 dark:text-slate-400">
                          ({slice.pct}%)
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
