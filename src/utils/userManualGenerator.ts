import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getTarkiLogoPngDataUrl } from '../components/TarkiLogo';

export type ManualRoleId = 'alumni' | 'koordinator' | 'super_admin';
export type ScreenshotId = 'direktori' | 'tracer' | 'koordinator' | 'admin' | 'sync';

export interface ManualStepItem {
  title: string;
  caption: string;
  screenshotId: ScreenshotId;
  steps: string[];
}

export interface RoleManualSpec {
  roleId: ManualRoleId;
  title: string;
  subtitle: string;
  targetAudience: string;
  accessSummary: string[];
  chapters: ManualStepItem[];
}

export const USER_MANUAL_GUIDES: RoleManualSpec[] = [
  {
    roleId: 'alumni',
    title: 'Buku Panduan Alumni & Pengunjung Umum',
    subtitle: 'Panduan Beranda 13 Unit Sekolah & Grafik Persebaran, Direktori, Tracer Study Mandiri, Agenda Kustom & Tentang Aplikasi',
    targetAudience: 'Seluruh Lulusan 13 Unit Sekolah Yayasan Tarakanita (Angkatan 1 s.d. Terbaru)',
    accessSummary: [
      'Melihat grafik interaktif Recharts persebaran alumni per Angkatan dan Unit Sekolah serta 13 kartu Jaringan Unit Sekolah di Beranda (klik unit untuk langsung membuka direktori sekolah tersebut).',
      'Menyaring Direktori menggunakan filter "Pilih Unit Sekolah" mencakup Jakarta, Gading Serpong, Citra Raya, Bengkulu, Lahat, Magelang, Yogyakarta, dan Surabaya.',
      'Mengelompokkan daftar alumni per Unit Sekolah ("Kelompok Unit Sekolah") atau tampilan "Grid Gabungan", serta menyaring Agenda Reuni menurut kategori resmi maupun kategori kustom.',
      'Mengisi formulir Tracer Study dengan pemilihan "Pilih Unit Sekolah *" & fitur anti-duplikasi.',
      'Membaca informasi latar belakang, pembuat aplikasi (Antonius Seno Pratomo, S.Kom.), nilai inti Cc5, daftar 13 unit sekolah, dan komitmen privasi di menu "Tentang".',
    ],
    chapters: [
      {
        title: '1. Beranda 13 Unit Sekolah, Grafik Persebaran, Direktori & Tentang Aplikasi',
        caption: 'Tangkapan Layar: Direktori Jejaring Alumni — Filter 13 Unit Sekolah & Kelompok Unit',
        screenshotId: 'direktori',
        steps: [
          'Pada halaman Beranda, tersedia grafik interaktif (Recharts) persebaran alumni per Angkatan dan per Unit Sekolah (arahkan kursor untuk melihat rincian terverifikasi, studi lanjut, dan karier, atau klik bar unit untuk menuju direktori unit tersebut) serta 13 kartu "Jaringan Unit Sekolah Yayasan Tarakanita".',
          'Gunakan dropdown "Pilih Unit Sekolah" pada menu Direktori atau aktifkan mode "Kelompok Unit Sekolah" agar daftar alumni otomatis tersusun rapi per sekolah asal, atau pilih "Grid Gabungan".',
          'Menu "Agenda" menampilkan pengumuman reuni dan kegiatan berdasarkan kategori standar maupun kategori tambahan yang dipublikasikan pengurus, sementara menu "Tentang" memuat informasi resmi platform & pembuat sistem (Antonius Seno Pratomo, S.Kom.).',
          'Demi privasi, nomor WhatsApp/telepon, email, alamat rumah, dan tanggal lahir disembunyikan dari publik. Klik "Profil Lengkap" untuk melihat riwayat studi dan karier alumni, atau klik "Unduh Profil PDF" untuk menyimpan ringkasan profil.',
        ],
      },
      {
        title: '2. Mengisi & Memperbarui Data Tracer Study Mandiri',
        caption: 'Tangkapan Layar: Formulir Pendataan Mandiri — Pilihan Unit Sekolah & Cek Status Anti-Duplikasi',
        screenshotId: 'tracer',
        steps: [
          'Pilih menu "Isi Tracer". Jika sudah pernah terdaftar, masukkan Email atau Nomor WhatsApp pada kolom "Cek Status & Muat Data" agar data lama otomatis termuat tanpa membuat duplikasi.',
          'Pada Bagian A, wajib pilih unit asal dari 13 unit resmi pada kolom "Pilih Unit Sekolah (Asal Yayasan Tarakanita) *", lalu lengkapi Angkatan/Tahun Lulus, Jurusan, serta kontak aktif.',
          'Lengkapi Bagian B (Pendidikan Lanjutan), Bagian C (Karier & Wirausaha), dan Bagian D (Kesan/Pesan serta kesediaan menjadi mentor adik kelas).',
          'Klik "Kirim Data Tracer Study". Apabila notifikasi email otomatis diaktifkan Admin, email konfirmasi pendaftaran akan dikirim ke alamat email pendaftar dan tersimpan langsung ke tab Data_Alumni di database.',
        ],
      },
    ],
  },
  {
    roleId: 'koordinator',
    title: 'Buku Panduan Koordinator Alumni Sekolah (PIC)',
    subtitle: 'Panduan verifikasi & pengelolaan alumni per unit sekolah (seluruh angkatan di unit penugasan tanpa melihat angkatan berapa), tombol Edit 32 kolom, Action CRUD & kelola agenda',
    targetAudience: 'Koordinator Alumni Sekolah / Penanggung Jawab (PIC) per Unit Sekolah Yayasan Tarakanita',
    accessSummary: [
      'Login melalui tombol "Masuk Pengurus" menggunakan email & kata sandi Koordinator Alumni Sekolah (atau ditinjau melalui fitur tukar pengguna Login oleh Super Admin). Pada header atas tersedia tombol "Segarkan" dan "Keluar" (Backup/Restore JSON, tab Database, Pengaturan Tampilan, dan Manajemen Akun PIC tidak ditampilkan).',
      'Hak akses data didasarkan ketat pada Unit Sekolah (Unit Sekolah Scoping) tanpa melihat nomor angkatan berapa: Koordinator Alumni Sekolah dapat melihat, memfilter, mengedit (kolom Unit Sekolah terkunci sesuai unit penugasan, sementara seluruh angkatan pada unit tersebut dapat dikelola), mengekspor, dan mengonfirmasi seluruh pendaftar alumni baru dari unit sekolah yang sama (contoh: Koordinator SMA Tarakanita Gading Serpong melihat & mengonfirmasi seluruh angkatan SMA Tarakanita Gading Serpong; seluruh unit sekolah lain otomatis disembunyikan).',
      'Memantau grafik Recharts & tabel Data Alumni (maksimal 10 data per halaman), kotak "Filter Data Alumni" yang selalu tampil walau panel Ekspor/Upload di-minimize, tombol "Edit" langsung (form lengkap 32 kolom) di sebelah dropdown "Action" CRUD, Bulk Edit / Ekspor PDF terpilih, serta Impor/Ekspor Excel untuk alumni pada unit sekolah penugasannya.',
      'Mengusulkan Pengumuman Reuni dan Kategori Agenda baru pada tab "Kelola Agenda" — seluruh usulan Koordinator berstatus "Menunggu Persetujuan" hingga disetujui Super Admin sebelum tampil di Beranda & Agenda publik.',
      'Pada bilah sinkronisasi hanya tampil informasi status "Auto-Kirim Database 10 Menit" beserta waktu sinkron terakhir (tombol Kirim Data, Tarik Data, ubah Auto-Kirim/Notif Email, dan tombol tukar pengguna hanya tersedia di akun Super Admin).',
    ],
    chapters: [
      {
        title: '1. Antrean Konfirmasi Khusus Unit Sekolah, Info Auto-Kirim & Usulan Agenda',
        caption: 'Tangkapan Layar: Dashboard Koordinator — Info Auto-Kirim, Segarkan/Keluar & Konfirmasi Per Unit Sekolah',
        screenshotId: 'koordinator',
        steps: [
          'Klik "Masuk Pengurus", masukkan kredensial Koordinator Alumni Sekolah Anda. Header dashboard menampilkan tombol "Segarkan" dan "Keluar", sementara bilah status hanya menampilkan informasi status "Auto-Kirim Database" (tanpa tombol Kirim/Tarik Data).',
          'Tab "Antrean Konfirmasi" secara otomatis menyaring dan hanya menampilkan pendaftar alumni baru lintas angkatan dari unit sekolah Anda (contoh: khusus alumni SMA Tarakanita Gading Serpong bila Anda Koordinator unit tersebut; unit sekolah lain otomatis disembunyikan). Klik "Konfirmasi & Setujui" atau "Konfirmasi Semua" untuk memverifikasi alumni unit Anda.',
          'Pada tab "Kelola Agenda", Anda dapat mengusulkan pengumuman reuni khusus unit sekolah Anda dan mengusulkan kategori agenda baru. Usulan akan berstatus "Menunggu Persetujuan Admin" dan baru terbit ke Beranda/Agenda publik setelah disetujui Super Admin.',
          'Menu "Database", "Manajemen Akun PIC", dan "Pengaturan Tampilan" tidak ditampilkan pada akun Koordinator agar konfigurasi sistem dan spreadsheet tetap aman dikelola Super Admin.',
        ],
      },
      {
        title: '2. Data Alumni Khusus Unit Sekolah (Semua Angkatan), Mode Kelompok Unit & Ekspor',
        caption: 'Tangkapan Layar: Tab Data Alumni Koordinator — Cakupan Unit Sekolah (Semua Angkatan), Kelompok Unit, Tombol Edit & Ekspor',
        screenshotId: 'admin',
        steps: [
          'Tab "Data Alumni" menampilkan banner cakupan Unit Sekolah Anda beserta seluruh angkatan alumni, KPI, serta grafik Recharts khusus untuk unit sekolah Koordinator yang sedang login. Unit sekolah lain disembunyikan secara otomatis, dan kotak "Filter Data Alumni" bersama bilah pengelompokan unit tetap tampil meskipun panel Ekspor/Upload di-minimize.',
          'Anda dapat beralih antara mode "Kelompok Unit Sekolah" dan "Tabel Daftar", serta mengklik header Unit Sekolah atau kolom lain untuk mengurutkan (tersimpan otomatis). Klik tombol "Edit" tepat di sebelah dropdown "Action" pada kolom Aksi untuk membuka formulir Edit Data Alumni lengkap 32 kolom (kolom Unit Sekolah terkunci sesuai unit penugasan Anda, sedangkan seluruh angkatan unit tersebut dapat dikelola).',
          'Centang beberapa baris alumni (atau gunakan tombol "Pilih Unit") untuk melakukan "Bulk Edit", "Ekspor ke PDF", atau "Hapus Terpilih" dalam lingkup unit sekolah Anda sendiri.',
          'Gunakan tombol "Unduh Excel (.xlsx)", "Unduh Template Excel", "Upload File Excel" (otomatis menyaring hanya data dalam cakupan unit sekolah Anda), dan "Cetak PDF" untuk laporan sekolah.',
        ],
      },
    ],
  },
  {
    roleId: 'super_admin',
    title: 'Buku Panduan Super Admin Sekolah & Yayasan',
    subtitle: 'Data Alumni Per Unit Sekolah, Filter & Bulk Akun, Tukar Pengguna (Login), Minimize Panel/5 Tab & Code.gs v2.25.0 (24 Kunci)',
    targetAudience: 'Tim Humas, IT Sekolah, & Pengurus Pusat Yayasan Tarakanita',
    accessSummary: [
      'Akses penuh lintas 13 Unit Sekolah & Angkatan 1–22: mengonfirmasi semua antrean alumni dari seluruh sekolah, menyetujui/menolak usulan Pengumuman & Kategori Agenda dari Koordinator, serta mengatur Manajemen Akun PIC, Database, Pengaturan Tampilan, dan Backup/Restore JSON.',
      'Di tab Manajemen Akun PIC, tersedia Filter Bar lengkap (pencarian nama/email/unit, filter Peran, filter Unit Sekolah termasuk "Semua Unit (ALL)" maupun per sekolah, filter Status Akun, dan tombol Reset Filter), pengurutan kolom tersimpan ke database, opsi bawaan "ALL (Semua Angkatan)" untuk Koordinator Alumni Sekolah, checkbox seleksi massal dengan Bulk Action Bar ("Bulk Edit" dan "Hapus Terpilih"), badge visual Unit Sekolah & Cakupan Angkatan yang terpisah rapi, serta tombol "Login" pada tiap baris akun aktif untuk bertukar pengguna langsung.',
      'Di halaman Data Alumni, tersedia bilah "Pengelompokan & Filter Cepat per Unit Sekolah" (chip ringkasan tiap sekolah, mode "Kelompok Unit Sekolah" dengan tombol "Pilih Unit" vs "Tabel Daftar", dan urutan bawaan per Unit Sekolah yang tersimpan ke database). Panel "Ekspor / Upload Excel / Pilih Koordinator" dapat di-minimize sambil tetap menyisakan "Filter Data Alumni", tombol "Edit" langsung (32 kolom), badge "Sudah Punya Akun", serta pemilih selektif "Pilih Koordinator / Generate Akun" berbasis Unit Sekolah yang otomatis melewati alumni yang sudah punya akun.',
      'Mengontrol tombol "Kirim Data Ke Database", "Tarik Data Dari Database", toggle "Auto-Kirim 10 Menit", sakelar "Notifikasi Email Alumni Baru", serta tombol "Minimize" / "Tampilkan" pada panel alat Data Alumni, "Struktur 5 Tab Google Sheets", dan kartu "Google Apps Script (Code.gs) Lengkap".',
      'Sinkronisasi penuh tab "Database" & Code.gs v2.25.0 (5 tab: Data_Alumni 32 kolom, Users 10 kolom incl. last_login, Info_Reuni 13 kolom + status_persetujuan, Kategori_Agenda 6 kolom + status_persetujuan, Pengaturan 24 kunci termasuk app_creator, alumni_view_mode, status minimize panel Data Alumni, 5 tab & Code.gs, serta urutan tabel Alumni & Users) plus "Isi Contoh Data (2/Sekolah)". Port lokal: 3000.',
    ],
    chapters: [
      {
        title: '1. Kelompok Unit Sekolah Data Alumni, Edit 32 Kolom, Pilih Koordinator & Ekspor Excel/PDF',
        caption: 'Tangkapan Layar: Konsol Super Admin — Kelompok Unit Sekolah, Tombol Edit Langsung, Dropdown CRUD & Tabel 10 Baris',
        screenshotId: 'admin',
        steps: [
          'Masuk sebagai Super Admin melalui "Masuk Pengurus". Pada tab "Data Alumni", gunakan bilah "Pengelompokan & Filter Cepat per Unit Sekolah" untuk langsung memfilter unit sekolah lewat chip ringkasan, memilih mode "Kelompok Unit Sekolah" atau "Tabel Daftar", serta mengklik "Pilih Unit" pada header grup sekolah tertentu.',
          'Alumni yang sudah memiliki akun Koordinator/Admin ditandai badge "Sudah Punya Akun", dan panel alat Ekspor/Upload dapat di-minimize dengan kotak Filter tetap terlihat. Klik tombol "Edit" di sebelah dropdown "Action" pada baris alumni untuk mengubah seluruh 32 kolom Data Alumni, atau klik "Pilih Koordinator / Generate Akun" untuk mengangkat Koordinator per Unit Sekolah secara selektif (angkatan otomatis ALL; alumni yang sudah punya akun dilewati).',
          'Gunakan tombol "Antrean Konfirmasi" untuk menyetujui pendaftar dari semua unit sekolah dan angkatan, dan buka tab "Kelola Agenda" untuk menekan tombol "Setujui" atau "Tolak" pada usulan pengumuman & kategori baru dari Koordinator.',
          'Gunakan "Backup JSON" & "Restore JSON" di header atas, "Bulk Edit", "Ekspor ke PDF", serta "Unduh Excel (.xlsx)" / "Cetak PDF" untuk pengarsipan sekolah dan yayasan.',
        ],
      },
      {
        title: '2. Antrean Semua Unit Sekolah, Filter & Bulk Akun PIC, Persetujuan Agenda & Login Tersembunyi',
        caption: 'Tangkapan Layar: Dashboard Super Admin — Filter Bar Akun Pengguna, Bulk Edit Akun, dan Antrean Seluruh Unit',
        screenshotId: 'koordinator',
        steps: [
          'Gunakan tab "Antrean Konfirmasi" untuk memverifikasi pendaftar baru lintas 13 unit sekolah & semua angkatan, atau tekan "Konfirmasi Semua".',
          'Buka tab "Manajemen Akun PIC": gunakan Filter Bar untuk menyaring akun berdasarkan kata kunci, Peran, Unit Sekolah ("Semua Unit (ALL)" atau spesifik per sekolah), atau Status Akun, serta klik header kolom untuk mengurutkan (tersimpan otomatis). Centang beberapa akun untuk memunculkan Bilah Tindakan Massal ("Bulk Edit" peran/unit/angkatan/status dan "Hapus Terpilih").',
          'Pada setiap baris akun, kolom Unit Sekolah dan Cakupan Angkatan tampil jelas dalam badge visual tersendiri (Unit Sekolah diutamakan dan bawaan angkatan ALL untuk Koordinator Unit), dilengkapi tombol aksi 2x2 rapi (Login, Edit, Reset Sandi, dan Hapus).',
          'Pada tab "Kelola Agenda", setiap usulan pengumuman atau kategori kustom baru dari Koordinator ditandai "Menunggu Persetujuan Admin" — klik "Setujui" agar tampil di Beranda & Agenda Reuni publik, atau "Tolak" bila perlu revisi.',
          'Tip Keamanan Login: Halaman Login tidak menampilkan kredensial admin kepada publik. Khusus pengurus/IT yang ingin mengatur Link Google Script sebelum login, klik logo JEJAK TARKI sebanyak 3 kali atau tekan Alt+G — saat disimpan, data terbaru otomatis ditarik.',
        ],
      },
      {
        title: '3. Tab Database, Minimize Panel/5 Tab & Code.gs v2.25.0 (24 Kunci) & Port 3000',
        caption: 'Tangkapan Layar: Tab Database (Code.gs v2.25.0) — Minimize Struktur 5 Tab & Code.gs, Isi Contoh Data 2/Sekolah & Sinkronisasi Penuh',
        screenshotId: 'sync',
        steps: [
          'Tab "Database" dan "Pengaturan Tampilan" hanya dapat diakses oleh Super Admin. Pada tab "Database" tersedia susunan tombol 2×2 termasuk "Isi Contoh Data Alumni (2/Sekolah)", kontrol "Minimize Bagian Ini" / "Minimize Semua Tab" pada "Struktur 5 Tab Google Sheets", serta tombol "Minimize" / "Tampilkan" pada kartu "Google Apps Script (Code.gs) Lengkap".',
          'Seluruh 5 tab (Data_Alumni 32 kolom, Users 10 kolom incl. last_login, Info_Reuni 13 kolom termasuk status_persetujuan, Kategori_Agenda 6 kolom termasuk status_persetujuan, dan Pengaturan 24 kunci termasuk app_creator, alumni_view_mode, status minimize panel Data Alumni, 5 tab & Code.gs, serta urutan tabel Alumni & Users) dikirim dan ditarik secara utuh lewat Code.gs v2.25.0.',
          'Isi kolom "Link / ID Google Spreadsheet" agar otomatis disisipkan ke SPREADSHEET_LINK di Code.gs v2.25.0, tempelkan ke Extensions -> Apps Script, jalankan setupInitialDatabase(), deploy Web App (Anyone), lalu klik "Simpan Link GS" (otomatis tarik data & keluar akun) atau "Tarik Data Dari Database" (tarik data tanpa keluar).',
          'Untuk pengembangan atau penayangan lokal di komputer sekolah, seluruh layanan aplikasi (Vite & Express server) berjalan pada port lokal 3000 (http://localhost:3000).',
        ],
      },
    ],
  },
];

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill?: string,
  stroke?: string
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function drawCheckbox(ctx: CanvasRenderingContext2D, x: number, y: number, checked: boolean) {
  drawRoundedRect(ctx, x, y, 14, 14, 3, checked ? '#0A2463' : '#FFFFFF', checked ? '#0A2463' : '#94A3B8');
  if (checked) {
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 3, y + 7);
    ctx.lineTo(x + 6, y + 10);
    ctx.lineTo(x + 11, y + 4);
    ctx.stroke();
  }
}

export function renderManualScreenshotPng(screenId: ScreenshotId): string {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const isDashboard = screenId === 'admin' || screenId === 'koordinator' || screenId === 'sync';

  // Base Canvas Background
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, 960, 540);

  // Top App Navbar
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 960, 56);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(0, 55, 960, 1);

  // Mini Logo emblem in navbar
  drawRoundedRect(ctx, 28, 13, 28, 30, 6, '#0A2463');
  ctx.fillStyle = '#F4B400';
  ctx.beginPath();
  ctx.arc(42, 23, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3E92CC';
  ctx.fillRect(35, 31, 14, 6);

  ctx.fillStyle = '#0A2463';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('JEJAK TARKI', 66, 34);

  const navLabels = ['Beranda', 'Direktori', 'Isi Tracer', 'Agenda', 'Panduan', 'Tentang'];
  let navX = 230;
  navLabels.forEach((lbl) => {
    const isSel =
      (screenId === 'direktori' && lbl === 'Direktori') ||
      (screenId === 'tracer' && lbl === 'Isi Tracer');
    ctx.fillStyle = isSel ? '#0A2463' : '#64748B';
    ctx.font = isSel ? 'bold 12.5px sans-serif' : '500 12.5px sans-serif';
    ctx.fillText(lbl, navX, 33);
    if (isSel) {
      ctx.fillStyle = '#0A2463';
      ctx.fillRect(navX, 52, ctx.measureText(lbl).width, 3);
    }
    navX += 78;
  });

  drawRoundedRect(ctx, 785, 12, 145, 32, 8, isDashboard ? '#F4B400' : '#0A2463');
  ctx.fillStyle = isDashboard ? '#0A2463' : '#FFFFFF';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(isDashboard ? 'Dashboard Pengurus' : 'Masuk Pengurus', 800, 32);

  if (screenId === 'direktori') {
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText('Direktori Jejaring Alumni Yayasan Tarakanita', 28, 92);
    ctx.fillStyle = '#475569';
    ctx.font = '12.5px sans-serif';
    ctx.fillText('Temukan alumni berdasarkan Unit Sekolah asal, angkatan, kota, dan profesi.', 28, 112);

    // Filter Box with "Pilih Unit Sekolah" and Grouping Toggle
    drawRoundedRect(ctx, 28, 126, 904, 116, 12, '#FFFFFF', '#E2E8F0');
    drawRoundedRect(ctx, 44, 140, 620, 30, 8, '#F8FAFC', '#CBD5E1');
    ctx.fillStyle = '#94A3B8';
    ctx.font = '12px sans-serif';
    ctx.fillText('Cari nama alumni, unit sekolah Tarakanita, kampus, atau kota...', 58, 159);

    // Mode Toggle: Kelompok Unit Sekolah vs Grid Gabungan
    drawRoundedRect(ctx, 676, 140, 134, 30, 8, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Kelompok Unit', 696, 159);
    drawRoundedRect(ctx, 816, 140, 100, 30, 8, '#F8FAFC', '#CBD5E1');
    ctx.fillStyle = '#475569';
    ctx.fillText('Grid Gabungan', 828, 159);

    // Filter Labels & Dropdowns
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.fillText('Pilih Unit Sekolah', 44, 190);
    ctx.fillText('Status', 310, 190);
    ctx.fillText('Angkatan', 494, 190);
    ctx.fillText('Kota Domisili', 678, 190);

    const filters = [
      { w: 256, x: 44, label: 'Semua Unit Sekolah (13)' },
      { w: 174, x: 310, label: 'Dikonfirmasi Admin' },
      { w: 174, x: 494, label: 'Semua Angkatan' },
      { w: 238, x: 678, label: 'Semua Kota' },
    ];
    filters.forEach((f, idx) => {
      drawRoundedRect(ctx, f.x, 198, f.w, 28, 7, idx === 0 ? '#F0F9FF' : '#F8FAFC', idx === 0 ? '#3E92CC' : '#CBD5E1');
      ctx.fillStyle = '#0A2463';
      ctx.font = idx === 0 ? 'bold 11px sans-serif' : '11px sans-serif';
      ctx.fillText(f.label, f.x + 10, 216);
    });

    // Unit Group Section Banner
    drawRoundedRect(ctx, 28, 256, 904, 40, 10, '#FFFFFF', '#BAE6FD');
    drawRoundedRect(ctx, 40, 265, 22, 22, 6, '#0A2463');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('SMA Tarakanita Citra Raya', 72, 280);
    ctx.fillStyle = '#0369A1';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('· 4 alumni terkelompok', 252, 280);
    ctx.fillStyle = '#3E92CC';
    ctx.fillText('Fokus unit ini saja ->', 798, 280);

    // 3 Profile Cards inside unit group
    const cards = [
      {
        unit: 'SMA Tarakanita Citra Raya',
        name: 'Ignatius Pratama Wijaya',
        akt: 'Angkatan 1 · 2005 · IPA',
        job: 'VP of Engineering · PT Nusantara',
        city: 'Jakarta Selatan, Indonesia',
      },
      {
        unit: 'SMA Tarakanita Citra Raya',
        name: 'Clara Devina Halim',
        akt: 'Angkatan 10 · 2014 · IPA',
        job: 'Senior Product Manager · Grab',
        city: 'Tangerang, Indonesia',
      },
      {
        unit: 'SMA Tarakanita Citra Raya',
        name: 'Kevin Wijaya Santoso',
        akt: 'Angkatan 15 · 2019 · IPS',
        job: 'Financial Analyst · Bank BCA',
        city: 'Tangerang, Indonesia',
      },
    ];

    cards.forEach((c, idx) => {
      const cx = 28 + idx * 308;
      drawRoundedRect(ctx, cx, 308, 290, 210, 14, '#FFFFFF', '#E2E8F0');
      ctx.fillStyle = '#3E92CC';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(c.unit, cx + 18, 334);
      ctx.fillStyle = '#64748B';
      ctx.font = '11px sans-serif';
      ctx.fillText(c.akt, cx + 18, 352);
      ctx.fillStyle = '#0A2463';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(c.name, cx + 18, 376);
      ctx.fillStyle = '#334155';
      ctx.font = '12px sans-serif';
      ctx.fillText(c.job, cx + 18, 404);
      ctx.fillText(`Domisili: ${c.city}`, cx + 18, 424);

      ctx.fillStyle = '#F1F5F9';
      ctx.fillRect(cx + 18, 456, 254, 1);

      drawRoundedRect(ctx, cx + 18, 470, 126, 30, 7, '#F8FAFC', '#E2E8F0');
      ctx.fillStyle = '#64748B';
      ctx.font = '11px sans-serif';
      ctx.fillText('Kontak dilindungi', cx + 32, 489);

      drawRoundedRect(ctx, cx + 166, 470, 106, 30, 7, '#0A2463');
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('Profil Lengkap', cx + 180, 489);
    });
  } else if (screenId === 'tracer') {
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Formulir Pendataan & Tracer Study Mandiri', 28, 95);
    ctx.fillStyle = '#475569';
    ctx.font = '13px sans-serif';
    ctx.fillText('Alumni seluruh Sekolah Yayasan Tarakanita · Anti-Duplikasi & Notifikasi Email Otomatis', 28, 116);

    // Lookup Bar
    drawRoundedRect(ctx, 28, 134, 904, 84, 12, '#FFFFFF', '#E2E8F0');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('Cek Status Konfirmasi atau Perbarui Data Tanpa Duplikasi', 46, 158);
    drawRoundedRect(ctx, 46, 170, 680, 34, 8, '#F8FAFC', '#CBD5E1');
    ctx.fillStyle = '#94A3B8';
    ctx.font = '12px sans-serif';
    ctx.fillText('Masukkan Email atau No. WhatsApp terdaftar...', 60, 191);
    drawRoundedRect(ctx, 740, 170, 174, 34, 8, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('Cek Status & Muat Data', 756, 191);

    // Form Body
    drawRoundedRect(ctx, 28, 232, 904, 282, 14, '#FFFFFF', '#E2E8F0');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('Bagian A · Identitas, Pilih Unit Sekolah & Kontak', 46, 260);

    // Dropdown Pilih Unit Sekolah
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.fillText('Pilih Unit Sekolah (Asal Yayasan Tarakanita) *', 46, 286);
    drawRoundedRect(ctx, 46, 294, 868, 34, 8, '#F0F9FF', '#3E92CC');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('SMA Tarakanita Citra Raya  ▼   (Jakarta, Bengkulu, Lahat, Yogyakarta, Magelang, Surabaya)', 60, 315);

    const fields = [
      { l: 'Nama Lengkap *', v: 'Ignatius Pratama Wijaya' },
      { l: 'Angkatan ke- & Tahun Lulus *', v: 'Angkatan 1 — Lulus Tahun 2005' },
      { l: 'Nomor WhatsApp Aktif *', v: '081290011223 (Disimpan aman di server)' },
      { l: 'Email Aktif * (Penerima Notifikasi)', v: 'tama@alumni-tarki.id' },
    ];
    fields.forEach((f, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const fx = 46 + col * 442;
      const fy = 342 + row * 62;
      ctx.fillStyle = '#475569';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(f.l, fx, fy + 10);
      drawRoundedRect(ctx, fx, fy + 16, 426, 32, 8, '#F8FAFC', '#CBD5E1');
      ctx.fillStyle = '#0F172A';
      ctx.font = '12px sans-serif';
      ctx.fillText(f.v, fx + 12, fy + 36);
    });

    drawRoundedRect(ctx, 684, 468, 230, 36, 9, '#F4B400');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('Kirim Data Tracer Study', 725, 490);
  } else if (screenId === 'koordinator') {
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('Dashboard Koordinator Unit · Info Auto-Kirim & Antrean Per Unit', 28, 88);

    // Info-only Sync Bar (Koordinator cannot push/pull/toggle; header has only Segarkan & Keluar)
    drawRoundedRect(ctx, 28, 100, 904, 44, 10, '#FFFFFF', '#BAE6FD');
    drawRoundedRect(ctx, 40, 108, 340, 28, 7, '#ECFDF5', '#6EE7B7');
    ctx.fillStyle = '#065F46';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.fillText('Info Auto-Kirim Database: Aktif (Setiap 10 Menit)', 54, 126);

    ctx.fillStyle = '#64748B';
    ctx.font = '10.5px sans-serif';
    ctx.fillText('Sinkron terakhir: 09:42 · oleh Super Admin', 396, 126);

    drawRoundedRect(ctx, 730, 108, 92, 28, 7, '#FFFFFF', '#CBD5E1');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.fillText('Segarkan', 752, 126);

    drawRoundedRect(ctx, 830, 108, 88, 28, 7, '#0F172A');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Keluar', 857, 126);

    // Tabs (No Database or Pengaturan Tampilan for Koordinator)
    const tabs = ['Antrean Konfirmasi (2 Baru)', 'Data Alumni (Per Unit)', 'Kelola Agenda (Butuh Acc)'];
    let tx = 28;
    tabs.forEach((t, idx) => {
      drawRoundedRect(ctx, tx, 154, 240, 30, 8, idx === 0 ? '#0A2463' : '#FFFFFF', '#CBD5E1');
      ctx.fillStyle = idx === 0 ? '#FFFFFF' : '#475569';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(t, tx + 16, 173);
      tx += 252;
    });

    // Queue Banner
    drawRoundedRect(ctx, 28, 194, 904, 52, 12, '#FFFFFF', '#E2E8F0');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('Antrean Verifikasi Pendaftaran Alumni Baru (Khusus Unit Sekolah)', 46, 217);
    ctx.fillStyle = '#64748B';
    ctx.font = '11px sans-serif';
    ctx.fillText('Koordinator hanya melihat & mengonfirmasi alumni dari unit sekolah yang sama.', 46, 234);
    drawRoundedRect(ctx, 735, 204, 180, 32, 8, '#F4B400');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('Konfirmasi Semua (2)', 758, 224);

    // 2 Pending Cards
    const pendings = [
      {
        name: 'Rafael Dika Nugroho',
        unit: 'SMA Tarakanita Citra Raya · Akt 21 (2025)',
        study: 'S1 · BINUS University (Data Science)',
        wa: 'WA: 089612345678 · rafael.dika@alumni-tarki.id',
      },
      {
        name: 'Natasha Kirana Putri',
        unit: 'SMA Tarakanita Citra Raya · Akt 22 (2026)',
        study: 'S1 · UPH (Fakultas Kedokteran)',
        wa: 'WA: 081355667788 · natasha.kirana@alumni-tarki.id',
      },
    ];
    pendings.forEach((p, idx) => {
      const px = 28 + idx * 462;
      drawRoundedRect(ctx, px, 258, 442, 258, 14, '#FFFFFF', '#FDE68A');
      drawRoundedRect(ctx, px + 18, 274, 145, 22, 6, '#FEF3C7');
      ctx.fillStyle = '#92400E';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('Menunggu Konfirmasi', px + 30, 289);

      ctx.fillStyle = '#0A2463';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(p.name, px + 18, 318);
      ctx.fillStyle = '#3E92CC';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(p.unit, px + 18, 336);

      drawRoundedRect(ctx, px + 18, 350, 406, 94, 10, '#F8FAFC', '#E2E8F0');
      ctx.fillStyle = '#334155';
      ctx.font = '12px sans-serif';
      ctx.fillText(`Studi: ${p.study}`, px + 32, 374);
      ctx.fillText(p.wa, px + 32, 398);
      ctx.fillStyle = '#64748B';
      ctx.fillText('Data kontak lengkap hanya terlihat oleh Admin & PIC.', px + 32, 422);

      drawRoundedRect(ctx, px + 18, 460, 155, 34, 8, '#0A2463');
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('Konfirmasi & Setujui', px + 34, 481);

      drawRoundedRect(ctx, px + 184, 460, 130, 34, 8, '#ECFDF5', '#6EE7B7');
      ctx.fillStyle = '#065F46';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('Kirim WA', px + 220, 481);

      drawRoundedRect(ctx, px + 324, 460, 100, 34, 8, '#FFFFFF', '#CBD5E1');
      ctx.fillStyle = '#0A2463';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('Cetak PDF', px + 345, 481);
    });
  } else if (screenId === 'admin') {
    // Super Admin Console: Excel/PDF Toolbar, Bulk Edit/PDF/Hapus Bar, Sortable Headers & 10-row Pagination
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText('Dashboard Admin · Dropdown CRUD, Generate Akun, Bulk Edit & Tabel 10 Baris', 28, 86);

    // Top Sync, Backup & Restore Header Bar
    drawRoundedRect(ctx, 28, 98, 904, 42, 10, '#FFFFFF', '#E2E8F0');
    drawRoundedRect(ctx, 38, 105, 162, 28, 7, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('Kirim Data Ke Database', 49, 123);

    drawRoundedRect(ctx, 206, 105, 164, 28, 7, '#FFFFFF', '#CBD5E1');
    ctx.fillStyle = '#0A2463';
    ctx.fillText('Tarik Data Dari Database', 217, 123);

    drawRoundedRect(ctx, 376, 105, 146, 28, 7, '#ECFDF5', '#6EE7B7');
    ctx.fillStyle = '#065F46';
    ctx.fillText('Auto-Kirim 10m (09:15)', 388, 123);

    drawRoundedRect(ctx, 528, 105, 142, 28, 7, '#EFF6FF', '#93C5FD');
    ctx.fillStyle = '#1E40AF';
    ctx.fillText('Notif Email Alumni: ON', 540, 123);

    drawRoundedRect(ctx, 676, 105, 118, 28, 7, '#065F46');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Backup (.json)', 693, 123);

    drawRoundedRect(ctx, 800, 105, 122, 28, 7, '#F0FDF4', '#34D399');
    ctx.fillStyle = '#065F46';
    ctx.fillText('Restore JSON', 822, 123);

    // Data Alumni Toolbar (Excel, PDF & Generate Akun Alumni)
    drawRoundedRect(ctx, 28, 150, 904, 58, 12, '#F0F9FF', '#BAE6FD');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.fillText('DATA ALUMNI: EKSPOR EXCEL/PDF & GENERATE AKUN (LEWATI AKUN ADA)', 44, 173);
    ctx.fillStyle = '#475569';
    ctx.font = '11px sans-serif';
    ctx.fillText('Alumni yang emailnya sudah terdaftar otomatis dilewati · Sandi awal akun baru: tarki123', 44, 192);

    drawRoundedRect(ctx, 536, 161, 134, 34, 8, '#0284C7');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.fillText('Generate Akun', 563, 182);

    drawRoundedRect(ctx, 678, 161, 132, 34, 8, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Unduh Excel', 710, 182);

    drawRoundedRect(ctx, 818, 161, 98, 34, 8, '#F4B400');
    ctx.fillStyle = '#0A2463';
    ctx.fillText('Cetak PDF', 839, 182);

    // Bulk Selection Action Bar: Bulk Edit, Generate Akun, Ekspor ke PDF, Hapus Terpilih
    drawRoundedRect(ctx, 28, 218, 904, 42, 10, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('2 data alumni terpilih', 46, 243);

    drawRoundedRect(ctx, 326, 225, 114, 28, 7, '#FFFFFF');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.fillText('Bulk Edit (2)', 350, 243);

    drawRoundedRect(ctx, 446, 225, 132, 28, 7, '#0EA5E9');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Generate Akun (2)', 463, 243);

    drawRoundedRect(ctx, 584, 225, 130, 28, 7, '#F4B400');
    ctx.fillStyle = '#0A2463';
    ctx.fillText('Ekspor ke PDF (2)', 601, 243);

    drawRoundedRect(ctx, 720, 225, 130, 28, 7, '#DC2626');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Hapus Terpilih (2)', 736, 243);

    drawRoundedRect(ctx, 858, 225, 64, 28, 7, '#1E3A8A', '#60A5FA');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Batal', 876, 243);

    // Sortable Admin Table + Dropdown Action + 10-Row Pagination Footer
    drawRoundedRect(ctx, 28, 270, 904, 244, 12, '#FFFFFF', '#E2E8F0');
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(29, 271, 902, 34);
    drawCheckbox(ctx, 42, 281, false);
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Nama & Kontak ↕', 70, 292);
    ctx.fillText('Unit Sekolah ↑ / Angkatan', 340, 292);
    ctx.fillText('Studi / Karier ↕', 555, 292);
    ctx.fillStyle = '#475569';
    ctx.fillText('Aksi (Edit & Action)', 770, 292);

    const rows = [
      { chk: true, n: 'Ignatius Pratama Wijaya', c: '081290011223 · tama@alumni-tarki.id', u: 'SMA Tarakanita Citra Raya (Akt 1)', k: 'S2 UI · VP Engineering' },
      { chk: true, n: 'Maria Theresia Kusuma', c: '081388124455 · rere@alumni-tarki.id', u: 'SMA Sint Carolus Bengkulu (Akt 4)', k: 'S1 Atma Jaya · Partner KAP' },
      { chk: false, n: 'Clara Devina Halim', c: '081234567890 · clara@alumni-tarki.id', u: 'SMA Tarakanita Gading Serpong (Akt 12)', k: 'S1 NTU · Senior PM' },
    ];
    rows.forEach((r, idx) => {
      const ry = 328 + idx * 46;
      if (r.chk) {
        ctx.fillStyle = '#EFF6FF';
        ctx.fillRect(29, ry - 18, 902, 44);
      }
      ctx.fillStyle = '#F1F5F9';
      ctx.fillRect(29, ry - 19, 902, 1);
      drawCheckbox(ctx, 42, ry - 4, r.chk);

      ctx.fillStyle = '#0A2463';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(r.n, 70, ry);
      ctx.fillStyle = '#475569';
      ctx.font = '10.5px sans-serif';
      ctx.fillText(r.c, 70, ry + 15);
      ctx.fillText(r.u, 340, ry + 5);
      ctx.fillText(r.k, 555, ry + 5);

      drawRoundedRect(ctx, 744, ry - 8, 56, 24, 6, '#EFF6FF', '#93C5FD');
      ctx.fillStyle = '#1D4ED8';
      ctx.font = 'bold 10.5px sans-serif';
      ctx.fillText('Edit', 762, ry + 8);

      drawRoundedRect(ctx, 806, ry - 8, 108, 24, 6, '#FFFFFF', '#CBD5E1');
      ctx.fillStyle = '#0A2463';
      ctx.font = 'bold 10.5px sans-serif';
      ctx.fillText('Action  ▾', 834, ry + 8);
    });

    // Pagination footer bar (Max 10 rows per page)
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(29, 468, 902, 44);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(29, 468, 902, 1);
    ctx.fillStyle = '#475569';
    ctx.font = '11px sans-serif';
    ctx.fillText('Menampilkan 1–10 dari 18 data (Maks. 10 baris per halaman)', 46, 495);

    drawRoundedRect(ctx, 740, 477, 32, 26, 6, '#FFFFFF', '#CBD5E1');
    ctx.fillStyle = '#64748B';
    ctx.fillText('‹', 753, 494);
    drawRoundedRect(ctx, 778, 477, 28, 26, 6, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('1', 789, 494);
    drawRoundedRect(ctx, 812, 477, 28, 26, 6, '#FFFFFF', '#CBD5E1');
    ctx.fillStyle = '#334155';
    ctx.fillText('2', 823, 494);
    drawRoundedRect(ctx, 846, 477, 32, 26, 6, '#FFFFFF', '#CBD5E1');
    ctx.fillText('›', 859, 494);
  } else {
    // Dedicated Screenshot: 'sync' — Tab Database, Minimize Panel/5 Tab & Code.gs, Isi Contoh Data (2/Sekolah) & Code.gs v2.24.0
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText('Tab Database · Minimize 5 Tab & Code.gs, Sinkron 24 Kunci & Code.gs v2.24.0', 28, 88);

    // Sync & Sample Seed Control Card
    drawRoundedRect(ctx, 28, 102, 904, 106, 12, '#FFFFFF', '#BAE6FD');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('Kontrol Sinkronisasi Dua Arah & Tombol Database (Eksklusif Super Admin)', 46, 126);

    drawRoundedRect(ctx, 46, 138, 174, 34, 8, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('Kirim Data Ke Database', 61, 159);

    drawRoundedRect(ctx, 228, 138, 178, 34, 8, '#FFFFFF', '#3E92CC');
    ctx.fillStyle = '#0A2463';
    ctx.fillText('Tarik Data Dari Database', 243, 159);

    drawRoundedRect(ctx, 414, 138, 212, 34, 8, '#F0F9FF', '#3E92CC');
    ctx.fillStyle = '#0A2463';
    ctx.fillText('Isi Contoh Data (2/Sekolah)', 438, 159);

    drawRoundedRect(ctx, 634, 138, 156, 34, 8, '#ECFDF5', '#6EE7B7');
    ctx.fillStyle = '#065F46';
    ctx.fillText('Auto-Kirim 10m: AKTIF', 654, 159);

    drawRoundedRect(ctx, 798, 138, 118, 34, 8, '#059669');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Buka Database', 816, 159);

    ctx.fillStyle = '#64748B';
    ctx.font = '10.5px sans-serif';
    ctx.fillText('Sinkron terakhir: 09 Des 2026 · Panel/5 tab & Code.gs dapat di-Minimize + Pengaturan 24 kunci lengkap.', 46, 192);

    // Link Spreadsheet & Link Web App GS Configuration Card
    drawRoundedRect(ctx, 28, 220, 904, 294, 12, '#FFFFFF', '#E2E8F0');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 13.5px sans-serif';
    ctx.fillText('Pengaturan Link Google Spreadsheet (Otomatis Masuk Code.gs) & Web App GS', 46, 246);

    // Field 1: Link / ID Google Spreadsheet
    ctx.fillStyle = '#065F46';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('1. Link / ID Google Spreadsheet (Otomatis disisipkan ke SPREADSHEET_LINK di Code.gs)', 46, 268);
    drawRoundedRect(ctx, 46, 276, 720, 34, 8, '#ECFDF5', '#34D399');
    ctx.fillStyle = '#064E3B';
    ctx.font = '11.5px sans-serif';
    ctx.fillText('https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit', 60, 297);

    drawRoundedRect(ctx, 776, 276, 138, 34, 8, '#059669');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Buka Database ->', 796, 297);

    // Field 2: Link Web App GS
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('2. Link Web App Google Apps Script (/exec atau shortlink s.id / bit.ly)', 46, 330);
    drawRoundedRect(ctx, 46, 338, 588, 34, 8, '#F8FAFC', '#3E92CC');
    ctx.fillStyle = '#0F172A';
    ctx.font = '11.5px sans-serif';
    ctx.fillText('https://script.google.com/macros/s/AKfycbx...TarakanitaAlumniExec/exec', 60, 359);

    drawRoundedRect(ctx, 646, 338, 120, 34, 8, '#FFFFFF', '#CBD5E1');
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Uji Koneksi', 674, 359);

    drawRoundedRect(ctx, 776, 338, 138, 34, 8, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Simpan Link GS', 798, 359);

    // Blueprint Code.gs v2.24.0 preview footer
    drawRoundedRect(ctx, 46, 386, 868, 114, 10, '#0F172A');
    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 11px monospace';
    ctx.fillText("google-apps-script/Code.gs (v2.24.0) · const SPREADSHEET_LINK = 'https://docs.google.com/...';", 62, 412);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '10.5px monospace';
    ctx.fillText('Sinkron 5 Tab (Minimize/Tampilkan): Data_Alumni (32) + Users (10) + Info_Reuni (13) + Kategori (6) + Pengaturan (24).', 62, 438);
    ctx.fillText('Simpan Link GS: Auto-Tarik & Keluar · Tarik Data: Tarik Tanpa Keluar · Port Lokal: 3000.', 62, 458);
    ctx.fillStyle = '#FBBF24';
    ctx.fillText('Tip: Pengaturan Database sebelum login tersedia tersembunyi di Login (klik logo 3x atau Alt+G).', 62, 482);
  }

  return canvas.toDataURL('image/png');
}

export async function downloadUserManualPdf(roleId: ManualRoleId): Promise<void> {
  const spec = USER_MANUAL_GUIDES.find((g) => g.roleId === roleId) || USER_MANUAL_GUIDES[0];
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const logoData = await getTarkiLogoPngDataUrl(150);

  // Page 1 Cover & Access Summary
  doc.setFillColor(10, 36, 99);
  doc.rect(0, 0, 210, 44, 'F');
  doc.setFillColor(244, 180, 0);
  doc.rect(0, 44, 210, 2, 'F');

  if (logoData) {
    doc.addImage(logoData, 'PNG', 14, 8, 26, 26);
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('DOKUMEN BUKU PANDUAN PENGGUNA · JEJAK TARKI', logoData ? 45 : 14, 14);
  doc.setFontSize(16);
  doc.text(spec.title, logoData ? 45 : 14, 23);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(219, 234, 254);
  doc.text(`Sasaran Pengguna: ${spec.targetAudience}`, logoData ? 45 : 14, 31);
  doc.text(
    `Yayasan Tarakanita · Diperbarui ${new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}`,
    logoData ? 45 : 14,
    37
  );

  doc.setTextColor(10, 36, 99);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Ringkasan Hak Akses & Fitur Utama', 14, 57);

  autoTable(doc, {
    startY: 61,
    head: [['No', 'Kemampuan & Hak Akses Peran Ini']],
    body: spec.accessSummary.map((item, idx) => [idx + 1, item]),
    styles: { fontSize: 9, cellPadding: 3, textColor: [15, 23, 42] },
    headStyles: { fillColor: [62, 146, 204], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 14, halign: 'center', fontStyle: 'bold' } },
  });

  let curY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;

  for (let i = 0; i < spec.chapters.length; i++) {
    const ch = spec.chapters[i];
    if (i > 0 || curY > 115) {
      doc.addPage();
      curY = 18;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(10, 36, 99);
    doc.text(ch.title, 14, curY);
    curY += 6;

    // Render authentic screenshot PNG
    const shotData = renderManualScreenshotPng(ch.screenshotId);
    if (shotData) {
      doc.setDrawColor(203, 213, 225);
      doc.rect(14, curY, 182, 102.5);
      doc.addImage(shotData, 'PNG', 14.3, curY + 0.3, 181.4, 101.9);
      curY += 107;
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(ch.caption, 14, curY);
      curY += 7;
    }

    autoTable(doc, {
      startY: curY,
      head: [['Langkah', 'Instruksi Penggunaan']],
      body: ch.steps.map((st, idx) => [`Langkah ${idx + 1}`, st]),
      styles: { fontSize: 9, cellPadding: 3, textColor: [15, 23, 42] },
      headStyles: { fillColor: [10, 36, 99], textColor: [255, 255, 255], fontStyle: 'bold' },
      columnStyles: { 0: { cellWidth: 28, fontStyle: 'bold', fillColor: [248, 250, 252] } },
    });

    curY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
  }

  // Footer page numbers
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `JEJAK TARKI · Buku Panduan (${spec.roleId.toUpperCase()}) · Pembuat: Antonius Seno Pratomo, S.Kom. · Hal ${p}/${pageCount}`,
      14,
      289
    );
  }

  doc.save(`buku-panduan-jejak-tarki-${spec.roleId}.pdf`);
}
