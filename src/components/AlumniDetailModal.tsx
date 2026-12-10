import {
  Briefcase,
  Check,
  Copy,
  ExternalLink,
  FileDown,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Quote,
  School,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { normalizePhone } from '../services/alumniService';
import { AlumniRecord } from '../types/alumni';
import { exportSingleAlumniToPdf } from '../utils/exportReports';

interface AlumniDetailModalProps {
  alumni: AlumniRecord | null;
  isAdminView?: boolean;
  onClose: () => void;
  onConfirmStatus?: (record: AlumniRecord) => void;
}

export function AlumniDetailModal({
  alumni,
  isAdminView = false,
  onClose,
  onConfirmStatus,
}: AlumniDetailModalProps) {
  const [copiedText, setCopiedText] = useState<string>('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!alumni) return null;

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(''), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="alumni-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Sticky Header */}
        <div className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between gap-4 z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3E92CC] dark:text-sky-300 bg-sky-50 dark:bg-sky-950/50 border border-sky-100 dark:border-sky-800/70 px-2 py-0.5 rounded">
                <School className="w-3 h-3" />
                <span>{alumni.unit_sekolah || 'SMA Tarakanita Citra Raya'}</span>
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Angkatan {alumni.angkatan} · Lulus {alumni.tahun_lulus} · {alumni.jurusan_sma}
              </p>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                  alumni.status_verifikasi === 'Terverifikasi'
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                    : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                }`}
              >
                {alumni.status_verifikasi === 'Terverifikasi'
                  ? 'Terverifikasi'
                  : 'Belum Terverifikasi'}
              </span>
              {isAdminView && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-900 dark:text-blue-200 border border-blue-200 dark:border-blue-800">
                  Mode Admin: Data Lengkap
                </span>
              )}
            </div>
            <h2 id="alumni-modal-title" className="font-display text-xl font-bold text-[#0A2463] dark:text-sky-100 mt-0.5">
              {alumni.nama_lengkap}
              {alumni.nama_panggilan && (
                <span className="text-sm font-normal text-slate-500 dark:text-slate-400 ml-2">
                  (Kak {alumni.nama_panggilan})
                </span>
              )}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail profil"
            className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-[#0A2463] dark:hover:text-sky-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* NOTICE: TAMPILAN UMUM (PRIVASI AKTIF) */}
          {!isAdminView ? (
            <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70 text-xs text-sky-900 dark:text-sky-100 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#3E92CC] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#0A2463] dark:text-sky-200">Kebijakan Perlindungan Privasi Alumni</p>
                <p className="mt-0.5 text-slate-600 dark:text-slate-300 leading-relaxed">
                  Demi kenyamanan dan keamanan, nomor telepon/WhatsApp, alamat rumah lengkap, email, dan tanggal lahir alumni tidak ditampilkan pada publik. Seluruh data tersebut tersimpan rahasia di bank data sekolah dan hanya dapat diakses oleh Admin Sekolah &amp; Koordinator Alumni asal sekolah terkait.
                </p>
              </div>
            </div>
          ) : (
            /* ADMIN VIEW: SEMUA DATA TERLIHAT SECARA LENGKAP */
            <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-amber-900 dark:text-amber-200 uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                  <span>Data Kontak &amp; Identitas Pribadi (Khusus Admin)</span>
                </p>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">ID: {alumni.id_alumni}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {/* No WhatsApp / Telepon */}
                <div className="p-2.5 bg-white dark:bg-slate-800 rounded-lg border border-amber-200 dark:border-amber-800/50">
                  <p className="text-slate-500 dark:text-slate-400 font-medium">Nomor WhatsApp / Telepon:</p>
                  <p className="text-sm font-bold text-[#0A2463] dark:text-sky-100 mt-0.5 tabular-nums">
                    {alumni.no_whatsapp || '-'}
                  </p>
                  {alumni.no_whatsapp && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <a
                        href={`https://wa.me/${normalizePhone(alumni.no_whatsapp)}?text=${encodeURIComponent(
                          `Salam Tarakanita! Halo Kak ${alumni.nama_panggilan || alumni.nama_lengkap}, saya Admin ${alumni.unit_sekolah || 'Sekolah Tarakanita'}.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] inline-flex items-center gap-1"
                      >
                        <MessageCircle className="w-3 h-3" />
                        <span>Chat WA</span>
                      </a>
                      <a
                        href={`tel:${alumni.no_whatsapp}`}
                        className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-[11px] inline-flex items-center gap-1"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Telepon</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopy(alumni.no_whatsapp, 'wa')}
                        className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-[11px] inline-flex items-center gap-1 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700"
                      >
                        {copiedText === 'wa' ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            <span>Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* Email Pribadi */}
                <div className="p-2.5 bg-white dark:bg-slate-800 rounded-lg border border-amber-200 dark:border-amber-800/50">
                  <p className="text-slate-500 dark:text-slate-400 font-medium">Email Pribadi:</p>
                  <p className="text-sm font-semibold text-[#0A2463] dark:text-sky-100 mt-0.5 truncate" title={alumni.email}>
                    {alumni.email || '-'}
                  </p>
                  {alumni.email && (
                    <div className="mt-2 flex items-center gap-1.5">
                      <a
                        href={`mailto:${alumni.email}`}
                        className="px-2 py-1 rounded bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 font-medium text-[11px] inline-flex items-center gap-1"
                      >
                        <Mail className="w-3 h-3" />
                        <span>Kirim Email</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopy(alumni.email, 'email')}
                        className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-[11px] inline-flex items-center gap-1 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700"
                      >
                        {copiedText === 'email' ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            <span>Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* Tempat & Tanggal Lahir */}
                <div className="p-2.5 bg-white dark:bg-slate-800 rounded-lg border border-amber-200 dark:border-amber-800/50">
                  <p className="text-slate-500 dark:text-slate-400 font-medium">Tempat, Tanggal Lahir &amp; Gender:</p>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 mt-0.5">
                    {alumni.tempat_lahir || '-'}, {alumni.tanggal_lahir || '-'}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                    Jenis Kelamin: <strong className="text-slate-700 dark:text-slate-200">{alumni.jenis_kelamin}</strong>
                  </p>
                </div>

                {/* Alamat Lengkap */}
                <div className="p-2.5 bg-white dark:bg-slate-800 rounded-lg border border-amber-200 dark:border-amber-800/50">
                  <p className="text-slate-500 dark:text-slate-400 font-medium">Alamat Rumah Lengkap:</p>
                  <p className="text-xs text-slate-800 dark:text-slate-100 mt-0.5 leading-relaxed">
                    {alumni.alamat_lengkap || '-'}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                    Privasi Kontak di Database: <span className="font-semibold text-[#0A2463] dark:text-sky-200">{alumni.privasi_kontak}</span>
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tracer Study: Pendidikan & Karier */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <p className="text-xs font-semibold text-[#3E92CC] dark:text-sky-300 flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4" />
                <span>Pendidikan Lanjutan</span>
              </p>
              <p className="font-semibold text-[#0A2463] dark:text-sky-100">
                {alumni.status_studi === 'Tidak Kuliah'
                  ? 'Tidak Melanjutkan Kuliah'
                  : `${alumni.status_studi} · ${alumni.nama_kampus || '-'}`}
              </p>
              {alumni.fakultas_prodi && (
                <p className="text-xs text-slate-600 dark:text-slate-300">{alumni.fakultas_prodi}</p>
              )}
              {alumni.jalur_masuk && alumni.jalur_masuk !== '-' && (
                <p className="text-xs text-slate-500 dark:text-slate-400">Jalur Masuk: {alumni.jalur_masuk}</p>
              )}
            </div>

            <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <p className="text-xs font-semibold text-[#3E92CC] dark:text-sky-300 flex items-center gap-1.5">
                <Briefcase className="w-4 h-4" />
                <span>Karier &amp; Aktivitas</span>
              </p>
              <p className="font-semibold text-[#0A2463] dark:text-sky-100">
                {alumni.status_aktivitas}
                {alumni.bidang_industri ? ` · ${alumni.bidang_industri}` : ''}
              </p>
              {alumni.jabatan_posisi && (
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  {alumni.jabatan_posisi}
                  {alumni.nama_perusahaan ? ` di ${alumni.nama_perusahaan}` : ''}
                </p>
              )}
              {alumni.waktu_tunggu_kerja && alumni.waktu_tunggu_kerja !== '-' && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Waktu tunggu kerja pertama: {alumni.waktu_tunggu_kerja}
                </p>
              )}
            </div>
          </div>

          {/* Domisili & Mentor */}
          <div className="space-y-2 text-sm bg-[#F8FAFC] dark:bg-slate-800/70 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
            <p className="text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#3E92CC] shrink-0" />
              <span>
                Domisili Saat Ini:{' '}
                <strong className="text-slate-900 dark:text-white">
                  {alumni.kota_domisili}, {alumni.negara_domisili}
                </strong>
              </span>
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 pl-6">
              Kesediaan mentor karier adik kelas:{' '}
              <strong className="text-[#0A2463] dark:text-sky-200">{alumni.bersedia_mentor}</strong>
            </p>
          </div>

          {/* Kesan & Pesan */}
          {alumni.kesan_pesan && (
            <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-1.5">
                <Quote className="w-3.5 h-3.5 text-[#F4B400]" />
                <span>
                  Kesan &amp; Pesan untuk {alumni.unit_sekolah || 'Sekolah Tarakanita'}
                </span>
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-200 italic">“{alumni.kesan_pesan}”</p>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {alumni.linkedin_url && (
                <a
                  href={alumni.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#3E92CC] text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Profil LinkedIn</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => exportSingleAlumniToPdf(alumni, { includePrivate: isAdminView })}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                title={
                  isAdminView
                    ? 'Unduh Arsip PDF Biodata Lengkap (dengan kontak & TTL)'
                    : 'Unduh Ringkasan Profil Publik PDF (kontak tetap terlindungi)'
                }
              >
                <FileDown className="w-4 h-4 text-[#F4B400] dark:text-[#0A2463]" />
                <span>{isAdminView ? 'PDF Data Diri' : 'Unduh Profil PDF'}</span>
              </button>
              {isAdminView && alumni.status_verifikasi === 'Menunggu Verifikasi' && onConfirmStatus && (
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#F4B400] hover:bg-[#DDA300] text-[#0A2463] text-xs sm:text-sm font-bold cursor-pointer transition-colors"
                >
                  Verifikasi Data Ini
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  onClose();
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      </div>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-[60] bg-slate-900/65 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h3 className="font-display text-base font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <Check className="w-5 h-5 shrink-0" />
              <span>Konfirmasi Verifikasi Alumni</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Apakah Anda yakin ingin memverifikasi data alumni <strong>{alumni.nama_lengkap}</strong> (Angkatan {alumni.angkatan})? Status akan berubah menjadi <strong>Terverifikasi</strong>.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  onConfirmStatus?.(alumni);
                  onClose();
                }}
                className="min-h-[40px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                Ya, Verifikasi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
