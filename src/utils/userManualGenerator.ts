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
    subtitle: 'Panduan penggunaan Direktori Per Unit Sekolah, Tracer Study Mandiri, dan Kebijakan Privasi',
    targetAudience: 'Seluruh Lulusan Sekolah Yayasan Tarakanita (Angkatan 1 s.d. Terbaru)',
    accessSummary: [
      'Melihat statistik lintas unit sekolah Yayasan Tarakanita & papan agenda reuni di Beranda.',
      'Menyaring Direktori menggunakan filter "Pilih Unit Sekolah", Angkatan, Kota, dan Profesi.',
      'Mengelompokkan daftar alumni per Unit Sekolah ("Kelompok Unit Sekolah") atau tampilan "Grid Gabungan".',
      'Mengisi formulir Tracer Study dengan pemilihan "Pilih Unit Sekolah *" & fitur anti-duplikasi.',
    ],
    chapters: [
      {
        title: '1. Menjelajahi Direktori dengan Filter & Pengelompokan Unit Sekolah',
        caption: 'Tangkapan Layar: Direktori Jejaring Alumni — Filter "Pilih Unit Sekolah" & Tampilan Kelompok Unit',
        screenshotId: 'direktori',
        steps: [
          'Buka menu Direktori pada bilah navigasi atas (atau tab bawah pada layar ponsel).',
          'Gunakan dropdown "Pilih Unit Sekolah" untuk menyaring alumni berdasarkan asal sekolah Yayasan Tarakanita (mis. SMA Tarakanita Citra Raya, SMA Tarakanita 1 Jakarta, Stella Duce 1 Yogyakarta, dll.).',
          'Aktifkan mode "Kelompok Unit Sekolah" agar daftar alumni otomatis tersusun rapi per sekolah asal, atau pilih "Grid Gabungan" untuk melihat semua unit dalam satu daftar.',
          'Demi privasi, nomor WhatsApp/telepon, email, alamat rumah, dan tanggal lahir disembunyikan dari publik. Klik "Profil Lengkap" untuk melihat riwayat studi dan karier alumni.',
        ],
      },
      {
        title: '2. Mengisi & Memperbarui Data Tracer Study Mandiri',
        caption: 'Tangkapan Layar: Formulir Pendataan Mandiri — Pilihan Unit Sekolah & Cek Status Anti-Duplikasi',
        screenshotId: 'tracer',
        steps: [
          'Pilih menu "Isi Tracer". Jika sudah pernah terdaftar, masukkan Email atau Nomor WhatsApp pada kolom "Cek Status & Muat Data" agar data lama otomatis termuat tanpa membuat duplikasi.',
          'Pada Bagian A, wajib pilih unit asal pada kolom "Pilih Unit Sekolah (Asal Yayasan Tarakanita) *", lalu lengkapi Angkatan/Tahun Lulus, Jurusan, serta kontak aktif.',
          'Lengkapi Bagian B (Pendidikan Lanjutan), Bagian C (Karier & Wirausaha), dan Bagian D (Kesan/Pesan serta kesediaan menjadi mentor adik kelas).',
          'Klik "Kirim Data Tracer Study". Apabila notifikasi email otomatis diaktifkan Admin, email konfirmasi pendaftaran akan dikirim ke alamat email pendaftar.',
        ],
      },
    ],
  },
  {
    roleId: 'koordinator',
    title: 'Buku Panduan Koordinator Angkatan (PIC)',
    subtitle: 'Panduan verifikasi alumni, seleksi massal (checkbox), backup JSON, dan sinkronisasi GS',
    targetAudience: 'Koordinator / Penanggung Jawab (PIC) per Angkatan & Unit Tarakanita',
    accessSummary: [
      'Login melalui tombol "Masuk Pengurus" menggunakan email & kata sandi PIC yang diberikan Super Admin.',
      'Mengonfirmasi pendaftaran alumni baru serta mengirim pesan konfirmasi WhatsApp.',
      'Menandai banyak alumni dengan checkbox untuk "Ekspor ke PDF", "Ekspor ke CSV", atau "Hapus Terpilih" secara massal.',
      'Melakukan "Backup JSON" manual serta "Print Pemberkasan" atau "PDF Data Diri" per alumni.',
    ],
    chapters: [
      {
        title: '1. Memeriksa Antrean & Mengonfirmasi Pendaftaran Alumni',
        caption: 'Tangkapan Layar: Dashboard PIC — Bilah Sinkronisasi GS & Panel Antrean Konfirmasi Alumni Baru',
        screenshotId: 'koordinator',
        steps: [
          'Klik "Masuk Pengurus" di pojok kanan atas, masukkan kredensial PIC Anda, lalu buka tab "Antrean Konfirmasi".',
          'Periksa data pendaftar baru yang berstatus Menunggu Verifikasi (termasuk Unit Sekolah, Jurusan, Studi/Karier, dan Nomor WhatsApp).',
          'Klik "Konfirmasi & Setujui" untuk mengesahkan alumni ke Direktori Publik, atau klik "Konfirmasi Semua" untuk verifikasi massal.',
          'Gunakan "Print" atau "PDF" pada kartu pendaftar apabila membutuhkan berkas fisik/arsip pemberkasan secara langsung.',
        ],
      },
      {
        title: '2. Seleksi Checkbox (PDF/CSV/Hapus Massal), Backup JSON & Print Pemberkasan',
        caption: 'Tangkapan Layar: Tab Data Alumni — Checkbox Seleksi Massal (PDF & CSV), Backup JSON & Print Pemberkasan',
        screenshotId: 'admin',
        steps: [
          'Buka tab "Data Alumni & Ekspor". Gunakan checkbox pada header tabel untuk memilih seluruh data terfilter atau centang baris alumni tertentu.',
          'Saat satu atau lebih baris dicentang, bilah aksi massal akan muncul dengan tombol "Ekspor ke PDF" (laporan rekapitulasi PDF data terpilih), "Ekspor ke CSV", dan "Hapus Terpilih".',
          'Klik tombol "Backup Database (.json)" (atau tombol "Backup JSON" di header dashboard) kapan saja untuk menyimpan arsip lokal database alumni berformat .json.',
          'Pada setiap baris tabel maupun jendela Detail Alumni, klik "Print" (atau "Print Pemberkasan") untuk mencetak lembar biodata resmi lengkap dengan kolom tanda tangan pemberkasan, atau "PDF Data Diri" untuk unduhan PDF A4.',
        ],
      },
    ],
  },
  {
    roleId: 'super_admin',
    title: 'Buku Panduan Super Admin Sekolah & Yayasan',
    subtitle: 'Panduan tata kelola multi-unit, seleksi massal PDF/CSV, print pemberkasan, email notif, & sinkronisasi GS',
    targetAudience: 'Tim Humas, IT Sekolah, & Pengurus Pusat Yayasan Tarakanita',
    accessSummary: [
      'Akses penuh lintas seluruh Unit Sekolah Yayasan Tarakanita beserta filter "Pilih Unit Sekolah" dan RBAC PIC.',
      'Seleksi massal berbasis checkbox pada tabel alumni untuk "Ekspor ke PDF", "Ekspor ke CSV", dan "Hapus Terpilih", plus "Backup Database (.json)" manual.',
      'Fitur "Print Pemberkasan" langsung ke printer dan "PDF Data Diri" per alumni untuk arsip administrasi sekolah.',
      'Kontrol sakelar "Notifikasi Email Alumni Baru", sinkronisasi "Kirim/Tarik Data GS", "Auto-Kirim 10 Menit", dan pengaturan Link Web App GS.',
    ],
    chapters: [
      {
        title: '1. Data Lintas Sekolah, Laporan PDF Terpilih, Print Pemberkasan & Backup JSON',
        caption: 'Tangkapan Layar: Konsol Super Admin — Filter Unit, Checkbox Ekspor PDF/CSV, Print Pemberkasan & Backup JSON',
        screenshotId: 'admin',
        steps: [
          'Masuk sebagai Super Admin melalui "Masuk Pengurus". Gunakan filter "Pilih Unit Sekolah", Angkatan, Kampus, atau Status di tab "Data Alumni & Ekspor".',
          'Centang checkbox pada baris tabel untuk memilih beberapa alumni, lalu klik "Ekspor ke PDF" untuk mencetak laporan rekapitulasi PDF khusus alumni terpilih, "Ekspor ke CSV", atau "Hapus Terpilih".',
          'Klik "Print" pada baris tabel (atau "Print Pemberkasan" di Detail Alumni) untuk mencetak lembar pemberkasan formal berlogo Tarakanita dengan ruang tanda tangan.',
          'Klik "Backup Database (.json)" untuk menyimpan cadangan penuh database ke penyimpanan lokal komputer/perangkat.',
        ],
      },
      {
        title: '2. Antrean Verifikasi & Manajemen Akun Koordinator (PIC)',
        caption: 'Tangkapan Layar: Antrean Konfirmasi Alumni Baru & Panel Kontrol Pengurus Yayasan',
        screenshotId: 'koordinator',
        steps: [
          'Gunakan tab "Antrean Konfirmasi" untuk memverifikasi pendaftar baru lintas sekolah atau menyetujui seluruh antrean sekaligus.',
          'Buka tab "Manajemen Akun PIC" untuk mendaftarkan Koordinator Angkatan baru, mengatur cakupan angkatan, menonaktifkan akun, atau mereset kata sandi PIC.',
          'Buka tab "Kelola Agenda Reuni" untuk menerbitkan agenda reuni akbar, temu kangen unit, maupun bakti sosial alumni.',
          'Semua perubahan data di Dashboard Admin otomatis tersimpan secara lokal dan dapat langsung dikirim ke Google Sheets.',
        ],
      },
      {
        title: '3. Sinkronisasi GS (Push/Pull), Auto-Kirim 10 Menit, Link Web App GS & Notifikasi Email',
        caption: 'Tangkapan Layar: Tab Google Sheets & Code.gs — Link Web App GS, Push/Pull & Toggle Notif Email',
        screenshotId: 'sync',
        steps: [
          'Pada bilah sinkronisasi di atas Dashboard, tersedia tombol "Kirim Data ke GS" (Push data lokal ke Spreadsheet), "Tarik Data dari GS" (Pull data terbaru dari Spreadsheet), dan toggle "Auto-Kirim 10 Menit" dengan hitungan mundur otomatis.',
          'Gunakan sakelar "Notifikasi Email Alumni Baru" di panel atas untuk mengaktifkan atau menonaktifkan pengiriman email otomatis saat ada alumni baru mendaftar melalui Tracer Study.',
          'Buka tab "Google Sheets & Code.gs" (atau klik "Buka Wizard Koneksi & Template"), tempelkan skrip Code.gs ke Apps Script Google Sheets Anda, lalu masukkan "Link Web App Google Apps Script (/exec)" dan klik "Uji Koneksi" serta "Simpan Link GS".',
          'Skrip Code.gs di bagian bawah tab dapat langsung disalin lengkap untuk mendukung Push/Pull sync, penghapusan massal, dan kontrol notifikasi email.',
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
      { w: 256, x: 44, label: 'Semua Unit Sekolah (12)' },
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
    ctx.fillText('SMA Tarakanita Citra Raya  ▼   (Jakarta, Gading Serpong, Yogyakarta, Magelang, Surabaya)', 60, 315);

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
    ctx.fillText('Dashboard Pengurus · Sinkronisasi & Antrean Konfirmasi', 28, 88);

    // Sync & Notif Control Bar
    drawRoundedRect(ctx, 28, 100, 904, 44, 10, '#FFFFFF', '#BAE6FD');
    drawRoundedRect(ctx, 40, 108, 140, 28, 7, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Kirim Data ke GS', 58, 126);

    drawRoundedRect(ctx, 188, 108, 145, 28, 7, '#FFFFFF', '#CBD5E1');
    ctx.fillStyle = '#0A2463';
    ctx.fillText('Tarik Data dari GS', 206, 126);

    drawRoundedRect(ctx, 342, 108, 204, 28, 7, '#ECFDF5', '#6EE7B7');
    ctx.fillStyle = '#065F46';
    ctx.fillText('Auto-Kirim 10m: Aktif (08:42)', 356, 126);

    drawRoundedRect(ctx, 700, 108, 220, 28, 7, '#FEF3C7', '#FDE68A');
    ctx.fillStyle = '#92400E';
    ctx.fillText('Notif Email Alumni Baru: AKTIF', 716, 126);

    // Tabs
    const tabs = ['Antrean Konfirmasi (2 Baru)', 'Data Alumni & Ekspor', 'Kelola Agenda', 'Google Sheets & Code.gs'];
    let tx = 28;
    tabs.forEach((t, idx) => {
      drawRoundedRect(ctx, tx, 154, 200, 30, 8, idx === 0 ? '#0A2463' : '#FFFFFF', '#CBD5E1');
      ctx.fillStyle = idx === 0 ? '#FFFFFF' : '#475569';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(t, tx + 14, 173);
      tx += 210;
    });

    // Queue Banner
    drawRoundedRect(ctx, 28, 194, 904, 52, 12, '#FFFFFF', '#E2E8F0');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('Antrean Verifikasi Pendaftaran Alumni Baru', 46, 217);
    ctx.fillStyle = '#64748B';
    ctx.font = '11px sans-serif';
    ctx.fillText('Periksa keabsahan data sebelum diterbitkan ke Direktori Publik.', 46, 234);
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
    // Super Admin Console with Checkboxes, Bulk PDF/CSV, Print Pemberkasan & Backup JSON
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText('Dashboard Admin · Laporan PDF Terpilih, Print Pemberkasan & Backup JSON', 28, 86);

    // Top Sync & Backup Bar
    drawRoundedRect(ctx, 28, 98, 904, 42, 10, '#FFFFFF', '#E2E8F0');
    drawRoundedRect(ctx, 40, 105, 130, 28, 7, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Kirim Data ke GS', 56, 123);

    drawRoundedRect(ctx, 178, 105, 134, 28, 7, '#FFFFFF', '#CBD5E1');
    ctx.fillStyle = '#0A2463';
    ctx.fillText('Tarik Data dari GS', 194, 123);

    drawRoundedRect(ctx, 320, 105, 184, 28, 7, '#ECFDF5', '#6EE7B7');
    ctx.fillStyle = '#065F46';
    ctx.fillText('Auto-Kirim 10m (09:15)', 336, 123);

    drawRoundedRect(ctx, 514, 105, 224, 28, 7, '#EFF6FF', '#93C5FD');
    ctx.fillStyle = '#1E40AF';
    ctx.fillText('Notifikasi Email Alumni Baru: ON', 528, 123);

    drawRoundedRect(ctx, 748, 105, 172, 28, 7, '#065F46');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Backup Database (.json)', 764, 123);

    // Export Toolbar
    drawRoundedRect(ctx, 28, 150, 904, 58, 12, '#F0F9FF', '#BAE6FD');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.fillText('EKSPOR TAMPILAN SAAT INI & ARSIP CADANGAN LOKAL', 44, 173);
    ctx.fillStyle = '#475569';
    ctx.font = '11px sans-serif';
    ctx.fillText('Filter Unit Sekolah aktif · Unduh Excel (3-sheet), CSV, PDF, atau JSON Backup.', 44, 192);

    drawRoundedRect(ctx, 515, 161, 145, 34, 8, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Unduh Excel (.xlsx)', 535, 182);

    drawRoundedRect(ctx, 670, 161, 115, 34, 8, '#FFFFFF', '#CBD5E1');
    ctx.fillStyle = '#334155';
    ctx.fillText('Unduh CSV', 696, 182);

    drawRoundedRect(ctx, 795, 161, 120, 34, 8, '#F4B400');
    ctx.fillStyle = '#0A2463';
    ctx.fillText('Cetak PDF', 822, 182);

    // Bulk Selection Action Bar with Ekspor ke PDF + Ekspor ke CSV + Hapus Terpilih
    drawRoundedRect(ctx, 28, 218, 904, 42, 10, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('2 data alumni terpilih', 46, 243);

    drawRoundedRect(ctx, 418, 225, 134, 28, 7, '#F4B400');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Ekspor ke PDF (2)', 435, 243);

    drawRoundedRect(ctx, 560, 225, 134, 28, 7, '#FFFFFF');
    ctx.fillStyle = '#0A2463';
    ctx.fillText('Ekspor ke CSV (2)', 578, 243);

    drawRoundedRect(ctx, 704, 225, 132, 28, 7, '#DC2626');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Hapus Terpilih (2)', 720, 243);

    drawRoundedRect(ctx, 844, 225, 76, 28, 7, '#1E3A8A', '#60A5FA');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Batal', 868, 243);

    // Full Admin Table with Checkboxes + Print Pemberkasan
    drawRoundedRect(ctx, 28, 270, 904, 244, 12, '#FFFFFF', '#E2E8F0');
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(29, 271, 902, 34);
    drawCheckbox(ctx, 42, 281, false);
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Nama & Kontak Lengkap (Admin)', 70, 292);
    ctx.fillText('Unit Sekolah & Angkatan', 340, 292);
    ctx.fillText('Studi / Karier', 555, 292);
    ctx.fillText('Aksi & Pemberkasan', 738, 292);

    const rows = [
      { chk: true, n: 'Ignatius Pratama Wijaya', c: '6281290011223 · tama@alumni-tarki.id', u: 'SMA Tarakanita Citra Raya (Akt 1)', k: 'S2 UI · VP Engineering' },
      { chk: true, n: 'Maria Theresia Kusuma', c: '6281388124455 · rere@alumni-tarki.id', u: 'SMA Tarakanita 1 Jakarta (Akt 1)', k: 'S1 Atma Jaya · Partner KAP' },
      { chk: false, n: 'Clara Devina Halim', c: '6281234567890 · clara@alumni-tarki.id', u: 'SMA Tarakanita Gading Serpong (Akt 12)', k: 'S1 NTU · Senior PM' },
      { chk: false, n: 'Yohanes Krisna Adi', c: '6282199887766 · krisna@alumni-tarki.id', u: 'SMA Tarakanita Magelang (Akt 14)', k: 'S1 Sanata Dharma · Guru' },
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

      drawRoundedRect(ctx, 738, ry - 8, 48, 24, 6, '#F8FAFC', '#3E92CC');
      ctx.fillStyle = '#0A2463';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('Print', 750, ry + 8);

      drawRoundedRect(ctx, 792, ry - 8, 72, 24, 6, '#0A2463');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('PDF Data', 804, ry + 8);

      drawRoundedRect(ctx, 870, ry - 8, 46, 24, 6, '#FFFFFF', '#CBD5E1');
      ctx.fillStyle = '#334155';
      ctx.fillText('Edit', 883, ry + 8);
    });
  } else {
    // Dedicated Screenshot: 'sync' — Google Sheets, Push/Pull, 10m Auto-Sync, Link GS Input & Email Toggle
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText('Tab Google Sheets & Code.gs · Sinkronisasi & Link Web App GS', 28, 88);

    // Sync & Email Toggle Control Card
    drawRoundedRect(ctx, 28, 102, 904, 114, 12, '#FFFFFF', '#BAE6FD');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('Kontrol Sinkronisasi Dua Arah & Notifikasi Email Otomatis', 46, 127);

    drawRoundedRect(ctx, 46, 140, 178, 36, 8, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.fillText('Kirim Data ke GS (Push)', 62, 162);

    drawRoundedRect(ctx, 234, 140, 184, 36, 8, '#FFFFFF', '#3E92CC');
    ctx.fillStyle = '#0A2463';
    ctx.fillText('Tarik Data dari GS (Pull)', 252, 162);

    drawRoundedRect(ctx, 428, 140, 238, 36, 8, '#ECFDF5', '#6EE7B7');
    ctx.fillStyle = '#065F46';
    ctx.fillText('Auto-Kirim 10 Menit: AKTIF (07:24)', 444, 162);

    drawRoundedRect(ctx, 676, 140, 238, 36, 8, '#EFF6FF', '#93C5FD');
    ctx.fillStyle = '#1E40AF';
    ctx.fillText('Notif Email Alumni Baru: AKTIF', 696, 162);

    ctx.fillStyle = '#64748B';
    ctx.font = '11px sans-serif';
    ctx.fillText('Sinkron terakhir: 08 Des 2026, 14:30 WIB · Terhubung langsung ke Google Apps Script Web App.', 46, 198);

    // Link Web App GS Configuration Card
    drawRoundedRect(ctx, 28, 230, 904, 284, 12, '#FFFFFF', '#E2E8F0');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('Konfigurasi Link Web App Google Apps Script (/exec)', 46, 260);

    ctx.fillStyle = '#334155';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.fillText('Link Web App Google Apps Script (Mendukung URL /exec atau Shortlink s.id / bit.ly)', 46, 294);
    drawRoundedRect(ctx, 46, 304, 588, 38, 8, '#F8FAFC', '#3E92CC');
    ctx.fillStyle = '#0F172A';
    ctx.font = '12px sans-serif';
    ctx.fillText('https://script.google.com/macros/s/AKfycbx...TarakanitaAlumniExec/exec', 60, 327);

    drawRoundedRect(ctx, 646, 304, 126, 38, 8, '#FFFFFF', '#CBD5E1');
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.fillText('Uji Koneksi', 676, 327);

    drawRoundedRect(ctx, 782, 304, 132, 38, 8, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Simpan Link GS', 804, 327);

    // Blueprint Code.gs preview footer
    drawRoundedRect(ctx, 46, 368, 868, 126, 10, '#0F172A');
    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 11.5px monospace';
    ctx.fillText('google-apps-script/Code.gs · Backend Google Apps Script Lengkap', 62, 396);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '11px monospace';
    ctx.fillText('Fungsi tersedia: getPublicData, submitAlumni, adminSyncPush, adminSyncPull,', 62, 422);
    ctx.fillText('adminBatchDeleteAlumni, adminSetEmailNotif, dan setupInitialDatabase().', 62, 442);
    ctx.fillStyle = '#FBBF24';
    ctx.fillText('Salin kode Code.gs dari panel ini ke Extensions -> Apps Script di Google Sheets Anda.', 62, 472);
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
