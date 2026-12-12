import { CheckCircle2, Search, Sparkles, Upload } from 'lucide-react';
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { ANGKATAN_LIST } from '../data/seedData';
import { getAllSchoolUnits, lookupAlumniByContact, submitAlumniForm } from '../services/alumniService';
import { fitAndCompressImageFileToDataUrl } from '../utils/imageCompression';
import {
  AlumniRecord,
  JalurMasuk,
  JenisKelamin,
  JurusanSMA,
  PrivasiKontak,
  StatusAktivitas,
  StatusStudi,
  WaktuTungguKerja,
} from '../types/alumni';

interface TracerFormViewProps {
  onSaved: () => void;
}

const INITIAL_FORM = {
  unit_sekolah: '',
  nama_lengkap: '',
  nama_panggilan: '',
  jenis_kelamin: 'Laki-laki' as JenisKelamin,
  tempat_lahir: '',
  tanggal_lahir: '',
  angkatan: 1,
  tahun_lulus: 2005,
  jurusan_sma: 'IPA' as JurusanSMA,
  no_whatsapp: '',
  email: '',
  alamat_lengkap: '',
  kota_domisili: '',
  negara_domisili: 'Indonesia',
  privasi_kontak: 'Tampilkan ke Alumni' as PrivasiKontak,
  linkedin_url: '',
  instagram_handle: '',
  foto_url: '',
  status_studi: 'S1' as StatusStudi,
  nama_kampus: '',
  fakultas_prodi: '',
  jalur_masuk: 'SNBT' as JalurMasuk,
  status_aktivitas: 'Bekerja' as StatusAktivitas,
  bidang_industri: '',
  jabatan_posisi: '',
  nama_perusahaan: '',
  waktu_tunggu_kerja: '< 3 bulan' as WaktuTungguKerja,
  kesan_pesan: '',
  bersedia_mentor: 'Ya' as 'Ya' | 'Belum Saat Ini',
};

export function TracerFormView({ onSaved }: TracerFormViewProps) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [lookupInput, setLookupInput] = useState('');
  const [lookupState, setLookupState] = useState<{
    loading: boolean;
    message: string;
    error: string;
    loadedRecord: AlumniRecord | null;
  }>({ loading: false, message: '', error: '', loadedRecord: null });

  const [submitState, setSubmitState] = useState<{
    submitting: boolean;
    error: string;
    result: { mode: 'created' | 'updated'; id_alumni: string; message: string } | null;
  }>({ submitting: false, error: '', result: null });
  const [lookupSecondsLeft, setLookupSecondsLeft] = useState(5);
  const [schoolUnits, setSchoolUnits] = useState<string[]>(() => getAllSchoolUnits());
  const [photoFitInfo, setPhotoFitInfo] = useState('');
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const syncSchools = () => setSchoolUnits(getAllSchoolUnits());
    window.addEventListener('alstar-schools-changed', syncSchools);
    return () => window.removeEventListener('alstar-schools-changed', syncSchools);
  }, []);

  const handlePhotoFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setSubmitState((prev) => ({
        ...prev,
        error: 'File foto profil harus berupa gambar (JPG, PNG, atau WebP).',
      }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setSubmitState((prev) => ({ ...prev, error: 'Ukuran file foto profil maksimal 5 MB.' }));
      return;
    }
    try {
      const fitted = await fitAndCompressImageFileToDataUrl(file, {
        targetWidth: 400,
        targetHeight: 400,
        fitMode: 'cover',
        preferPng: false,
        maxChars: 42000,
        label: 'foto profil',
      });
      setForm((prev) => ({ ...prev, foto_url: fitted.dataUrl }));
      setPhotoFitInfo(fitted.adjustmentNote);
      setSubmitState((prev) => ({ ...prev, error: '' }));
    } catch (err) {
      setSubmitState((prev) => ({
        ...prev,
        error: err instanceof Error ? err.message : 'Gagal memproses foto profil.',
      }));
    }
  };

  useEffect(() => {
    if (!lookupState.message) return;
    setLookupSecondsLeft(5);
    const interval = window.setInterval(() => {
      setLookupSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    const timeout = window.setTimeout(() => {
      setLookupState((prev) => ({ ...prev, message: '' }));
    }, 5000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [lookupState.message]);

  useEffect(() => {
    if (!lookupState.error) return;
    const timeout = window.setTimeout(() => {
      setLookupState((prev) => ({ ...prev, error: '' }));
    }, 5000);
    return () => window.clearTimeout(timeout);
  }, [lookupState.error]);

  useEffect(() => {
    if (!submitState.error) return;
    const timeout = window.setTimeout(() => {
      setSubmitState((prev) => ({ ...prev, error: '' }));
    }, 5000);
    return () => window.clearTimeout(timeout);
  }, [submitState.error]);

  const handleAngkatanChange = (angkatanNum: number) => {
    const match = ANGKATAN_LIST.find((x) => x.angkatan === angkatanNum);
    setForm((prev) => ({
      ...prev,
      angkatan: angkatanNum,
      tahun_lulus: match ? match.tahunLulus : prev.tahun_lulus,
    }));
  };

  const handleLookup = async () => {
    if (!lookupInput.trim()) return;
    setLookupState({ loading: true, message: '', error: '', loadedRecord: null });
    try {
      const found = await lookupAlumniByContact(lookupInput.trim());
      setForm({
        unit_sekolah: found.unit_sekolah || 'SMA Tarakanita Citra Raya',
        nama_lengkap: found.nama_lengkap,
        nama_panggilan: found.nama_panggilan,
        jenis_kelamin: found.jenis_kelamin,
        tempat_lahir: found.tempat_lahir,
        tanggal_lahir: found.tanggal_lahir,
        angkatan: found.angkatan,
        tahun_lulus: found.tahun_lulus,
        jurusan_sma: found.jurusan_sma,
        no_whatsapp: found.no_whatsapp,
        email: found.email,
        alamat_lengkap: found.alamat_lengkap,
        kota_domisili: found.kota_domisili,
        negara_domisili: found.negara_domisili,
        privasi_kontak: found.privasi_kontak,
        linkedin_url: found.linkedin_url || '',
        instagram_handle: found.instagram_handle || '',
        foto_url: found.foto_url || '',
        status_studi: found.status_studi,
        nama_kampus: found.nama_kampus,
        fakultas_prodi: found.fakultas_prodi,
        jalur_masuk: found.jalur_masuk,
        status_aktivitas: found.status_aktivitas,
        bidang_industri: found.bidang_industri,
        jabatan_posisi: found.jabatan_posisi,
        nama_perusahaan: found.nama_perusahaan,
        waktu_tunggu_kerja: found.waktu_tunggu_kerja,
        kesan_pesan: found.kesan_pesan,
        bersedia_mentor: found.bersedia_mentor,
      });
      setLookupState({
        loading: false,
        message: `Data atas nama ${found.nama_lengkap} (Angkatan ${found.angkatan}) dimuat. Perubahan Anda akan memperbarui profil tanpa membuat duplikasi.`,
        error: '',
        loadedRecord: found,
      });
    } catch (err) {
      setLookupState({
        loading: false,
        message: '',
        error: err instanceof Error ? err.message : 'Gagal mencari data.',
        loadedRecord: null,
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.unit_sekolah) {
      setSubmitState({
        submitting: false,
        error: 'Silakan pilih Unit Sekolah Yayasan Tarakanita asal Anda terlebih dahulu.',
        result: null,
      });
      return;
    }
    setSubmitState({ submitting: true, error: '', result: null });
    try {
      const res = await submitAlumniForm(form);
      setSubmitState({
        submitting: false,
        error: '',
        result: {
          mode: res.mode,
          id_alumni: res.id_alumni,
          message: res.message,
        },
      });
      onSaved();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitState({
        submitting: false,
        error: err instanceof Error ? err.message : 'Gagal menyimpan data.',
        result: null,
      });
    }
  };

  if (submitState.result) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 md:py-16">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400 mx-auto" />
            <p className="text-xs font-semibold text-[#3E92CC] dark:text-sky-300 tabular-nums">
              ID Alumni: {submitState.result.id_alumni} ·{' '}
              {submitState.result.mode === 'updated' ? 'Pembaruan Mandiri' : 'Pendaftaran Baru'}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0A2463] dark:text-sky-100">
              Terima Kasih, {form.nama_lengkap}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
              {submitState.result.message}
            </p>
          </div>

          {/* 3-Step Verification Timeline */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
            <p className="text-xs font-bold text-[#0A2463] dark:text-sky-200 uppercase tracking-wider">
              Alur Verifikasi Data Alumni:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 text-emerald-900 dark:text-emerald-100 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-emerald-600 text-white text-[10px] flex items-center justify-center font-mono">1</span>
                  <span>Data Terkirim</span>
                </p>
                <p className="text-[11px] text-emerald-800 dark:text-emerald-300">Tersimpan aman di database Google Spreadsheet.</p>
              </div>

              <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800/70 text-amber-900 dark:text-amber-100 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-amber-600 text-white text-[10px] flex items-center justify-center font-mono">2</span>
                  <span>Konfirmasi Admin</span>
                </p>
                <p className="text-[11px] text-amber-800 dark:text-amber-300">Humas / Koordinator Alumni sekolah asal akan memverifikasi data Anda.</p>
              </div>

              <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-slate-400 dark:bg-slate-600 text-white text-[10px] flex items-center justify-center font-mono">3</span>
                  <span>Publikasi Direktori</span>
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Profil aktif dengan status Terverifikasi.</p>
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSubmitState({ submitting: false, error: '', result: null });
                setForm(INITIAL_FORM);
                setLookupState({ loading: false, message: '', error: '', loadedRecord: null });
              }}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 text-sm font-semibold cursor-pointer"
            >
              Isi / Perbarui Data Lainnya
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0A2463] dark:text-sky-100">
          Formulir Pendataan &amp; Tracer Study Mandiri
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Diperuntukkan bagi seluruh alumni Sekolah Yayasan Tarakanita (Citra Raya, Jakarta,
          Gading Serpong, Yogyakarta, Magelang, Surabaya, dan unit lainnya) dari Angkatan ke-1
          hingga angkatan terbaru.
        </p>
      </div>

      {/* Admin Confirmation Flow Notice */}
      <div className="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 text-xs sm:text-sm text-amber-950 dark:text-amber-100 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-[#F4B400] shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-[#0A2463] dark:text-amber-200">Proses Konfirmasi oleh Admin Sekolah &amp; Koordinator Alumni (&lt;Nama Sekolah&gt;)</p>
          <p className="mt-0.5 text-slate-700 dark:text-amber-100/80 text-xs leading-relaxed">
            Data yang Anda kirim akan disimpan ke Google Spreadsheet dan berstatus <strong>Menunggu Verifikasi</strong>.
            Admin Sekolah (Humas/IT) atau Koordinator Alumni sesuai sekolah asal akan memeriksa dan mengonfirmasi keabsahan data sebelum dipublikasikan secara resmi ke Direktori Alumni.
          </p>
        </div>
      </div>

      {/* Self-service Anti-Duplicate Update Lookup */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-[#F4B400] shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-base font-bold text-[#0A2463] dark:text-sky-100">
              Cek Status Konfirmasi atau Perbarui Data Tanpa Duplikasi
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              Masukkan Email atau Nomor WhatsApp yang pernah Anda daftarkan untuk memeriksa status verifikasi admin atau memperbarui profil.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Contoh: tama.wijaya@alumni-tarki.id atau 081290011223"
              className="w-full min-h-[44px] pl-10 pr-4 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
            />
          </div>
          <button
            type="button"
            disabled={lookupState.loading}
            onClick={handleLookup}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0A2463] hover:bg-[#071947] dark:bg-[#3E92CC] dark:hover:bg-sky-400 text-white dark:text-slate-950 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {lookupState.loading ? 'Mencari...' : 'Cek Status & Muat Data'}
          </button>
        </div>

        {lookupState.loadedRecord && (
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="font-semibold text-[#0A2463] dark:text-sky-100">
                {lookupState.loadedRecord.nama_lengkap} (Angkatan {lookupState.loadedRecord.angkatan} · Lulus {lookupState.loadedRecord.tahun_lulus})
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                Unit: {lookupState.loadedRecord.unit_sekolah} · ID: {lookupState.loadedRecord.id_alumni}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 dark:text-slate-400">Status Konfirmasi:</span>
              <span
                className={`px-2.5 py-1 rounded-md font-semibold text-xs ${
                  lookupState.loadedRecord.status_verifikasi === 'Terverifikasi'
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                    : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                }`}
              >
                {lookupState.loadedRecord.status_verifikasi === 'Terverifikasi'
                  ? 'Terverifikasi'
                  : 'Belum Terverifikasi'}
              </span>
            </div>
          </div>
        )}

        {lookupState.message && (
          <div
            role="status"
            aria-live="polite"
            className="text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 rounded-lg px-3 py-2 flex items-center justify-between gap-3"
          >
            <span>{lookupState.message}</span>
            <button
              type="button"
              onClick={() => setLookupState((prev) => ({ ...prev, message: '' }))}
              className="text-xs underline shrink-0 cursor-pointer tabular-nums"
            >
              Tutup ({lookupSecondsLeft}d)
            </button>
          </div>
        )}
        {lookupState.error && (
          <p className="text-xs font-medium text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 rounded-lg px-3 py-2">
            {lookupState.error}
          </p>
        )}
      </section>

      {/* Main 4-Part Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Bagian A */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100">
              Bagian A · Identitas, Unit Sekolah &amp; Kontak
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Pilih unit sekolah asal agar profil Anda terkelompok rapi pada Direktori Yayasan Tarakanita. Nomor WhatsApp &amp; Email menjadi kunci anti-duplikasi.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="tracer-unit-sekolah"
                className="block text-xs font-semibold text-[#0A2463] dark:text-sky-200 mb-1"
              >
                Pilih Unit Sekolah (Asal Yayasan Tarakanita) *
              </label>
              <select
                id="tracer-unit-sekolah"
                required
                value={form.unit_sekolah}
                onChange={(e) => setForm({ ...form, unit_sekolah: e.target.value })}
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-[#3E92CC] dark:border-sky-600 rounded-xl focus:outline-none focus:border-[#0A2463] font-medium"
              >
                <option value="">-- Pilih Unit Sekolah Yayasan Tarakanita --</option>
                {schoolUnits.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Data alumni otomatis dikelompokkan berdasarkan unit sekolah asal pada Direktori dan Rekap Admin.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Nama Lengkap (saat sekolah) *
              </label>
              <input
                required
                type="text"
                value={form.nama_lengkap}
                onChange={(e) => setForm({ ...form, nama_lengkap: e.target.value })}
                placeholder="Nama lengkap sesuai ijazah"
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Nama Panggilan
              </label>
              <input
                type="text"
                value={form.nama_panggilan}
                onChange={(e) => setForm({ ...form, nama_panggilan: e.target.value })}
                placeholder="Sapaan akrab"
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Jenis Kelamin *
              </label>
              <select
                value={form.jenis_kelamin}
                onChange={(e) =>
                  setForm({ ...form, jenis_kelamin: e.target.value as JenisKelamin })
                }
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              >
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Tempat Lahir
                </label>
                <input
                  type="text"
                  value={form.tempat_lahir}
                  onChange={(e) => setForm({ ...form, tempat_lahir: e.target.value })}
                  placeholder="Kota lahir"
                  className="w-full min-h-[44px] px-3 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Tanggal Lahir
                </label>
                <input
                  type="date"
                  value={form.tanggal_lahir}
                  onChange={(e) => setForm({ ...form, tanggal_lahir: e.target.value })}
                  className="w-full min-h-[44px] px-3 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Angkatan ke- &amp; Tahun Lulus *
              </label>
              <select
                value={form.angkatan}
                onChange={(e) => handleAngkatanChange(Number(e.target.value))}
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              >
                {ANGKATAN_LIST.map((item) => (
                  <option key={item.angkatan} value={item.angkatan}>
                    Angkatan {item.angkatan} — Lulus Tahun {item.tahunLulus}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Jurusan / Peminatan SMA *
              </label>
              <select
                value={form.jurusan_sma}
                onChange={(e) => setForm({ ...form, jurusan_sma: e.target.value as JurusanSMA })}
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              >
                <option value="IPA">IPA</option>
                <option value="IPS">IPS</option>
                <option value="Bahasa">Bahasa</option>
                <option value="Kurikulum Merdeka">Kurikulum Merdeka</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Nomor WhatsApp / Telepon Aktif *
              </label>
              <input
                required
                type="tel"
                inputMode="tel"
                value={form.no_whatsapp}
                onChange={(e) => {
                  const cleanDigits = e.target.value.replace(/[^0-9+\-\s]/g, '');
                  setForm({ ...form, no_whatsapp: cleanDigits });
                }}
                placeholder="0812xxxxxxxx (bisa diawali 0)"
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC] tabular-nums"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Bisa diawali angka <strong>0</strong> (contoh: 081234567890) atau kode negara 62.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Alamat Email Aktif *
              </label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="nama@email.com"
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Alamat Lengkap Domisili Saat Ini
              </label>
              <input
                type="text"
                value={form.alamat_lengkap}
                onChange={(e) => setForm({ ...form, alamat_lengkap: e.target.value })}
                placeholder="Alamat domisili (hanya terlihat oleh Admin Sekolah & Koordinator Alumni asal sekolah)"
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Kota Domisili Saat Ini *
              </label>
              <input
                required
                type="text"
                value={form.kota_domisili}
                onChange={(e) => setForm({ ...form, kota_domisili: e.target.value })}
                placeholder="Misal: Tangerang, Jakarta Selatan, Bandung"
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Negara Domisili *
              </label>
              <input
                required
                type="text"
                value={form.negara_domisili}
                onChange={(e) => setForm({ ...form, negara_domisili: e.target.value })}
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Pengaturan Privasi Nomor WhatsApp *
              </label>
              <select
                value={form.privasi_kontak}
                onChange={(e) =>
                  setForm({ ...form, privasi_kontak: e.target.value as PrivasiKontak })
                }
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              >
                <option value="Tampilkan ke Alumni">Tampilkan ke sesama alumni</option>
                <option value="Hanya Admin Sekolah">Hanya untuk Admin Sekolah</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                LinkedIn / Instagram (Opsional)
              </label>
              <input
                type="text"
                value={form.linkedin_url}
                onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
                placeholder="https://linkedin.com/in/username"
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Foto Profil Alumni (Opsional · otomatis disesuaikan ke 400×400 px)
              </label>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                onChange={handlePhotoFileChange}
                className="hidden"
              />
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                {form.foto_url && (
                  <img
                    src={form.foto_url}
                    alt="Pratinjau Foto Profil"
                    className="w-11 h-11 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                  />
                )}
                <input
                  type="text"
                  value={form.foto_url}
                  onChange={(e) => {
                    setForm({ ...form, foto_url: e.target.value });
                    setPhotoFitInfo('');
                  }}
                  placeholder="https://... atau klik Unggah Foto di samping"
                  className="flex-1 min-h-[44px] px-3.5 text-xs sm:text-sm font-mono bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
                />
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 hover:border-[#3E92CC] text-xs font-semibold text-[#0A2463] dark:text-sky-200 inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                >
                  <Upload className="w-3.5 h-3.5 text-[#3E92CC]" />
                  <span>Unggah Foto</span>
                </button>
              </div>
              {photoFitInfo && (
                <p className="text-[11px] text-emerald-700 dark:text-emerald-300 mt-1">
                  {photoFitInfo}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Bagian B */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100">
              Bagian B · Data Tracer Study (Pendidikan Lanjutan)
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Status Studi Lanjut *
              </label>
              <select
                value={form.status_studi}
                onChange={(e) => setForm({ ...form, status_studi: e.target.value as StatusStudi })}
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              >
                <option value="Tidak Kuliah">Tidak Kuliah</option>
                <option value="D3">D3</option>
                <option value="S1">S1</option>
                <option value="S2">S2</option>
                <option value="S3">S3</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Jalur Masuk Perguruan Tinggi
              </label>
              <select
                value={form.jalur_masuk}
                onChange={(e) => setForm({ ...form, jalur_masuk: e.target.value as JalurMasuk })}
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              >
                <option value="SNBP">SNBP</option>
                <option value="SNBT">SNBT</option>
                <option value="Mandiri">Mandiri</option>
                <option value="Beasiswa">Beasiswa</option>
                <option value="Kedinasan">Kedinasan</option>
                <option value="-">Tidak Ada / Lainnya</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Nama Perguruan Tinggi / Universitas
              </label>
              <input
                type="text"
                value={form.nama_kampus}
                onChange={(e) => setForm({ ...form, nama_kampus: e.target.value })}
                placeholder="Negeri / Swasta / Luar Negeri"
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Fakultas &amp; Program Studi / Jurusan
              </label>
              <input
                type="text"
                value={form.fakultas_prodi}
                onChange={(e) => setForm({ ...form, fakultas_prodi: e.target.value })}
                placeholder="Misal: FT — Teknik Industri"
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              />
            </div>
          </div>
        </section>

        {/* Bagian C */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100">
              Bagian C · Data Tracer Study (Karier &amp; Wirausaha)
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Status Aktivitas Saat Ini *
              </label>
              <select
                value={form.status_aktivitas}
                onChange={(e) =>
                  setForm({ ...form, status_aktivitas: e.target.value as StatusAktivitas })
                }
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              >
                <option value="Bekerja">Bekerja</option>
                <option value="Wirausaha">Wirausaha</option>
                <option value="Studi Lanjut">Studi Lanjut</option>
                <option value="Ibu Rumah Tangga">Ibu Rumah Tangga</option>
                <option value="Mencari Kerja">Mencari Kerja</option>
                <option value="Pensiun">Pensiun</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Bidang Industri / Sektor Pekerjaan
              </label>
              <input
                type="text"
                value={form.bidang_industri}
                onChange={(e) => setForm({ ...form, bidang_industri: e.target.value })}
                placeholder="Misal: Teknologi Informasi, Kesehatan, Pendidikan, Keuangan"
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Jabatan / Posisi
              </label>
              <input
                type="text"
                value={form.jabatan_posisi}
                onChange={(e) => setForm({ ...form, jabatan_posisi: e.target.value })}
                placeholder="Misal: Software Engineer, Dokter, Owner"
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Nama Perusahaan / Instansi / Usaha
              </label>
              <input
                type="text"
                value={form.nama_perusahaan}
                onChange={(e) => setForm({ ...form, nama_perusahaan: e.target.value })}
                placeholder="Tempat berkarya saat ini"
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Waktu Tunggu Mendapat Pekerjaan Pertama Setelah Lulus
              </label>
              <select
                value={form.waktu_tunggu_kerja}
                onChange={(e) =>
                  setForm({ ...form, waktu_tunggu_kerja: e.target.value as WaktuTungguKerja })
                }
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              >
                <option value="< 3 bulan">&lt; 3 bulan</option>
                <option value="3–6 bulan">3–6 bulan</option>
                <option value="> 6 bulan">&gt; 6 bulan</option>
                <option value="Setelah lulus kuliah">Setelah lulus kuliah</option>
                <option value="-">Belum Bekerja / Masih Kuliah</option>
              </select>
            </div>
          </div>
        </section>

        {/* Bagian D */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="font-display text-lg font-bold text-[#0A2463] dark:text-sky-100">
              Bagian D · Kontribusi &amp; Jejaring
            </h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Kesan &amp; Pesan untuk {form.unit_sekolah || 'Sekolah Tarakanita'}
              </label>
              <textarea
                rows={3}
                value={form.kesan_pesan}
                onChange={(e) => setForm({ ...form, kesan_pesan: e.target.value })}
                placeholder="Bagikan kenangan atau pesan inspiratif untuk adik-adik kelas..."
                className="w-full p-3.5 text-sm bg-[#F8FAFC] dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#3E92CC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Kesediaan menjadi narasumber / mentor karier bagi adik kelas
              </label>
              <div className="flex flex-wrap gap-3 pt-1">
                {(['Ya', 'Belum Saat Ini'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setForm({ ...form, bersedia_mentor: opt })}
                    className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                      form.bersedia_mentor === opt
                        ? 'bg-[#0A2463] dark:bg-[#3E92CC] text-white dark:text-slate-950 border-[#0A2463] dark:border-[#3E92CC]'
                        : 'bg-[#F8FAFC] dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#3E92CC]'
                    }`}
                  >
                    {opt === 'Ya' ? 'Ya, Saya Bersedia' : 'Belum Saat Ini'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {submitState.error && (
          <p className="text-sm font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/70 rounded-xl px-4 py-3">
            {submitState.error}
          </p>
        )}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Data tersimpan aman dan hanya menampilkan kontak sesuai pengaturan privasi Anda.
          </p>
          <button
            type="submit"
            disabled={submitState.submitting}
            className="min-h-[48px] px-7 py-3 rounded-xl bg-[#F4B400] hover:bg-[#DDA300] text-[#0A2463] font-bold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {submitState.submitting
              ? 'Menyimpan Data...'
              : lookupState.loadedRecord
                ? 'Perbarui Data Alumni'
                : 'Simpan Data & Tracer Study'}
          </button>
        </div>
      </form>
    </div>
  );
}
