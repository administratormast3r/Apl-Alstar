import { BarChart3, Building2, GraduationCap } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../context/ThemeContext';
import { ANGKATAN_LIST, TARAKANITA_SCHOOL_UNITS } from '../data/seedData';
import { AlumniRecord } from '../types/alumni';

interface AlumniDistributionChartsProps {
  alumni: AlumniRecord[];
  onSelectUnit?: (unit: string) => void;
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
}

interface TooltipPayloadItem {
  payload?: ChartPoint;
}

function CustomDistributionTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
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

export function AlumniDistributionCharts({
  alumni,
  onSelectUnit,
  compact = false,
  scopeNote,
  hideEmptyUnitsToggle = false,
}: AlumniDistributionChartsProps) {
  const { isDark } = useTheme();
  const [showAllUnits, setShowAllUnits] = useState(false);

  const tahunLulusMap = useMemo(() => {
    const map = new Map<number, number>();
    ANGKATAN_LIST.forEach((item) => map.set(item.angkatan, item.tahunLulus));
    return map;
  }, []);

  const angkatanData = useMemo<ChartPoint[]>(() => {
    const map = new Map<number, ChartPoint>();

    alumni.forEach((item) => {
      const akt = Number(item.angkatan) || 0;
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
      }
    });

    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([, val]) => val);
  }, [alumni, tahunLulusMap]);

  const { activeUnitData, allUnitData } = useMemo(() => {
    const map = new Map<string, ChartPoint>();

    TARAKANITA_SCHOOL_UNITS.forEach((unit) => {
      map.set(unit, {
        key: unit,
        label: unit,
        fullLabel: unit,
        total: 0,
        terverifikasi: 0,
        menunggu: 0,
        studiLanjut: 0,
        karier: 0,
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
  }, [alumni]);

  const displayedUnitData = hideEmptyUnitsToggle
    ? activeUnitData
    : showAllUnits || activeUnitData.length === 0
      ? allUnitData
      : activeUnitData;

  const gridStroke = isDark ? '#1E293B' : '#E2E8F0';
  const tickColor = isDark ? '#CBD5E1' : '#475569';
  const verifiedFill = isDark ? '#3E92CC' : '#0A2463';
  const pendingFill = '#F4B400';

  const angkatanChartHeight = compact ? 270 : 310;
  const unitChartHeight = Math.max(
    compact ? 270 : 310,
    displayedUnitData.length * (compact ? 32 : 34)
  );

  return (
    <div className="space-y-5">
      {!compact && (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#3E92CC] dark:text-sky-300 flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Visualisasi Persebaran Alumni</span>
            </p>
            <h2 className="font-display text-2xl font-bold text-[#0A2463] dark:text-sky-100 mt-0.5">
              Grafik Persebaran per Angkatan &amp; Unit Sekolah
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              {scopeNote ||
                'Pemetaan interaktif jumlah alumni terdata dan terverifikasi berdasarkan angkatan kelulusan serta 13 unit sekolah Yayasan Tarakanita.'}
            </p>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
            Total cakupan grafik: <strong className="text-[#0A2463] dark:text-sky-100">{alumni.length}</strong> alumni ·{' '}
            <strong className="text-[#0A2463] dark:text-sky-100">{angkatanData.length}</strong> angkatan ·{' '}
            <strong className="text-[#0A2463] dark:text-sky-100">{activeUnitData.length}</strong> unit terisi
          </div>
        </div>
      )}

      {alumni.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          Belum ada data alumni untuk ditampilkan pada grafik persebaran.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Chart 1: Persebaran Berdasarkan Angkatan */}
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col">
            <div className="flex items-start justify-between gap-3 mb-4">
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
                  </p>
                </div>
              </div>
            </div>

            <div className="w-full flex-1" style={{ height: angkatanChartHeight }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={angkatanData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 8 }}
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
                  <Bar
                    dataKey="terverifikasi"
                    name="Terverifikasi"
                    stackId="angkatan"
                    fill={verifiedFill}
                    radius={[0, 0, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    dataKey="menunggu"
                    name="Menunggu Verifikasi"
                    stackId="angkatan"
                    fill={pendingFill}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Persebaran Berdasarkan Unit Sekolah */}
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col">
            <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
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
                  </p>
                </div>
              </div>

              {!hideEmptyUnitsToggle &&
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
            </div>

            <div className="w-full flex-1" style={{ height: unitChartHeight }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={displayedUnitData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
                  onClick={(state) => {
                    if (
                      onSelectUnit &&
                      state &&
                      typeof state.activeLabel === 'string' &&
                      state.activeLabel
                    ) {
                      onSelectUnit(state.activeLabel);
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
                    width={168}
                    tick={{ fill: tickColor, fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val: string) =>
                      val.length > 25 ? `${val.slice(0, 23)}…` : val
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
                  />
                  <Bar
                    dataKey="menunggu"
                    name="Menunggu Verifikasi"
                    stackId="unit"
                    fill={pendingFill}
                    radius={[0, 4, 4, 0]}
                    barSize={18}
                    className={onSelectUnit ? 'cursor-pointer' : undefined}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
