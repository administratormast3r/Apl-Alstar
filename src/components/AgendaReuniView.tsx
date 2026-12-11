import { Calendar, MapPin, MessageCircle, UserCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getAgendaCategories } from '../services/alumniService';
import { useBranding } from '../context/BrandingContext';
import { resolveAppAssetUrl } from '../utils/appPath';
import { InfoReuni } from '../types/alumni';

interface AgendaReuniViewProps {
  infoReuni: InfoReuni[];
}

export function AgendaReuniView({ infoReuni }: AgendaReuniViewProps) {
  const { appName } = useBranding();
  const [selectedKategori, setSelectedKategori] = useState<string>('Semua');

  const categories = useMemo(
    () => ['Semua', ...getAgendaCategories(infoReuni)],
    [infoReuni]
  );

  const activeKategori = categories.includes(selectedKategori) ? selectedKategori : 'Semua';

  const filtered = useMemo(() => {
    if (activeKategori === 'Semua') return infoReuni;
    return infoReuni.filter((item) => item.kategori === activeKategori);
  }, [infoReuni, activeKategori]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0A2463] dark:text-sky-100">
          Papan Info &amp; Agenda Reuni
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Pengumuman resmi sekolah serta agenda pertemuan yang dipublikasikan oleh Koordinator
          Alumni masing-masing sekolah.
        </p>
      </div>

      {/* Interactive Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {categories.map((kat) => (
          <button
            key={kat}
            type="button"
            onClick={() => setSelectedKategori(kat)}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeKategori === kat
                ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#0A2463] dark:hover:text-sky-200'
            }`}
          >
            {kat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <p className="font-display text-lg font-semibold text-[#0A2463] dark:text-sky-100">
            Belum ada agenda pada kategori ini
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Silakan pilih kategori lain untuk melihat pengumuman alumni.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((agenda) => {
            const waDigits = agenda.kontak_panitia.replace(/\D/g, '');
            const hasWa = waDigits.length >= 9;

            return (
              <article
                key={agenda.info_id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col"
              >
                {agenda.gambar && (
                  <div className="aspect-[16/9] w-full bg-slate-100 dark:bg-slate-800 overflow-hidden border-b border-slate-100 dark:border-slate-800">
                    <img
                      src={resolveAppAssetUrl(agenda.gambar)}
                      alt={agenda.judul}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div>
                    <p className="text-xs font-medium text-[#3E92CC] dark:text-sky-300">
                      {agenda.kategori} · {agenda.target_angkatan}
                    </p>
                    <h2 className="mt-2 font-display text-xl font-bold text-[#0A2463] dark:text-sky-100 leading-snug">
                      {agenda.judul}
                    </h2>
                    <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{agenda.ringkasan}</p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <p className="flex items-center gap-2 tabular-nums">
                      <Calendar className="w-4 h-4 text-[#0A2463] dark:text-sky-300 shrink-0" />
                      <span>Tanggal: {agenda.tanggal_acara}</span>
                    </p>
                    <p className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#3E92CC] shrink-0 mt-0.5" />
                      <span>{agenda.waktu_lokasi}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>Dipublikasikan oleh {agenda.dibuat_oleh}</span>
                    </p>

                    {agenda.kontak_panitia && (
                      <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-slate-500 dark:text-slate-400">Panitia: {agenda.kontak_panitia}</span>
                        {hasWa && (
                          <a
                            href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
                              `Halo Panitia, saya ingin bertanya terkait agenda "${agenda.judul}" di ${appName} (Alumni Sekolah Tarakanita).`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 font-semibold inline-flex items-center gap-1.5"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Hubungi Panitia</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
