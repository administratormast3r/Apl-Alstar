import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getTarkiLogoPngDataUrl } from '../components/TarkiLogo';

export type ManualRoleId = 'alumni' | 'koordinator' | 'super_admin';
export type ScreenshotId = 'direktori' | 'tracer' | 'koordinator' | 'admin';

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
    subtitle: 'Panduan penggunaan Direktori Jejaring, Tracer Study Mandiri, dan Kebijakan Privasi',
    targetAudience: 'Seluruh Lulusan Sekolah Yayasan Tarakanita (Angkatan 1 s.d. Terbaru)',
    accessSummary: [
      'Melihat statistik lintas unit sekolah Tarakanita & papan agenda reuni di Beranda.',
      'Mencari dan menyaring alumni pada Direktori berdasarkan Unit Sekolah, Angkatan, Kota, dan Profesi.',
      'Mengisi formulir Tracer Study baru maupun memperbarui data mandiri tanpa membuat duplikasi.',
      'Melihat profil publik alumni dan mencetak ringkasan profil publik (nomor HP & alamat selalu terlindungi).',
    ],
    chapters: [
      {
        title: '1. Menjelajahi Beranda & Direktori Jejaring Alumni',
        caption: 'Tangkapan Layar: Direktori Jejaring Alumni dengan Filter Multi-Sekolah & Perlindungan Privasi',
        screenshotId: 'direktori',
        steps: [
          'Buka menu Direktori pada bilah navigasi atas (atau tab bawah pada layar ponsel).',
          'Gunakan kotak pencarian untuk mencari nama alumni, perguruan tinggi, perusahaan, atau kota domisili.',
          'Gunakan dropdown Unit Sekolah Tarakanita untuk memilih asal sekolah (mis. SMA Tarakanita Citra Raya, SMA Tarakanita 1 Jakarta, Stella Duce Yogyakarta, dll.).',
          'Demi privasi, nomor WhatsApp/telepon, email, alamat rumah, dan tanggal lahir tidak ditampilkan kepada publik. Klik tombol "Profil Lengkap" untuk melihat riwayat studi dan karier alumni atau mencetak ringkasan publik.',
        ],
      },
      {
        title: '2. Mengisi & Memperbarui Data Tracer Study Mandiri',
        caption: 'Tangkapan Layar: Formulir Pendataan Mandiri & Fitur Cek Status Anti-Duplikasi',
        screenshotId: 'tracer',
        steps: [
          'Pilih menu "Isi Tracer". Jika Anda sudah pernah mendaftar, masukkan Email atau Nomor WhatsApp pada kolom "Cek Status & Muat Data" agar data lama otomatis termuat tanpa membuat baris ganda.',
          'Pada Bagian A, pilih Unit Sekolah Yayasan Tarakanita asal Anda, Angkatan/Tahun Lulus, Jurusan, serta isi identitas dan kontak aktif.',
          'Lengkapi Bagian B (Pendidikan Lanjutan), Bagian C (Karier & Wirausaha), dan Bagian D (Kesan/Pesan serta kesediaan menjadi mentor adik kelas).',
          'Klik "Kirim Data Tracer Study". Data berstatus "Menunggu Verifikasi" hingga dikonfirmasi resmi oleh Admin Sekolah atau Koordinator Angkatan.',
        ],
      },
    ],
  },
  {
    roleId: 'koordinator',
    title: 'Buku Panduan Koordinator Angkatan (PIC)',
    subtitle: 'Panduan verifikasi alumni seangkatan, publikasi agenda reuni, dan ekspor rekap angkatan',
    targetAudience: 'Koordinator / Penanggung Jawab (PIC) per Angkatan & Unit Tarakanita',
    accessSummary: [
      'Login melalui tombol "Masuk Pengurus" menggunakan email & kata sandi akun PIC yang diberikan Super Admin.',
      'Mengakses seluruh data kontak alumni (termasuk No. Telepon/WA, Email, Alamat, TTL) khusus dalam cakupan angkatan/unit Anda.',
      'Mengonfirmasi pendaftaran alumni baru serta mengirim pesan konfirmasi WhatsApp.',
      'Membuat pengumuman/agenda reuni khusus angkatan, mengunduh Excel/CSV/PDF, dan mencetak PDF Data Diri per alumni.',
    ],
    chapters: [
      {
        title: '1. Memeriksa Antrean & Mengonfirmasi Pendaftaran Alumni',
        caption: 'Tangkapan Layar: Panel Antrean Konfirmasi & Verifikasi Data Alumni pada Dashboard PIC',
        screenshotId: 'koordinator',
        steps: [
          'Klik tombol "Masuk Pengurus" di pojok kanan atas, masukkan kredensial PIC Anda, lalu masuk ke tab "Antrean Konfirmasi".',
          'Periksa data pendaftar baru yang berstatus Menunggu Verifikasi (termasuk Unit Sekolah, Jurusan, Studi/Karier, dan Nomor WhatsApp).',
          'Klik tombol "Konfirmasi & Setujui" untuk mengesahkan alumni ke Direktori Publik, atau klik "Konfirmasi Semua" untuk verifikasi massal.',
          'Gunakan tombol "Kirim WA Konfirmasi" untuk menyapa dan memberi tahu alumni bahwa datanya telah resmi diverifikasi.',
        ],
      },
      {
        title: '2. Ekspor Rekap Angkatan & Cetak PDF Data Diri Alumni',
        caption: 'Tangkapan Layar: Ekspor Data Tampilan Saat Ini & Tombol Cetak PDF Data Diri untuk Arsip',
        screenshotId: 'admin',
        steps: [
          'Buka tab "Data Alumni & Ekspor Laporan". Anda dapat memfilter alumni berdasarkan perguruan tinggi, status verifikasi, atau pencarian nama.',
          'Klik "Unduh Excel (.xlsx)" atau "Unduh CSV" untuk mengunduh data tampilan saat ini beserta statistik akreditasi.',
          'Untuk mengarsipkan biodata satu alumni tertentu, klik tombol "Cetak PDF" (atau klik Detail -> "Cetak PDF Data Diri") untuk mengunduh lembar biodata A4 lengkap dengan kontak resmi.',
          'Buka tab "Kelola Agenda Reuni" untuk memposting jadwal temu kangen atau bakti sosial khusus angkatan Anda.',
        ],
      },
    ],
  },
  {
    roleId: 'super_admin',
    title: 'Buku Panduan Super Admin Sekolah & Yayasan',
    subtitle: 'Panduan tata kelola seluruh unit Tarakanita, RBAC PIC, pelaporan akreditasi, dan koneksi database',
    targetAudience: 'Tim Humas, IT Sekolah, & Pengurus Pusat Yayasan Tarakanita',
    accessSummary: [
      'Akses penuh lintas seluruh Unit Sekolah Yayasan Tarakanita (Citra Raya, Jakarta, Serpong, Yogyakarta, Magelang, Surabaya) dan seluruh Angkatan.',
      'Mengelola akun Koordinator Angkatan (tambah akun, ubah cakupan, nonaktifkan, atau reset kata sandi) di tab Manajemen Akun PIC.',
      'Mengatur koneksi database Google Spreadsheet & Google Apps Script (eksklusif hanya tersedia di Panel Admin, tersembunyi dari publik).',
      'Menghasilkan laporan Excel 3-sheet akreditasi, CSV, PDF Rekap, dan Arsip PDF Data Diri per alumni.',
    ],
    chapters: [
      {
        title: '1. Tata Kelola Data Lintas Sekolah & Pelaporan Akreditasi',
        caption: 'Tangkapan Layar: Konsol Super Admin — Filter Unit Sekolah, Tabel Lengkap & Ekspor Laporan',
        screenshotId: 'admin',
        steps: [
          'Masuk sebagai Super Admin melalui tombol "Masuk Pengurus". Gunakan filter Unit Sekolah Tarakanita, Angkatan, Kampus, atau Status pada tab "Data Alumni & Ekspor Laporan".',
          'Pada tabel Admin, seluruh informasi sensitif (Nomor WhatsApp, Email, TTL, dan Alamat Rumah) tampil penuh untuk keperluan administrasi resmi.',
          'Klik "Unduh Excel (.xlsx)" pada kotak "Ekspor Tampilan Saat Ini" untuk memperoleh file Excel 3-sheet (Data Lengkap, Statistik Akreditasi, Rekap per Angkatan).',
          'Klik tombol "Detail" lalu "Cetak PDF Data Diri" (atau ikon cetak pada baris tabel) untuk mencetak arsip biodata formal per alumni dalam format A4.',
        ],
      },
      {
        title: '2. Manajemen Akun PIC & Koneksi Google Spreadsheet (Khusus Admin)',
        caption: 'Tangkapan Layar: Antrean Verifikasi & Pengaturan Koneksi Database Eksklusif Admin',
        screenshotId: 'koordinator',
        steps: [
          'Buka tab "Manajemen Akun PIC" untuk mendaftarkan Koordinator Angkatan baru, menentukan cakupan angkatan, atau mereset kata sandi PIC yang lupa.',
          'Pengaturan koneksi database Google Sheets kini ditempatkan secara aman dan eksklusif di dalam Dashboard Admin (tab "Google Sheets & Code.gs"). Pengunjung umum tidak dapat melihat atau mengubah pengaturan koneksi.',
          'Di tab "Google Sheets & Code.gs", klik tombol "Buka Wizard Koneksi & Template" untuk mengunduh template Spreadsheet 3 tab, menyalin skrip Code.gs, serta menguji dan menyimpan URL Web App Deployment (/exec).',
          'Untuk deployment server lokal sekolah, jalankan aplikasi pada port 9630 (npm start / npm run preview). Untuk aplikasi Android (.apk), gunakan workflow GitHub Actions yang telah tersedia.',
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

export function renderManualScreenshotPng(screenId: ScreenshotId): string {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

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

  const navLabels = ['Beranda', 'Direktori', 'Isi Tracer', 'Agenda', 'Panduan'];
  let navX = 240;
  navLabels.forEach((lbl) => {
    const isSel =
      (screenId === 'direktori' && lbl === 'Direktori') ||
      (screenId === 'tracer' && lbl === 'Isi Tracer');
    ctx.fillStyle = isSel ? '#0A2463' : '#64748B';
    ctx.font = isSel ? 'bold 13px sans-serif' : '500 13px sans-serif';
    ctx.fillText(lbl, navX, 33);
    if (isSel) {
      ctx.fillStyle = '#0A2463';
      ctx.fillRect(navX, 52, ctx.measureText(lbl).width, 3);
    }
    navX += 82;
  });

  drawRoundedRect(
    ctx,
    785,
    12,
    145,
    32,
    8,
    screenId === 'admin' || screenId === 'koordinator' ? '#F4B400' : '#0A2463'
  );
  ctx.fillStyle = screenId === 'admin' || screenId === 'koordinator' ? '#0A2463' : '#FFFFFF';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(
    screenId === 'admin' || screenId === 'koordinator' ? 'Dashboard Pengurus' : 'Masuk Pengurus',
    800,
    32
  );

  if (screenId === 'direktori') {
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Direktori Jejaring Alumni Sekolah Tarakanita', 28, 95);
    ctx.fillStyle = '#475569';
    ctx.font = '13px sans-serif';
    ctx.fillText('Temukan teman seangkatan & jejaring profesional seluruh unit Tarakanita.', 28, 116);

    // Privacy Shield Notice
    drawRoundedRect(ctx, 28, 130, 904, 38, 10, '#F0F9FF', '#BAE6FD');
    ctx.fillStyle = '#0369A1';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(
      'Privasi Terlindungi: Nomor HP/WhatsApp, Email, TTL, dan Alamat Rumah tidak ditampilkan di publik.',
      46,
      153
    );

    // Filter Box
    drawRoundedRect(ctx, 28, 182, 904, 88, 12, '#FFFFFF', '#E2E8F0');
    drawRoundedRect(ctx, 44, 196, 872, 30, 8, '#F8FAFC', '#CBD5E1');
    ctx.fillStyle = '#94A3B8';
    ctx.font = '12px sans-serif';
    ctx.fillText('Cari nama alumni, unit sekolah Tarakanita, kampus, atau kota...', 58, 215);

    const filters = ['Semua Sekolah Tarakanita', 'Dikonfirmasi Admin', 'Semua Angkatan', 'Semua Kota'];
    filters.forEach((f, idx) => {
      drawRoundedRect(ctx, 44 + idx * 220, 234, 212, 26, 7, '#F8FAFC', '#CBD5E1');
      ctx.fillStyle = '#0A2463';
      ctx.font = '11px sans-serif';
      ctx.fillText(f, 54 + idx * 220, 251);
    });

    // 3 Profile Cards
    const cards = [
      {
        unit: 'SMA Tarakanita Citra Raya',
        name: 'Ignatius Pratama Wijaya',
        akt: 'Angkatan 1 · 2005 · IPA',
        job: 'VP of Engineering · PT Nusantara Digital',
        city: 'Jakarta Selatan, Indonesia',
      },
      {
        unit: 'SMA Tarakanita 1 Jakarta',
        name: 'Maria Theresia Kusuma',
        akt: 'Angkatan 1 · 2005 · IPS',
        job: 'Managing Partner · KAP Kusuma & Rekan',
        city: 'Jakarta Selatan, Indonesia',
      },
      {
        unit: 'SMA Stella Duce 1 Yogyakarta',
        name: 'Veronika Larasati Gunawan',
        akt: 'Angkatan 6 · 2010 · Bahasa',
        job: 'Creative Director · Studio Aksara Visual',
        city: 'Bandung, Indonesia',
      },
    ];

    cards.forEach((c, idx) => {
      const cx = 28 + idx * 308;
      drawRoundedRect(ctx, cx, 286, 290, 224, 14, '#FFFFFF', '#E2E8F0');
      ctx.fillStyle = '#3E92CC';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(c.unit, cx + 18, 312);
      ctx.fillStyle = '#64748B';
      ctx.font = '11px sans-serif';
      ctx.fillText(c.akt, cx + 18, 330);
      ctx.fillStyle = '#0A2463';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(c.name, cx + 18, 354);
      ctx.fillStyle = '#334155';
      ctx.font = '12px sans-serif';
      ctx.fillText(c.job, cx + 18, 382);
      ctx.fillText(`Domisili: ${c.city}`, cx + 18, 402);

      // Footer line
      ctx.fillStyle = '#F1F5F9';
      ctx.fillRect(cx + 18, 444, 254, 1);

      drawRoundedRect(ctx, cx + 18, 460, 126, 30, 7, '#F8FAFC', '#E2E8F0');
      ctx.fillStyle = '#64748B';
      ctx.font = '11px sans-serif';
      ctx.fillText('Kontak dilindungi', cx + 32, 479);

      drawRoundedRect(ctx, cx + 166, 460, 106, 30, 7, '#0A2463');
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('Profil Lengkap', cx + 180, 479);
    });
  } else if (screenId === 'tracer') {
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Formulir Pendataan & Tracer Study Mandiri', 28, 95);
    ctx.fillStyle = '#475569';
    ctx.font = '13px sans-serif';
    ctx.fillText('Alumni seluruh Sekolah Yayasan Tarakanita · Anti-Duplikasi via Email / WhatsApp', 28, 116);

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
    ctx.fillText('Bagian A · Identitas, Asal Sekolah & Kontak', 46, 260);

    // Dropdown Asal Sekolah
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Asal Sekolah / Unit Yayasan Tarakanita *', 46, 286);
    drawRoundedRect(ctx, 46, 294, 868, 34, 8, '#F8FAFC', '#3E92CC');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('SMA Tarakanita Citra Raya  (Pilihan Unit: Jakarta, Serpong, Yogyakarta, Magelang, Surabaya)', 60, 315);

    // Two column inputs
    const fields = [
      { l: 'Nama Lengkap *', v: 'Ignatius Pratama Wijaya' },
      { l: 'Angkatan ke- & Tahun Lulus *', v: 'Angkatan 1 — Lulus Tahun 2005' },
      { l: 'Nomor WhatsApp Aktif *', v: '081290011223 (Disimpan aman di server)' },
      { l: 'Status Studi & Perguruan Tinggi', v: 'S2 · Universitas Indonesia' },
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

    // Submit CTA
    drawRoundedRect(ctx, 684, 468, 230, 36, 9, '#F4B400');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('Kirim Data Tracer Study', 725, 490);
  } else if (screenId === 'koordinator') {
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText('Dashboard Pengurus · Antrean Konfirmasi Alumni', 28, 92);

    // Tabs
    const tabs = ['Antrean Konfirmasi (2 Baru)', 'Data Alumni & Ekspor', 'Kelola Agenda', 'Koneksi Sheets'];
    let tx = 28;
    tabs.forEach((t, idx) => {
      drawRoundedRect(ctx, tx, 108, 200, 32, 8, idx === 0 ? '#0A2463' : '#FFFFFF', '#CBD5E1');
      ctx.fillStyle = idx === 0 ? '#FFFFFF' : '#475569';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(t, tx + 14, 128);
      tx += 210;
    });

    // Queue Banner
    drawRoundedRect(ctx, 28, 154, 904, 54, 12, '#FFFFFF', '#E2E8F0');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('Antrean Verifikasi Pendaftaran Alumni Baru', 46, 178);
    ctx.fillStyle = '#64748B';
    ctx.font = '11px sans-serif';
    ctx.fillText('Periksa keabsahan data sebelum diterbitkan ke Direktori Publik.', 46, 196);
    drawRoundedRect(ctx, 735, 165, 180, 32, 8, '#F4B400');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('Konfirmasi Semua (2)', 758, 185);

    // 2 Pending Cards
    const pendings = [
      {
        name: 'Rafael Dika Nugroho',
        unit: 'SMA Tarakanita Citra Raya · Akt 21 (2025)',
        study: 'S1 · BINUS University (Data Science)',
        wa: 'WA: 6289612345678 · rafael.dika@alumni-tarki.id',
      },
      {
        name: 'Natasha Kirana Putri',
        unit: 'SMA Tarakanita Gading Serpong · Akt 22 (2026)',
        study: 'S1 · UPH (Fakultas Kedokteran)',
        wa: 'WA: 6281355667788 · natasha.kirana@alumni-tarki.id',
      },
    ];
    pendings.forEach((p, idx) => {
      const px = 28 + idx * 462;
      drawRoundedRect(ctx, px, 224, 442, 280, 14, '#FFFFFF', '#FDE68A');
      drawRoundedRect(ctx, px + 18, 240, 145, 22, 6, '#FEF3C7');
      ctx.fillStyle = '#92400E';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('Menunggu Konfirmasi', px + 30, 255);

      ctx.fillStyle = '#0A2463';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(p.name, px + 18, 286);
      ctx.fillStyle = '#3E92CC';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(p.unit, px + 18, 306);

      drawRoundedRect(ctx, px + 18, 322, 406, 102, 10, '#F8FAFC', '#E2E8F0');
      ctx.fillStyle = '#334155';
      ctx.font = '12px sans-serif';
      ctx.fillText(`Studi: ${p.study}`, px + 32, 348);
      ctx.fillText(p.wa, px + 32, 372);
      ctx.fillStyle = '#64748B';
      ctx.fillText('Data kontak lengkap hanya terlihat oleh Admin & PIC.', px + 32, 398);

      drawRoundedRect(ctx, px + 18, 444, 155, 34, 8, '#0A2463');
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('Konfirmasi & Setujui', px + 34, 465);

      drawRoundedRect(ctx, px + 184, 444, 130, 34, 8, '#ECFDF5', '#6EE7B7');
      ctx.fillStyle = '#065F46';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('Kirim WA', px + 220, 465);

      drawRoundedRect(ctx, px + 324, 444, 100, 34, 8, '#FFFFFF', '#CBD5E1');
      ctx.fillStyle = '#0A2463';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('Cetak PDF', px + 345, 465);
    });
  } else {
    // Super Admin Console
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('Super Admin Tarakanita · Data Alumni, Ekspor & Koneksi Spreadsheet', 28, 90);

    // 4 KPIs
    const kpis = [
      { l: 'Total Alumni', v: '12' },
      { l: 'Terverifikasi', v: '10' },
      { l: 'Unit Sekolah', v: '7 Unit' },
      { l: 'Koneksi Database', v: 'Admin Only' },
    ];
    kpis.forEach((k, idx) => {
      drawRoundedRect(ctx, 28 + idx * 229, 104, 215, 64, 10, '#FFFFFF', '#E2E8F0');
      ctx.fillStyle = '#64748B';
      ctx.font = '11px sans-serif';
      ctx.fillText(k.l, 42 + idx * 229, 126);
      ctx.fillStyle = '#0A2463';
      ctx.font = 'bold 19px sans-serif';
      ctx.fillText(k.v, 42 + idx * 229, 153);
    });

    // Export Toolbar
    drawRoundedRect(ctx, 28, 180, 904, 72, 12, '#F0F9FF', '#BAE6FD');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('EKSPOR TAMPILAN SAAT INI UNTUK LAPORAN SEKOLAH', 44, 205);
    ctx.fillStyle = '#475569';
    ctx.font = '11px sans-serif';
    ctx.fillText('Unduh data terfilter ke Excel (3-sheet), CSV, atau Cetak PDF Arsip per alumni.', 44, 224);

    drawRoundedRect(ctx, 515, 196, 145, 36, 8, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Unduh Excel (.xlsx)', 535, 218);

    drawRoundedRect(ctx, 670, 196, 115, 36, 8, '#FFFFFF', '#CBD5E1');
    ctx.fillStyle = '#334155';
    ctx.fillText('Unduh CSV', 696, 218);

    drawRoundedRect(ctx, 795, 196, 120, 36, 8, '#F4B400');
    ctx.fillStyle = '#0A2463';
    ctx.fillText('Unduh PDF', 822, 218);

    // Full Admin Table
    drawRoundedRect(ctx, 28, 266, 904, 246, 12, '#FFFFFF', '#E2E8F0');
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(29, 267, 902, 34);
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Nama & Kontak Lengkap (Admin)', 44, 288);
    ctx.fillText('Unit Sekolah & Angkatan', 330, 288);
    ctx.fillText('Studi / Karier', 560, 288);
    ctx.fillText('Aksi & Arsip PDF', 765, 288);

    const rows = [
      { n: 'Ignatius Pratama Wijaya', c: '6281290011223 · tama@alumni-tarki.id', u: 'SMA Tarakanita Citra Raya (Akt 1)', k: 'S2 UI · VP Engineering' },
      { n: 'Maria Theresia Kusuma', c: '6281388124455 · rere@alumni-tarki.id', u: 'SMA Tarakanita 1 Jakarta (Akt 1)', k: 'S1 Atma Jaya · Partner KAP' },
      { n: 'Clara Devina Halim', c: '6281234567890 · clara@alumni-tarki.id', u: 'SMA Tarakanita Gading Serpong (Akt 12)', k: 'S1 NTU · Senior PM' },
      { n: 'Yohanes Krisna Adi', c: '6282199887766 · krisna@alumni-tarki.id', u: 'SMA Tarakanita Magelang (Akt 14)', k: 'S1 Sanata Dharma · Guru' },
    ];
    rows.forEach((r, idx) => {
      const ry = 326 + idx * 46;
      ctx.fillStyle = '#F1F5F9';
      ctx.fillRect(29, ry - 20, 902, 1);
      ctx.fillStyle = '#0A2463';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(r.n, 44, ry);
      ctx.fillStyle = '#475569';
      ctx.font = '10.5px sans-serif';
      ctx.fillText(r.c, 44, ry + 15);
      ctx.fillText(r.u, 330, ry + 5);
      ctx.fillText(r.k, 560, ry + 5);

      drawRoundedRect(ctx, 765, ry - 8, 86, 24, 6, '#0A2463');
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('Cetak PDF', 782, ry + 8);

      drawRoundedRect(ctx, 858, ry - 8, 56, 24, 6, '#FFFFFF', '#CBD5E1');
      ctx.fillStyle = '#334155';
      ctx.fillText('Edit', 876, ry + 8);
    });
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
      `JEJAK TARKI · Buku Panduan Resmi (${spec.roleId.toUpperCase()}) · Halaman ${p} dari ${pageCount}`,
      14,
      289
    );
  }

  doc.save(`buku-panduan-jejak-tarki-${spec.roleId}.pdf`);
}
