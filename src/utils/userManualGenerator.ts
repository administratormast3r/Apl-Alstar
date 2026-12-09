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
      'Membaca informasi latar belakang, nilai inti Cc5, daftar 13 unit sekolah, dan privasi di menu "Tentang".',
    ],
    chapters: [
      {
        title: '1. Beranda 13 Unit Sekolah, Grafik Persebaran, Direktori & Tentang Aplikasi',
        caption: 'Tangkapan Layar: Direktori Jejaring Alumni — Filter 13 Unit Sekolah & Kelompok Unit',
        screenshotId: 'direktori',
        steps: [
          'Pada halaman Beranda, tersedia grafik interaktif (Recharts) persebaran alumni per Angkatan dan per Unit Sekolah (arahkan kursor untuk melihat rincian terverifikasi, studi lanjut, dan karier, atau klik bar unit untuk menuju direktori unit tersebut) serta 13 kartu "Jaringan Unit Sekolah Yayasan Tarakanita".',
          'Gunakan dropdown "Pilih Unit Sekolah" pada menu Direktori atau aktifkan mode "Kelompok Unit Sekolah" agar daftar alumni otomatis tersusun rapi per sekolah asal, atau pilih "Grid Gabungan".',
          'Menu "Agenda" menampilkan pengumuman reuni dan kegiatan berdasarkan kategori standar maupun kategori tambahan yang dipublikasikan pengurus.',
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
    title: 'Buku Panduan Koordinator Angkatan (PIC)',
    subtitle: 'Panduan verifikasi alumni, grafik persebaran, tabel 10 baris berurut, Bulk Edit/Ekspor PDF/Hapus, dan sinkronisasi penuh tab Database',
    targetAudience: 'Koordinator / Penanggung Jawab (PIC) per Angkatan & Unit Tarakanita',
    accessSummary: [
      'Login melalui tombol "Masuk Pengurus" menggunakan email & kata sandi PIC yang diberikan Super Admin.',
      'Mengonfirmasi pendaftaran alumni baru serta mengirim pesan konfirmasi WhatsApp.',
      'Memantau grafik Recharts persebaran alumni angkatan & unit sekolah, menyortir kolom, dan menavigasi halaman pada seluruh tabel dashboard (maksimal 10 data per halaman).',
      'Menandai banyak alumni dengan checkbox untuk "Bulk Edit" massal, "Ekspor ke PDF" (preferensi kolom PDF A4 ikut tersimpan di database), atau "Hapus Terpilih", plus ekspor "Unduh Excel (.xlsx)", "Cetak PDF" & "PDF Data Diri" (serta Backup/Restore JSON di header atas Dashboard).',
      'Menambahkan kategori agenda kustom di tab "Kelola Agenda" serta menyinkronkan seluruh data & detail terkecil melalui "Kirim Data Ke Database" dan "Tarik Data Dari Database" (menarik data tanpa keluar dari aplikasi).',
    ],
    chapters: [
      {
        title: '1. Memeriksa Antrean, Mengonfirmasi Alumni & Sinkronisasi Database',
        caption: 'Tangkapan Layar: Dashboard PIC — Bilah Sinkronisasi Database & Panel Antrean Konfirmasi Alumni Baru',
        screenshotId: 'koordinator',
        steps: [
          'Klik "Masuk Pengurus" di pojok kanan atas, masukkan kredensial PIC Anda, lalu buka tab "Antrean Konfirmasi".',
          'Periksa data pendaftar baru yang berstatus Menunggu Verifikasi (termasuk Unit Sekolah, Jurusan, Studi/Karier, dan Nomor WhatsApp). Klik "Konfirmasi & Setujui" atau "Konfirmasi Semua".',
          'Pada tab "Kelola Agenda", Anda dapat menambahkan atau menghapus kategori agenda kustom melalui panel "Kelola Kategori Agenda" atau formulir Buat/Edit Agenda; kategori otomatis disimpan ke tab Kategori_Agenda di database dan muncul di papan publik.',
          'Gunakan tombol "Kirim Data Ke Database" atau "Tarik Data Dari Database" pada bilah atas maupun tab "Database" untuk menyelaraskan seluruh data alumni (32 kolom), agenda, kategori kustom, preferensi kolom PDF & pengaturan aplikasi tanpa keluar dari sesi login.',
        ],
      },
      {
        title: '2. Grafik Persebaran, Tabel 10 Baris Berurut, Bulk Edit & Ekspor Excel/PDF',
        caption: 'Tangkapan Layar: Tab Data Alumni — Grafik Persebaran, Tabel Maks 10 Baris, Bulk Edit & Ekspor Excel/PDF',
        screenshotId: 'admin',
        steps: [
          'Buka tab "Data Alumni". Di bawah ringkasan KPI tersedia grafik Recharts persebaran alumni per angkatan dan unit sekolah (klik bar unit untuk memfilter tabel). Seluruh tabel menampilkan maksimal 10 baris per halaman dengan header kolom yang dapat diklik untuk mengurutkan (sorting) data.',
          'Centang checkbox pada baris alumni untuk memunculkan bilah aksi massal berisi tombol "Bulk Edit" (ubah Unit Sekolah, Status Verifikasi, Angkatan, atau Aktivitas sekaligus), "Ekspor ke PDF" (pilihan kolom otomatis tersimpan ke database), dan "Hapus Terpilih".',
          'Pada toolbar tab "Data Alumni", tersedia tombol "Unduh Excel (.xlsx)" (3-sheet) dan "Cetak PDF" untuk laporan akreditasi. Untuk cadangan arsip penuh, gunakan tombol "Backup (.json)" dan "Restore JSON" pada header atas Dashboard.',
          'Pada setiap baris tabel maupun jendela Detail Alumni, klik tombol "PDF Data Diri" (atau "PDF" pada kartu Antrean) untuk mengunduh berkas PDF biodata alumni individu.',
        ],
      },
    ],
  },
  {
    roleId: 'super_admin',
    title: 'Buku Panduan Super Admin Sekolah & Yayasan',
    subtitle: 'Panduan tata kelola 13 unit sekolah, grafik persebaran Recharts, tabel 10 baris, Bulk Edit/PDF & Database Code.gs v2.17.0 (5 Tab)',
    targetAudience: 'Tim Humas, IT Sekolah, & Pengurus Pusat Yayasan Tarakanita',
    accessSummary: [
      'Akses penuh lintas 13 Unit Sekolah Yayasan Tarakanita dengan grafik Recharts persebaran angkatan & unit sekolah, filter "Pilih Unit Sekolah", dan manajemen akun PIC.',
      'Seluruh tabel (Data Alumni, Manajemen Akun PIC, dan Skema 5 Tab Database) dibatasi maksimal 10 baris per halaman dengan pengurutan header kolom (sorting).',
      'Aksi massal berbasis checkbox pada Data Alumni: "Bulk Edit", "Ekspor ke PDF" (preferensi kolom PDF ikut tersimpan ke database), dan "Hapus Terpilih", disertai "Unduh Excel (.xlsx)", "Cetak PDF" & "PDF Data Diri" (serta Backup/Restore JSON lengkap termasuk akun Users & tautan koneksi).',
      'Sinkronisasi dua arah penuh melalui tab "Database" & Code.gs v2.17.0 (5 tab: Data_Alumni 32 kolom, Users 10 kolom, Info_Reuni 12 kolom, Kategori_Agenda 5 kolom, Pengaturan 14 kunci hingga branding logo/tagline/banner, kolom PDF, tema, mode direktori, audit sync & tautan URL). Klik "Simpan Link GS" otomatis menarik data lalu keluar untuk re-login; klik "Tarik Data Dari Database" hanya menarik data tanpa keluar.',
    ],
    chapters: [
      {
        title: '1. Grafik Persebaran, Data Lintas 13 Sekolah, Bulk Edit & Ekspor Excel/PDF',
        caption: 'Tangkapan Layar: Konsol Super Admin — Header Backup/Restore JSON, Ekspor Excel/PDF, Bulk Edit & Tabel Maks 10 Baris',
        screenshotId: 'admin',
        steps: [
          'Masuk sebagai Super Admin melalui "Masuk Pengurus". Pada tab "Data Alumni", pantau grafik interaktif Recharts persebaran angkatan dan 13 unit sekolah, lalu gunakan filter Unit Sekolah, Angkatan, Kampus, atau Status.',
          'Klik judul kolom pada tabel (Nama, Unit & Jurusan, Angkatan, Studi/Karier, Status) untuk mengurutkan data secara naik/turun. Tabel otomatis menampilkan 10 data per halaman dengan kontrol navigasi halaman.',
          'Centang checkbox untuk memilih alumni yang diinginkan, lalu gunakan "Bulk Edit" untuk memperbarui data secara massal, "Ekspor ke PDF" (pilihan kolom otomatis tersimpan ke tab Pengaturan database) untuk mengunduh rekap PDF data terpilih, atau "Hapus Terpilih".',
          'Gunakan "Unduh Excel (.xlsx)" atau "Cetak PDF" di tab Data Alumni untuk laporan sekolah, serta "PDF Data Diri" pada baris tabel atau Detail Alumni. Untuk cadangan penuh atau pemulihan arsip JSON (mencakup alumni, agenda, kategori, akun pengguna, kolom PDF, branding & pengaturan koneksi), gunakan "Backup (.json)" dan "Restore JSON" di header Dashboard.',
        ],
      },
      {
        title: '2. Antrean Verifikasi, Akun PIC (Tabel 10 Baris), Kategori Agenda & Login Tersembunyi',
        caption: 'Tangkapan Layar: Dashboard Pengurus — Sinkronisasi Database & Antrean Konfirmasi Alumni Baru',
        screenshotId: 'koordinator',
        steps: [
          'Gunakan tab "Antrean Konfirmasi" untuk memverifikasi pendaftar baru lintas sekolah atau menyetujui seluruh antrean sekaligus.',
          'Buka tab "Manajemen Akun PIC" (maksimal 10 baris per halaman & dapat diurutkan) untuk mendaftarkan Koordinator Angkatan, mengatur cakupan angkatan dan unit sekolah, menonaktifkan akun, atau klik "Atur Sandi" jika sandi belum tercatat.',
          'Buka tab "Kelola Agenda" untuk menambah kategori agenda kustom baru maupun menghapus kategori tambahan — seluruh kategori langsung tersimpan ke tab Kategori_Agenda di database.',
          'Tip Keamanan Login: Halaman Login tidak menampilkan kredensial admin kepada pengguna umum. Khusus pengurus/IT yang ingin mengatur Link Google Script sebelum login, klik logo JEJAK TARKI sebanyak 3 kali atau tekan Alt+G pada jendela Login — saat disimpan, data terbaru otomatis ditarik.',
        ],
      },
      {
        title: '3. Tab Database, Code.gs (v2.17.0 · 5 Tab), Simpan Link GS (Auto-Tarik & Keluar) vs Tarik Data',
        caption: 'Tangkapan Layar: Tab Database (Code.gs v2.17.0) — Link Spreadsheet, Buka Database & Sinkronisasi Penuh 5 Tab',
        screenshotId: 'sync',
        steps: [
          'Pada bilah sinkronisasi di atas Dashboard maupun tab "Database", tersedia tombol "Kirim Data Ke Database", "Tarik Data Dari Database", "Auto-Kirim 10 Menit", dan sakelar "Notifikasi Email Alumni Baru". Seluruh 5 tab (termasuk 14 kunci tab Pengaturan: nama, tagline, logo, banner, kolom PDF, tema, direktori, notif, auto-sync, tautan URL & last_sync_by) dikirim dan ditarik secara utuh.',
          'Isi kolom "Link / ID Google Spreadsheet" dengan URL atau ID Google Sheets Anda. Tautan otomatis disisipkan ke variabel SPREADSHEET_LINK di dalam kode Code.gs (v2.17.0). Tempelkan Code.gs v2.17.0 ke Extensions -> Apps Script, jalankan setupInitialDatabase(), lalu deploy Web App (Anyone).',
          'Masukkan URL /exec lalu klik "Simpan Link GS" (atau "Simpan Koneksi"): saat koneksi berhasil, aplikasi otomatis menarik seluruh data terbaru dari database dan langsung keluar dari sesi agar Anda login ulang memakai akun yang terdaftar di tab Users (atau membuat Super Admin pertama bila tab Users kosong).',
          'Setelah masuk menggunakan akun database, gunakan tombol "Tarik Data Dari Database" kapan saja untuk memperbarui data lokal dari Google Sheets tanpa keluar dari aplikasi.',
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
    ctx.fillText('Dashboard Pengurus · Sinkronisasi Database & Antrean Konfirmasi', 28, 88);

    // Sync & Notif Control Bar
    drawRoundedRect(ctx, 28, 100, 904, 44, 10, '#FFFFFF', '#BAE6FD');
    drawRoundedRect(ctx, 40, 108, 174, 28, 7, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.fillText('Kirim Data Ke Database', 53, 126);

    drawRoundedRect(ctx, 222, 108, 176, 28, 7, '#FFFFFF', '#CBD5E1');
    ctx.fillStyle = '#0A2463';
    ctx.fillText('Tarik Data Dari Database', 235, 126);

    drawRoundedRect(ctx, 406, 108, 198, 28, 7, '#ECFDF5', '#6EE7B7');
    ctx.fillStyle = '#065F46';
    ctx.fillText('Auto-Kirim 10m: Aktif (08:42)', 418, 126);

    drawRoundedRect(ctx, 704, 108, 216, 28, 7, '#FEF3C7', '#FDE68A');
    ctx.fillStyle = '#92400E';
    ctx.fillText('Notif Email Alumni Baru: AKTIF', 718, 126);

    // Tabs
    const tabs = ['Antrean Konfirmasi (2 Baru)', 'Data Alumni & Ekspor', 'Kelola Agenda', 'Database'];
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
        wa: 'WA: 089612345678 · rafael.dika@alumni-tarki.id',
      },
      {
        name: 'Natasha Kirana Putri',
        unit: 'SMA Tarakanita Gading Serpong · Akt 22 (2026)',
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
    ctx.fillText('Dashboard Admin · Tabel 10 Baris Berurut, Bulk Edit/Ekspor PDF/Hapus & Excel', 28, 86);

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

    // Data Alumni Export Toolbar (Excel & PDF only)
    drawRoundedRect(ctx, 28, 150, 904, 58, 12, '#F0F9FF', '#BAE6FD');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.fillText('EKSPOR LAPORAN DATA ALUMNI TERFILTER (EXCEL & PDF)', 44, 173);
    ctx.fillStyle = '#475569';
    ctx.font = '11px sans-serif';
    ctx.fillText('Filter 13 Unit Sekolah aktif · Ekspor laporan resmi ke Excel (3-sheet) atau Cetak PDF.', 44, 192);

    drawRoundedRect(ctx, 616, 161, 156, 34, 8, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Unduh Excel (.xlsx)', 640, 182);

    drawRoundedRect(ctx, 784, 161, 132, 34, 8, '#F4B400');
    ctx.fillStyle = '#0A2463';
    ctx.fillText('Cetak PDF', 820, 182);

    // Bulk Selection Action Bar: Bulk Edit, Ekspor ke PDF, Hapus Terpilih
    drawRoundedRect(ctx, 28, 218, 904, 42, 10, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('2 data alumni terpilih', 46, 243);

    drawRoundedRect(ctx, 454, 225, 120, 28, 7, '#FFFFFF');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.fillText('Bulk Edit (2)', 480, 243);

    drawRoundedRect(ctx, 582, 225, 132, 28, 7, '#F4B400');
    ctx.fillStyle = '#0A2463';
    ctx.fillText('Ekspor ke PDF (2)', 600, 243);

    drawRoundedRect(ctx, 722, 225, 128, 28, 7, '#DC2626');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Hapus Terpilih (2)', 738, 243);

    drawRoundedRect(ctx, 858, 225, 64, 28, 7, '#1E3A8A', '#60A5FA');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Batal', 876, 243);

    // Sortable Admin Table + 10-Row Pagination Footer
    drawRoundedRect(ctx, 28, 270, 904, 244, 12, '#FFFFFF', '#E2E8F0');
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(29, 271, 902, 34);
    drawCheckbox(ctx, 42, 281, false);
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Nama & Kontak ↑', 70, 292);
    ctx.fillText('Unit Sekolah ↕', 340, 292);
    ctx.fillText('Studi / Karier ↕', 555, 292);
    ctx.fillStyle = '#475569';
    ctx.fillText('Aksi & PDF', 758, 292);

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

      drawRoundedRect(ctx, 758, ry - 8, 96, 24, 6, '#0A2463');
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('PDF Data Diri', 772, ry + 8);

      drawRoundedRect(ctx, 862, ry - 8, 54, 24, 6, '#FFFFFF', '#CBD5E1');
      ctx.fillStyle = '#334155';
      ctx.fillText('Edit', 879, ry + 8);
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
    // Dedicated Screenshot: 'sync' — Tab Database, Push/Pull 5 Tab, Spreadsheet Link, Buka Database & Code.gs v2.16.0
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText('Tab Database · Sinkronisasi Penuh 5 Tab, Link Spreadsheet & Buka Database', 28, 88);

    // Sync & Email Toggle Control Card
    drawRoundedRect(ctx, 28, 102, 904, 106, 12, '#FFFFFF', '#BAE6FD');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('Kontrol Sinkronisasi Database Dua Arah & Akses Google Spreadsheet', 46, 126);

    drawRoundedRect(ctx, 46, 138, 182, 34, 8, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.fillText('Kirim Data Ke Database', 62, 159);

    drawRoundedRect(ctx, 236, 138, 186, 34, 8, '#FFFFFF', '#3E92CC');
    ctx.fillStyle = '#0A2463';
    ctx.fillText('Tarik Data Dari Database', 251, 159);

    drawRoundedRect(ctx, 430, 138, 178, 34, 8, '#ECFDF5', '#6EE7B7');
    ctx.fillStyle = '#065F46';
    ctx.fillText('Auto-Kirim 10m: AKTIF (07:24)', 442, 159);

    drawRoundedRect(ctx, 616, 138, 174, 34, 8, '#EFF6FF', '#93C5FD');
    ctx.fillStyle = '#1E40AF';
    ctx.fillText('Notif Email Alumni: AKTIF', 632, 159);

    drawRoundedRect(ctx, 798, 138, 118, 34, 8, '#059669');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Buka Database', 816, 159);

    ctx.fillStyle = '#64748B';
    ctx.font = '10.5px sans-serif';
    ctx.fillText('Sinkron terakhir: 08 Des 2026, 14:30 WIB · Menyinkronkan 5 tab (Alumni, Info_Reuni, Kategori_Agenda, Pengaturan, Users).', 46, 192);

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
    ctx.fillText('Simpan Pengaturan', 792, 359);

    // Blueprint Code.gs v2.17.0 preview footer
    drawRoundedRect(ctx, 46, 386, 868, 114, 10, '#0F172A');
    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 11px monospace';
    ctx.fillText("google-apps-script/Code.gs (v2.17.0) · const SPREADSHEET_LINK = 'https://docs.google.com/...';", 62, 412);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '10.5px monospace';
    ctx.fillText('Sinkron 5 Tab Penuh: Data_Alumni (32) + Users (10) + Info_Reuni (12) + Kategori_Agenda (5) + Pengaturan (14).', 62, 438);
    ctx.fillText('Simpan Link GS: Auto-Tarik Data & Keluar Akun · Tarik Data Dari Database: Tarik Data Tanpa Keluar.', 62, 458);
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
      `JEJAK TARKI · Buku Panduan Resmi (${spec.roleId.toUpperCase()}) · Halaman ${p} dari ${pageCount}`,
      14,
      289
    );
  }

  doc.save(`buku-panduan-jejak-tarki-${spec.roleId}.pdf`);
}
