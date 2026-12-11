import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getTarkiLogoPngDataUrl } from '../components/TarkiLogo';

export type ManualRoleId = 'alumni' | 'koordinator' | 'super_admin';
export type ScreenshotId = 'statistik' | 'direktori' | 'tracer' | 'koordinator' | 'admin' | 'sync';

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
    title: 'Buku Panduan Alumni & Pengunjung Umum · ALSTAR',
    subtitle: 'Panduan Grafik Interaktif Angkatan & Unit Sekolah, Banner Resmi Tarakanita, Direktori 13 Unit & Tracer Mandiri + Foto Auto-Fit',
    targetAudience: 'Seluruh Lulusan 13 Unit Sekolah Yayasan Tarakanita (Angkatan 1 s.d. Terbaru)',
    accessSummary: [
      'Mengakses portal ALSTAR (Alumni Sekolah Tarakanita) melalui http://tarakanita.ddns.net/alstar/, server lokal port default 9630 (http://localhost:9630/alstar/), maupun aplikasi Android.',
      'Melihat grafik interaktif Recharts persebaran alumni berdasarkan Angkatan (mode Verifikasi / Karier & Studi), 13 Unit Sekolah Yayasan Tarakanita, Bidang Pekerjaan / Industri, dan Komposisi Status Aktivitas di Beranda.',
      'Mengklik batang grafik Angkatan, Unit Sekolah, atau Bidang Pekerjaan di Beranda untuk langsung membuka Direktori yang tersaring sesuai pilihan tersebut.',
      'Menyaring Direktori menggunakan filter "Pilih Unit Sekolah", Angkatan, Kota Domisili, Bidang Industri, serta mode "Kelompok Unit Sekolah" atau "Grid Gabungan".',
      'Mengisi atau memperbarui formulir Tracer Study Mandiri dengan fitur "Cek Status & Muat Data" anti-duplikasi serta mengunggah Foto Profil (otomatis disesuaikan ke 400×400 px).',
      'Membaca informasi latar belakang ALSTAR, pembuat resmi terkunci sistem (Antonius Seno Pratomo, S.Kom.), nilai inti Cc5, dan komitmen privasi di menu "Tentang".',
    ],
    chapters: [
      {
        title: '1. Beranda 13 Unit, Banner Tarakanita & Grafik Interaktif Angkatan / Unit',
        caption: 'Tangkapan Layar: Beranda — Grafik Statistik Recharts Interaktif Persebaran Alumni per Angkatan, Unit Sekolah & Bidang Pekerjaan',
        screenshotId: 'statistik',
        steps: [
          'Pada halaman Beranda (menampilkan banner resmi bertema Sekolah Yayasan Tarakanita atau banner kustom pilihan Super Admin), tersedia 4 panel grafik interaktif Recharts: Persebaran Alumni per Angkatan (mode Verifikasi vs Karier & Studi), per Unit Sekolah, Bidang Pekerjaan, dan Status Aktivitas.',
          'Arahkan kursor pada grafik untuk melihat rincian angka terverifikasi, studi lanjut, bekerja, maupun wirausaha beserta persentasenya.',
          'Klik salah satu batang pada grafik Persebaran per Angkatan, Persebaran per Unit Sekolah, atau Bidang Pekerjaan (maupun kartu Jaringan 13 Unit Sekolah) untuk langsung membuka Direktori dalam kondisi tersaring.',
          'Menu "Agenda" menayangkan kegiatan yang sudah disetujui pengurus, sedangkan menu "Tentang" memuat informasi platform & pengembang resmi (Antonius Seno Pratomo, S.Kom.).',
        ],
      },
      {
        title: '2. Direktori Jejaring Alumni 13 Unit & Perlindungan Privasi',
        caption: 'Tangkapan Layar: Direktori Jejaring Alumni — Filter 13 Unit Sekolah, Bidang Pekerjaan & Kelompok Unit',
        screenshotId: 'direktori',
        steps: [
          'Gunakan dropdown "Pilih Unit Sekolah", "Angkatan", "Kota Domisili", dan "Bidang Pekerjaan / Industri" pada menu Direktori untuk menemukan rekan alumni.',
          'Pilih mode tampilan "Kelompok Unit Sekolah" agar daftar alumni tersusun rapi per sekolah asal, atau pilih "Grid Gabungan".',
          'Demi privasi, nomor WhatsApp/telepon, email, alamat rumah, dan tanggal lahir disembunyikan dari publik.',
          'Klik "Detail Profil" untuk melihat riwayat studi dan karier alumni, atau klik "Unduh Profil PDF" untuk menyimpan ringkasan profil.',
        ],
      },
      {
        title: '3. Mengisi & Memperbarui Data Tracer Study Mandiri (Plus Unggah Foto Auto-Fit)',
        caption: 'Tangkapan Layar: Formulir Pendataan Mandiri — Pilihan Unit Sekolah, Foto Auto-Fit & Cek Status Anti-Duplikasi',
        screenshotId: 'tracer',
        steps: [
          'Pilih menu "Isi Tracer". Jika sudah pernah terdaftar, masukkan Email atau Nomor WhatsApp pada kolom "Cek Status & Muat Data" agar data lama otomatis termuat tanpa membuat duplikasi.',
          'Pada Bagian A, wajib pilih unit asal dari 13 unit resmi pada kolom "Pilih Unit Sekolah (Asal Yayasan Tarakanita) *", lengkapi kontak, serta unggah Foto Profil bila berkenan (dimensi otomatis disesuaikan ke 400×400 px).',
          'Lengkapi Bagian B (Pendidikan Lanjutan), Bagian C (Status Aktivitas, Bidang Industri / Sektor Pekerjaan, Jabatan, Perusahaan), dan Bagian D (Kesan/Pesan serta kesediaan menjadi mentor).',
          'Klik "Simpan Data & Tracer Study". Data Anda masuk ke Antrean Konfirmasi milik Super Admin dan Koordinator Alumni sekolah asal Anda, sementara notifikasi hasil cek status akan menutup otomatis setelah 10 detik.',
        ],
      },
    ],
  },
  {
    roleId: 'koordinator',
    title: 'Buku Panduan Koordinator Alumni (<Nama Sekolah>) · ALSTAR',
    subtitle: 'Panduan peran Koordinator Alumni <Nama Sekolah>: Grafik Angkatan & Unit, Antrean & Konfirmasi Semua Sekolah Asal, Filter Verifikasi & Poster Auto-Fit',
    targetAudience: 'Koordinator Alumni <Nama Sekolah> (contoh: Koordinator Alumni SMA Tarakanita Citra Raya)',
    accessSummary: [
      'Login melalui "Masuk Pengurus" pada ALSTAR (http://tarakanita.ddns.net/alstar/ atau lokal port default 9630) menggunakan akun Koordinator Alumni. Nama peran tampil lengkap sesuai sekolah asal.',
      'Antrean Konfirmasi & "Konfirmasi Semua": hanya menampilkan dan memverifikasi alumni baru yang berasal dari sekolah asal koordinator tersebut (lintas semua angkatan) — tidak pernah mengonfirmasi alumni dari unit sekolah lain.',
      'Tab Data Alumni menampilkan statistik Recharts (klik batang Angkatan atau Bidang Pekerjaan untuk menyaring data sekolah asal), Menu Filter Status Verifikasi, switcher [Tabel | Grid Kartu] per 10 data per halaman, serta tombol Unggah Foto Profil Auto-Fit (400×400 px) di modal Edit.',
      'Tombol Verifikasi/Unverifikasi berada di baris aksi (kolom Status hanya menampilkan informasi Terverifikasi / Belum Terverifikasi), dan setiap perubahan data, status, atau penghapusan selalu memunculkan dialog konfirmasi terlebih dahulu.',
      'Tab Kelola Agenda mendukung unggah Poster Agenda dengan penyesuaian dimensi otomatis ke rasio 16:9 (960×540 px). Record alumni akun sesi aktif dilindungi penuh ("Terkunci"); Tab Database, Manajemen Akun PIC, Backup/Restore JSON, dan Pengaturan Tampilan disembunyikan.',
    ],
    chapters: [
      {
        title: '1. Antrean Konfirmasi, Konfirmasi Semua & Usulan Agenda Poster Auto-Fit',
        caption: 'Tangkapan Layar: Dashboard Koordinator Alumni — Antrean & Konfirmasi Semua Khusus Sekolah Asal',
        screenshotId: 'koordinator',
        steps: [
          'Login melalui "Masuk Pengurus". Pada header tampil peran lengkap (misal "Koordinator Alumni SMA Tarakanita Citra Raya"), tombol "Segarkan" & "Keluar", serta info status Auto-Kirim Database.',
          'Tab "Antrean Konfirmasi" secara otomatis menyaring pendaftar alumni baru yang berasal dari sekolah asal koordinator saja (lintas seluruh angkatan). Alumni dari sekolah lain disembunyikan dan ditolak sistem.',
          'Klik "Konfirmasi & Setujui" pada kartu alumni, atau tekan "Konfirmasi Semua" untuk memverifikasi seluruh pendaftar dari sekolah asal Anda sekaligus — akan muncul pesan konfirmasi terlebih dahulu dan notifikasi sukses otomatis menutup dalam 10 detik.',
          'Pada tab "Kelola Agenda", Anda dapat mengusulkan pengumuman reuni sekaligus menekan "Unggah Poster" (ukuran gambar yang tidak sesuai otomatis dipangkas proporsional ke 960×540 px; status menunggu persetujuan Super Admin).',
        ],
      },
      {
        title: '2. Data Alumni Sekolah Asal: Grafik Interaktif, Filter Verifikasi & Grid Kartu 10 Data',
        caption: 'Tangkapan Layar: Tab Data Alumni — Filter Status Verifikasi, Tombol Verif/Unverif di Aksi, Proteksi Sesi Aktif & Pagination Grid/Tabel',
        screenshotId: 'admin',
        steps: [
          'Tab "Data Alumni" menampilkan grafik Recharts persebaran Angkatan, Unit Sekolah, Bidang Pekerjaan, dan Status Aktivitas khusus alumni sekolah asal Anda. Klik batang Angkatan atau Bidang Pekerjaan untuk menyaring daftar secara cepat.',
          'Gunakan "Filter Status Verifikasi" (Semua Status, Sudah Terverifikasi, Belum Terverifikasi) dan switcher tampilan [Tabel | Grid Kartu]. Baik tampilan Tabel maupun Grid Kartu mendukung tombol navigasi halaman per 10 data.',
          'Kolom Status hanya menampilkan label "Terverifikasi" atau "Belum Terverifikasi", sedangkan tombol "Verifikasi" / "Unverifikasi" berada di barisan tombol aksi 3×2 bersama Detail, Ubah (termasuk Unggah Foto Auto-Fit 400×400 px), PDF, dan Hapus — setiap perubahan memunculkan pesan konfirmasi terlebih dahulu.',
          'Record alumni yang tertaut dengan akun yang sedang aktif login otomatis dilindungi ("Sesi Anda · Dilindungi") sehingga tombol Hapus maupun Unverifikasi terkunci ("Terkunci").',
        ],
      },
    ],
  },
  {
    roleId: 'super_admin',
    title: 'Buku Panduan Super Admin Sekolah & Yayasan · ALSTAR',
    subtitle: 'Banner Default Tarakanita & Auto-Fit ke DB, Grafik Interaktif, Code.gs v2.32.0, Subpath /alstar/, Port 9630 & Build APK',
    targetAudience: 'Tim Humas, IT Sekolah, & Pengurus Pusat Yayasan Tarakanita',
    accessSummary: [
      'Akses penuh lintas 13 Unit Sekolah & Angkatan 1–22 di ALSTAR (Alumni Sekolah Tarakanita): grafik Recharts interaktif Angkatan, Unit Sekolah, Bidang Pekerjaan, dan Status Aktivitas; menyetujui antrean alumni & usulan agenda dari Koordinator Alumni.',
      'Tab Data Alumni & Kelola Agenda: Filter Status Verifikasi, switcher [Tabel | Grid Kartu] per 10 data per halaman, kolom Status informatif + tombol Verifikasi/Unverifikasi di baris aksi 3×2, proteksi sesi aktif ("Terkunci"), serta unggah Foto Profil (400×400) & Poster Agenda (960×540) auto-fit.',
      'Tab Pengaturan Tampilan: tersedia 4 pilihan banner bawaan resmi Sekolah Yayasan Tarakanita ("Kampus Sekolah Tarakanita", "Reuni Alumni Sekolah Tarakanita", "Forum Karier & Mentorship Tarakanita", "Tarakanita Peduli") maupun unggah Banner & Logo sendiri auto-fit ke database via "Simpan Pengaturan Tampilan". Nama pengembang resmi terkunci permanen ke Antonius Seno Pratomo, S.Kom. tanpa kolom input.',
      'Mengontrol Kirim/Tarik Data Database, Auto-Kirim 10 Menit, Notifikasi Email Alumni Baru, Pilih Koordinator (+PIC), Tukar Pengguna (Login), Backup/Restore JSON, serta menjalankan aplikasi melalui http://tarakanita.ddns.net/alstar/ atau server lokal port default 9630 (npm run local / npm start).',
      'Sinkronisasi penuh Database Google Sheets melalui Code.gs v2.32.0 (5 tab, 28 kunci Pengaturan, endpoint ?action=getStats) dan build Android APK (ALSTAR-mobile.apk) langsung via GitHub Actions.',
    ],
    chapters: [
      {
        title: '1. Grafik Statistik Recharts Interaktif: Angkatan, Unit Sekolah & Bidang Pekerjaan',
        caption: 'Tangkapan Layar: Statistik Interaktif Recharts — Persebaran Angkatan, Unit Sekolah, Bidang Pekerjaan & Komposisi Karier',
        screenshotId: 'statistik',
        steps: [
          'Di bagian atas Beranda maupun tab Data Alumni, pantau grafik Persebaran per Angkatan (dapat beralih antara mode Verifikasi dan mode Karier & Studi) serta Persebaran per Unit Sekolah.',
          'Pantau grafik horizontal Persebaran Alumni Berdasarkan Bidang Pekerjaan (Bekerja, Wirausaha, Studi/Lainnya) dengan toggle Top 8 vs Semua Bidang, serta grafik donat Komposisi Status Aktivitas & Karier.',
          'Klik batang Angkatan, Unit Sekolah, atau Bidang Pekerjaan langsung pada grafik untuk menyaring daftar alumni di Direktori maupun tabel dashboard.',
        ],
      },
      {
        title: '2. Data Alumni: Filter Status Verifikasi, Grid Kartu/Tabel 10 Data & Proteksi Sesi Aktif',
        caption: 'Tangkapan Layar: Konsol Super Admin — Filter Status Verifikasi, Aksi 3×2, Proteksi Hapus & Unverifikasi, serta Pagination Grid/Tabel',
        screenshotId: 'admin',
        steps: [
          'Gunakan bilah "Filter Status Verifikasi" (Semua Status, Sudah Terverifikasi, Belum Terverifikasi) yang menampilkan jumlah real-time sesuai filter unit/angkatan/pencarian.',
          'Beralih antara tampilan [Tabel | Grid Kartu]; kedua tampilan sama-sama dilengkapi navigasi halaman (maksimal 10 data per halaman) agar seluruh data halaman berikutnya dapat diakses.',
          'Kolom/badge Status hanya menampilkan informasi "Terverifikasi" atau "Belum Terverifikasi", sementara tombol "Verif" / "Unverif" berada di barisan aksi 3×2 dan selalu meminta konfirmasi sebelum menyimpan perubahan.',
          'Record alumni yang tertaut dengan akun sesi login saat ini dilindungi ("Sesi Anda · Dilindungi"): tidak bisa dihapus maupun di-unverifikasi (baik di baris tabel/kartu, form edit, maupun aksi massal).',
        ],
      },
      {
        title: '3. Antrean Konfirmasi, Manajemen Akun PIC & Persetujuan Agenda',
        caption: 'Tangkapan Layar: Dashboard Pengurus — Antrean Konfirmasi, Manajemen Akun Koordinator & Persetujuan Agenda',
        screenshotId: 'koordinator',
        steps: [
          'Super Admin dapat mengonfirmasi pendaftar alumni dari seluruh 13 unit sekolah melalui tab "Antrean Konfirmasi" (satuan maupun "Konfirmasi Semua" dengan dialog konfirmasi), sedangkan Koordinator Alumni hanya mengonfirmasi unit sekolah asalnya.',
          'Di tab "Manajemen Akun PIC", gunakan Filter Bar, switcher [Tabel | Grid Kartu], Bulk Edit/Hapus, serta tombol "Login" untuk bertukar pengguna ke akun Koordinator.',
          'Di tab "Kelola Agenda", klik "Setujui" atau "Tolak" pada usulan pengumuman atau kategori agenda baru dari Koordinator Alumni, dan unggah poster agenda dengan auto-fit 960×540 px.',
          'Tip Keamanan Login: klik logo ALSTAR 3 kali atau tekan Alt+G pada modal Login untuk membuka pengaturan Link Google Script tersembunyi sebelum masuk.',
        ],
      },
      {
        title: '4. Pengaturan Banner Tarakanita, Database Code.gs v2.32.0, Subpath /alstar/, Port 9630 & APK',
        caption: 'Tangkapan Layar: Tab Database (Code.gs v2.32.0), URL /alstar/ & Banner Tarakanita Auto-Fit — Port 9630 & Build APK',
        screenshotId: 'sync',
        steps: [
          'Pada tab "Pengaturan Tampilan", pilih salah satu dari 4 preset banner resmi Sekolah Tarakanita atau klik "Unggah Banner Sendiri" / "Unggah File Logo" — gambar yang ukurannya/rasionya tidak sesuai disesuaikan otomatis (Banner 1200×450 px, Logo 256×256 px, <= 42.000 karakter) dan tersimpan ke Google Sheets saat menekan "Simpan Pengaturan Tampilan". Nama pengembang tetap terkunci ke Antonius Seno Pratomo, S.Kom.',
          'Pada tab "Database", tautkan Link Spreadsheet & Web App Apps Script. Seluruh 5 tab (Data_Alumni 32 kolom, Users 10 kolom, Info_Reuni 13 kolom, Kategori_Agenda 6 kolom, dan Pengaturan 28 kunci) tersinkronisasi dua arah melalui Code.gs v2.32.0 (dilengkapi endpoint GET ?action=getStats).',
          'Untuk menjalankan aplikasi secara lokal di komputer sekolah/pengembang, jalankan "npm run local" atau "npm run build && npm start" lalu akses http://localhost:9630/alstar/ (atau http://localhost:9630). Di server publik, aplikasi siap diakses langsung pada alamat http://tarakanita.ddns.net/alstar/ (Express router mendukung subpath /alstar/ maupun /).',
          'Untuk distribusi mobile Android, workflow GitHub Actions (.github/workflows/build-apk.yml) secara otomatis membuild APK (ALSTAR-mobile.apk) menggunakan Node 22, Java 21, SDK 35, dan Capacitor 7.',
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
  ctx.fillText('ALSTAR', 66, 34);

  const navLabels = ['Beranda', 'Direktori', 'Isi Tracer', 'Agenda', 'Panduan', 'Tentang'];
  let navX = 230;
  navLabels.forEach((lbl) => {
    const isSel =
      (screenId === 'statistik' && lbl === 'Beranda') ||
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

  if (screenId === 'statistik') {
    ctx.fillStyle = '#3E92CC';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('VISUALISASI STATISTIK ALUMNI (RECHARTS)', 28, 82);
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('Grafik Persebaran per Angkatan, Unit Sekolah & Bidang Pekerjaan', 28, 104);

    // Left Card: Chart Persebaran per Angkatan
    drawRoundedRect(ctx, 28, 120, 444, 195, 14, '#FFFFFF', '#E2E8F0');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('Persebaran Alumni per Angkatan', 46, 146);
    ctx.fillStyle = '#64748B';
    ctx.font = '10.5px sans-serif';
    ctx.fillText('22 angkatan terdata · klik batang untuk menyaring', 46, 162);

    // Toggle pill [Verifikasi | Karier & Studi]
    drawRoundedRect(ctx, 316, 132, 68, 22, 6, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 9.5px sans-serif';
    ctx.fillText('Verifikasi', 328, 147);
    drawRoundedRect(ctx, 386, 132, 74, 22, 6, '#F8FAFC', '#CBD5E1');
    ctx.fillStyle = '#475569';
    ctx.fillText('Karier/Studi', 394, 147);

    // Bars for Angkatan
    const aktBars = [
      { l: 'Akt 1', v: 74, m: 14 },
      { l: 'Akt 4', v: 58, m: 12 },
      { l: 'Akt 8', v: 82, m: 18 },
      { l: 'Akt 12', v: 95, m: 20 },
      { l: 'Akt 16', v: 68, m: 24 },
      { l: 'Akt 20', v: 54, m: 28 },
      { l: 'Akt 22', v: 44, m: 30 },
    ];
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    for (let gy = 190; gy <= 270; gy += 40) {
      ctx.beginPath();
      ctx.moveTo(46, gy);
      ctx.lineTo(454, gy);
      ctx.stroke();
    }
    aktBars.forEach((b, idx) => {
      const bx = 60 + idx * 56;
      const baseLine = 278;
      ctx.fillStyle = '#F4B400';
      ctx.fillRect(bx, baseLine - b.v - b.m, 26, b.m);
      ctx.fillStyle = '#0A2463';
      ctx.fillRect(bx, baseLine - b.v, 26, b.v);
      ctx.fillStyle = '#475569';
      ctx.font = '10px sans-serif';
      ctx.fillText(b.l, bx + 1, 294);
    });
    ctx.fillStyle = '#0A2463';
    ctx.fillRect(150, 302, 10, 8);
    ctx.fillStyle = '#475569';
    ctx.font = '10px sans-serif';
    ctx.fillText('Terverifikasi', 164, 309);
    ctx.fillStyle = '#F4B400';
    ctx.fillRect(245, 302, 10, 8);
    ctx.fillStyle = '#475569';
    ctx.fillText('Menunggu Verifikasi', 259, 309);

    // Right Card: Chart Persebaran Unit Sekolah
    drawRoundedRect(ctx, 488, 120, 444, 195, 14, '#FFFFFF', '#E2E8F0');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('Persebaran Alumni per Unit Sekolah', 506, 146);
    ctx.fillStyle = '#64748B';
    ctx.font = '10.5px sans-serif';
    ctx.fillText('13 unit Sekolah Yayasan Tarakanita · klik untuk filter', 506, 162);

    const unitBars = [
      { u: 'SMA Tarakanita Citra Raya', v: 170, m: 35 },
      { u: 'SMA Tarakanita 1 Jakarta', v: 145, m: 24 },
      { u: 'SMA Stella Duce 1 Yogya', v: 132, m: 20 },
      { u: 'SMA Tarakanita Gading Serpong', v: 118, m: 25 },
      { u: 'SMA Sint Carolus Bengkulu', v: 96, m: 18 },
    ];
    unitBars.forEach((ub, idx) => {
      const uy = 182 + idx * 24;
      ctx.fillStyle = '#334155';
      ctx.font = '10.5px sans-serif';
      ctx.fillText(ub.u, 506, uy + 11);
      ctx.fillStyle = '#0A2463';
      ctx.fillRect(674, uy, ub.v, 14);
      ctx.fillStyle = '#F4B400';
      ctx.fillRect(674 + ub.v, uy, ub.m, 14);
    });

    // Bottom Left Card: Chart Persebaran Bidang Pekerjaan
    drawRoundedRect(ctx, 28, 328, 536, 196, 14, '#FFFFFF', '#E2E8F0');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 13.5px sans-serif';
    ctx.fillText('Persebaran Alumni Berdasarkan Bidang Pekerjaan', 46, 354);
    ctx.fillStyle = '#64748B';
    ctx.font = '10.5px sans-serif';
    ctx.fillText('14 sektor industri tercatat · Bekerja, Wirausaha & Studi/Lainnya', 46, 370);
    drawRoundedRect(ctx, 456, 340, 92, 22, 6, '#F8FAFC', '#CBD5E1');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('Top 8 Bidang', 468, 354);

    const jobBars = [
      { j: 'Teknologi Informasi', b: 150, w: 42, s: 22 },
      { j: 'Keuangan & Perbankan', b: 122, w: 28, s: 12 },
      { j: 'Kesehatan & Kedokteran', b: 96, w: 18, s: 24 },
      { j: 'Kreatif & Media', b: 74, w: 46, s: 14 },
      { j: 'Pendidikan & Riset', b: 84, w: 12, s: 18 },
    ];
    jobBars.forEach((jb, idx) => {
      const jy = 386 + idx * 24;
      ctx.fillStyle = '#334155';
      ctx.font = '10.5px sans-serif';
      ctx.fillText(jb.j, 46, jy + 11);
      ctx.fillStyle = '#0A2463';
      ctx.fillRect(198, jy, jb.b, 14);
      ctx.fillStyle = '#F4B400';
      ctx.fillRect(198 + jb.b, jy, jb.w, 14);
      ctx.fillStyle = '#10B981';
      ctx.fillRect(198 + jb.b + jb.w, jy, jb.s, 14);
    });
    ctx.fillStyle = '#0A2463';
    ctx.fillRect(160, 508, 10, 8);
    ctx.fillStyle = '#475569';
    ctx.font = '10px sans-serif';
    ctx.fillText('Bekerja', 174, 515);
    ctx.fillStyle = '#F4B400';
    ctx.fillRect(235, 508, 10, 8);
    ctx.fillStyle = '#475569';
    ctx.fillText('Wirausaha', 249, 515);
    ctx.fillStyle = '#10B981';
    ctx.fillRect(322, 508, 10, 8);
    ctx.fillStyle = '#475569';
    ctx.fillText('Studi / Lainnya', 336, 515);

    // Bottom Right Card: Donut Komposisi Status Aktivitas
    drawRoundedRect(ctx, 578, 328, 354, 196, 14, '#FFFFFF', '#E2E8F0');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 13.5px sans-serif';
    ctx.fillText('Status Aktivitas & Karier', 596, 354);
    ctx.fillStyle = '#64748B';
    ctx.font = '10.5px sans-serif';
    ctx.fillText('78% alumni aktif bekerja / berwirausaha', 596, 370);

    // Donut ring
    const dcx = 656;
    const dcy = 446;
    const segments = [
      { pct: 0.56, color: '#0A2463' },
      { pct: 0.22, color: '#F4B400' },
      { pct: 0.16, color: '#10B981' },
      { pct: 0.06, color: '#6366F1' },
    ];
    let startAngle = -Math.PI / 2;
    segments.forEach((seg) => {
      const endAngle = startAngle + seg.pct * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(dcx, dcy);
      ctx.arc(dcx, dcy, 52, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = seg.color;
      ctx.fill();
      startAngle = endAngle;
    });
    ctx.beginPath();
    ctx.arc(dcx, dcy, 33, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('78%', dcx - 15, dcy + 2);
    ctx.fillStyle = '#64748B';
    ctx.font = '9px sans-serif';
    ctx.fillText('Karier', dcx - 12, dcy + 15);

    const legendItems = [
      { l: 'Bekerja', v: '56%', c: '#0A2463' },
      { l: 'Wirausaha', v: '22%', c: '#F4B400' },
      { l: 'Studi Lanjut', v: '16%', c: '#10B981' },
      { l: 'Lainnya', v: '6%', c: '#6366F1' },
    ];
    legendItems.forEach((li, idx) => {
      const ly = 398 + idx * 28;
      drawRoundedRect(ctx, 728, ly, 186, 22, 6, '#F8FAFC', '#E2E8F0');
      ctx.fillStyle = li.c;
      ctx.beginPath();
      ctx.arc(740, ly + 11, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.font = '10.5px sans-serif';
      ctx.fillText(li.l, 750, ly + 15);
      ctx.fillStyle = '#0A2463';
      ctx.font = 'bold 10.5px sans-serif';
      ctx.fillText(li.v, 880, ly + 15);
    });
  } else if (screenId === 'direktori') {
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText('Direktori Jejaring Alumni Yayasan Tarakanita', 28, 92);
    ctx.fillStyle = '#475569';
    ctx.font = '12.5px sans-serif';
    ctx.fillText('Temukan alumni berdasarkan Unit Sekolah asal, angkatan, kota, dan bidang pekerjaan.', 28, 112);

    // Filter Box with "Pilih Unit Sekolah" and Grouping Toggle
    drawRoundedRect(ctx, 28, 126, 904, 116, 12, '#FFFFFF', '#E2E8F0');
    drawRoundedRect(ctx, 44, 140, 620, 30, 8, '#F8FAFC', '#CBD5E1');
    ctx.fillStyle = '#94A3B8';
    ctx.font = '12px sans-serif';
    ctx.fillText('Cari nama alumni, unit sekolah Tarakanita, bidang pekerjaan, atau kota...', 58, 159);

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
    ctx.fillText('Bidang Industri', 678, 190);

    const filters = [
      { w: 256, x: 44, label: 'Semua Unit Sekolah (13)' },
      { w: 174, x: 310, label: 'Terverifikasi' },
      { w: 174, x: 494, label: 'Semua Angkatan' },
      { w: 238, x: 678, label: 'Teknologi Informasi' },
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
        job: 'VP of Engineering · Teknologi Informasi',
        city: 'Jakarta Selatan, Indonesia',
      },
      {
        unit: 'SMA Tarakanita Citra Raya',
        name: 'Clara Devina Halim',
        akt: 'Angkatan 10 · 2014 · IPA',
        job: 'Senior Product Manager · Teknologi Informasi',
        city: 'Tangerang, Indonesia',
      },
      {
        unit: 'SMA Tarakanita Citra Raya',
        name: 'Kevin Wijaya Santoso',
        akt: 'Angkatan 15 · 2019 · IPS',
        job: 'Financial Analyst · Keuangan & Perbankan',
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
      { l: 'Bidang Pekerjaan / Industri', v: 'Teknologi Informasi (Software & Cloud)' },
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

    drawRoundedRect(ctx, 46, 468, 250, 34, 8, '#F0F9FF', '#3E92CC');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Unggah Foto (Auto-Fit 400×400 px)', 62, 489);

    drawRoundedRect(ctx, 684, 468, 230, 36, 9, '#F4B400');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('Simpan Data & Tracer Study', 712, 490);
  } else if (screenId === 'koordinator') {
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('Koordinator Alumni SMA Tarakanita Citra Raya · Antrean Sekolah Asal', 28, 88);

    // Info-only Sync Bar
    drawRoundedRect(ctx, 28, 100, 904, 44, 10, '#FFFFFF', '#BAE6FD');
    drawRoundedRect(ctx, 40, 108, 340, 28, 7, '#ECFDF5', '#6EE7B7');
    ctx.fillStyle = '#065F46';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.fillText('Info Auto-Kirim Database: Aktif (Setiap 10 Menit)', 54, 126);

    ctx.fillStyle = '#64748B';
    ctx.font = '10.5px sans-serif';
    ctx.fillText('Cakupan: Khusus SMA Tarakanita Citra Raya', 396, 126);

    drawRoundedRect(ctx, 730, 108, 92, 28, 7, '#FFFFFF', '#CBD5E1');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.fillText('Segarkan', 752, 126);

    drawRoundedRect(ctx, 830, 108, 88, 28, 7, '#0F172A');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Keluar', 857, 126);

    // Tabs
    const tabs = ['Antrean Konfirmasi (2 Baru)', 'Data Alumni (Sekolah Asal)', 'Kelola Agenda (Butuh Acc)'];
    let tx = 28;
    tabs.forEach((t, idx) => {
      drawRoundedRect(ctx, tx, 154, 248, 30, 8, idx === 0 ? '#0A2463' : '#FFFFFF', '#CBD5E1');
      ctx.fillStyle = idx === 0 ? '#FFFFFF' : '#475569';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(t, tx + 16, 173);
      tx += 260;
    });

    // Queue Banner with unit-scoped Konfirmasi Semua
    drawRoundedRect(ctx, 28, 194, 904, 52, 12, '#FFFFFF', '#E2E8F0');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 13.5px sans-serif';
    ctx.fillText('Antrean Konfirmasi Alumni Baru (Khusus Sekolah Asal Koordinator)', 46, 217);
    ctx.fillStyle = '#64748B';
    ctx.font = '11px sans-serif';
    ctx.fillText('Konfirmasi Semua hanya memverifikasi alumni SMA Tarakanita Citra Raya (bukan unit lain).', 46, 234);
    drawRoundedRect(ctx, 710, 204, 206, 32, 8, '#F4B400');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 11.5px sans-serif';
    ctx.fillText('Konfirmasi Semua Unit Ini (2)', 724, 224);

    // 2 Pending Cards + Confirmation Modal Preview Badge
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
      ctx.fillText('Belum Terverifikasi', px + 30, 289);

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
      ctx.fillText('Setiap perubahan memunculkan pesan konfirmasi sebelum disimpan.', px + 32, 422);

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
    // Console Data Alumni: Filter Status Verifikasi, Switcher Tabel/Grid, Aksi Verif/Unverif + Proteksi Sesi + Pagination 10 Data
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('Data Alumni · Filter Verifikasi, Verif/Unverif di Aksi, Proteksi Sesi & Halaman Grid/Tabel', 28, 86);

    // Top Sync & Backup Bar
    drawRoundedRect(ctx, 28, 96, 904, 38, 10, '#FFFFFF', '#E2E8F0');
    drawRoundedRect(ctx, 38, 102, 160, 26, 7, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('Kirim Data Ke Database', 49, 119);
    drawRoundedRect(ctx, 204, 102, 164, 26, 7, '#FFFFFF', '#CBD5E1');
    ctx.fillStyle = '#0A2463';
    ctx.fillText('Tarik Data Dari Database', 215, 119);
    drawRoundedRect(ctx, 376, 102, 146, 26, 7, '#ECFDF5', '#6EE7B7');
    ctx.fillStyle = '#065F46';
    ctx.fillText('Auto-Kirim 10m (09:15)', 388, 119);
    drawRoundedRect(ctx, 528, 102, 144, 26, 7, '#EFF6FF', '#93C5FD');
    ctx.fillStyle = '#1E40AF';
    ctx.fillText('Notif Email Alumni: ON', 540, 119);

    // Filter Status Verifikasi Bar + Layout Switcher [Tabel | Grid Kartu]
    drawRoundedRect(ctx, 28, 142, 904, 54, 12, '#FFFFFF', '#E2E8F0');
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.fillText('Filter Status Verifikasi:', 44, 173);

    drawRoundedRect(ctx, 176, 155, 126, 28, 8, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.fillText('Semua Status (18)', 188, 173);

    drawRoundedRect(ctx, 310, 155, 156, 28, 8, '#ECFDF5', '#6EE7B7');
    ctx.fillStyle = '#065F46';
    ctx.fillText('Sudah Terverifikasi (15)', 322, 173);

    drawRoundedRect(ctx, 474, 155, 156, 28, 8, '#FEF3C7', '#FCD34D');
    ctx.fillStyle = '#92400E';
    ctx.fillText('Belum Terverifikasi (3)', 486, 173);

    // Switcher Tabel | Grid Kartu
    drawRoundedRect(ctx, 766, 155, 72, 28, 7, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.fillText('Tabel', 786, 173);
    drawRoundedRect(ctx, 842, 155, 76, 28, 7, '#F8FAFC', '#CBD5E1');
    ctx.fillStyle = '#334155';
    ctx.fillText('Grid Kartu', 852, 173);

    // Confirmation Note Banner
    drawRoundedRect(ctx, 28, 204, 904, 34, 9, '#EFF6FF', '#93C5FD');
    ctx.fillStyle = '#1E3A8A';
    ctx.font = 'bold 10.5px sans-serif';
    ctx.fillText('Konfirmasi Aman Aktif: Setiap Verifikasi, Unverifikasi, Edit, atau Hapus menampilkan pesan konfirmasi terlebih dahulu.', 44, 225);

    // Sortable Admin Table with Status-only column & 3x2 Actions + Pagination
    drawRoundedRect(ctx, 28, 246, 904, 274, 12, '#FFFFFF', '#E2E8F0');
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(29, 247, 902, 34);
    drawCheckbox(ctx, 42, 257, false);
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Nama & Kontak ↕', 70, 268);
    ctx.fillText('Unit Sekolah / Bidang', 330, 268);
    ctx.fillText('Status', 555, 268);
    ctx.fillStyle = '#475569';
    ctx.fillText('Aksi (Verif/Unverif di Baris Aksi)', 720, 268);

    const rows = [
      { chk: true, n: 'Ignatius Pratama Wijaya', c: 'tama@alumni-tarki.id', u: 'Citra Raya · Teknologi Info', st: 'Terverifikasi', active: true },
      { chk: false, n: 'Maria Theresia Kusuma', c: 'rere@alumni-tarki.id', u: 'Tarakanita 1 · Keuangan', st: 'Terverifikasi', active: false },
      { chk: false, n: 'Rafael Dika Nugroho', c: 'rafael.dika@alumni-tarki.id', u: 'Citra Raya · Data Science', st: 'Belum Terverifikasi', active: false },
    ];
    rows.forEach((r, idx) => {
      const ry = 304 + idx * 52;
      if (r.chk) {
        ctx.fillStyle = '#EFF6FF';
        ctx.fillRect(29, ry - 18, 902, 50);
      }
      ctx.fillStyle = '#F1F5F9';
      ctx.fillRect(29, ry - 19, 902, 1);
      drawCheckbox(ctx, 42, ry - 4, r.chk);

      ctx.fillStyle = '#0A2463';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(r.n, 70, ry);
      if (r.active) {
        drawRoundedRect(ctx, 214, ry - 12, 108, 15, 7, '#ECFDF5', '#A7F3D0');
        ctx.fillStyle = '#065F46';
        ctx.font = 'bold 8.5px sans-serif';
        ctx.fillText('Sesi Anda · Dilindungi', 220, ry);
      }
      ctx.fillStyle = '#475569';
      ctx.font = '10.5px sans-serif';
      ctx.fillText(r.c, 70, ry + 15);
      ctx.fillText(r.u, 330, ry + 5);

      // Status-only badge (non-clickable)
      const isVer = r.st === 'Terverifikasi';
      drawRoundedRect(ctx, 545, ry - 8, 118, 22, 6, isVer ? '#ECFDF5' : '#FEF3C7', isVer ? '#A7F3D0' : '#FCD34D');
      ctx.fillStyle = isVer ? '#065F46' : '#92400E';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText(r.st, 554, ry + 7);

      // Grid 3x2 Action Buttons
      const bx = 720;
      drawRoundedRect(ctx, bx, ry - 15, 56, 18, 4, '#EFF6FF', '#93C5FD');
      ctx.fillStyle = '#1D4ED8';
      ctx.font = 'bold 9.5px sans-serif';
      ctx.fillText('Detail', bx + 14, ry - 2);

      drawRoundedRect(ctx, bx + 60, ry - 15, 52, 18, 4, '#FEF3C7', '#FDE68A');
      ctx.fillStyle = '#B45309';
      ctx.fillText('Ubah', bx + 74, ry - 2);

      if (r.active) {
        drawRoundedRect(ctx, bx + 116, ry - 15, 62, 18, 4, '#F1F5F9', '#CBD5E1');
        ctx.fillStyle = '#64748B';
        ctx.fillText('Terkunci', bx + 125, ry - 2);
      } else {
        drawRoundedRect(ctx, bx + 116, ry - 15, 62, 18, 4, isVer ? '#FFFBEB' : '#ECFDF5', isVer ? '#FCD34D' : '#A7F3D0');
        ctx.fillStyle = isVer ? '#B45309' : '#047857';
        ctx.fillText(isVer ? 'Unverif' : 'Verif', bx + 128, ry - 2);
      }

      drawRoundedRect(ctx, bx, ry + 7, 56, 18, 4, '#F1F5F9', '#CBD5E1');
      ctx.fillStyle = '#334155';
      ctx.fillText('PDF', bx + 18, ry + 20);

      drawRoundedRect(ctx, bx + 60, ry + 7, 52, 18, 4, '#EFF6FF', '#93C5FD');
      ctx.fillStyle = '#0284C7';
      ctx.fillText('+PIC', bx + 72, ry + 20);

      if (r.active) {
        drawRoundedRect(ctx, bx + 116, ry + 7, 62, 18, 4, '#F1F5F9', '#CBD5E1');
        ctx.fillStyle = '#64748B';
        ctx.fillText('Terkunci', bx + 125, ry + 20);
      } else {
        drawRoundedRect(ctx, bx + 116, ry + 7, 62, 18, 4, '#FEF2F2', '#FECACA');
        ctx.fillStyle = '#B91C1C';
        ctx.fillText('Hapus', bx + 131, ry + 20);
      }
    });

    // Pagination footer bar (Works in BOTH Tabel & Grid Kartu)
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(29, 474, 902, 44);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(29, 474, 902, 1);
    ctx.fillStyle = '#475569';
    ctx.font = '11px sans-serif';
    ctx.fillText('Menampilkan 1–10 dari 18 data · Halaman berlaku di tampilan Tabel & Grid Kartu', 46, 501);

    drawRoundedRect(ctx, 740, 483, 32, 26, 6, '#FFFFFF', '#CBD5E1');
    ctx.fillStyle = '#64748B';
    ctx.fillText('‹', 753, 500);
    drawRoundedRect(ctx, 778, 483, 28, 26, 6, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('1', 789, 500);
    drawRoundedRect(ctx, 812, 483, 28, 26, 6, '#FFFFFF', '#CBD5E1');
    ctx.fillStyle = '#334155';
    ctx.fillText('2', 823, 500);
    drawRoundedRect(ctx, 846, 483, 32, 26, 6, '#FFFFFF', '#CBD5E1');
    ctx.fillText('›', 859, 500);
  } else {
    // Dedicated Screenshot: 'sync' — Tab Database Code.gs v2.32.0, Banner Tarakanita Auto-Fit, Subpath /alstar/, Port 9630 & APK
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('Tab Database (Code.gs v2.32.0), URL /alstar/ & Banner Tarakanita Auto-Fit', 28, 88);

    // Sync & Sample Seed Control Card
    drawRoundedRect(ctx, 28, 102, 904, 106, 12, '#FFFFFF', '#BAE6FD');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('Kontrol Sinkronisasi Dua Arah & Banner Tarakanita Auto-Fit (Eksklusif Super Admin)', 46, 126);

    drawRoundedRect(ctx, 46, 138, 174, 34, 8, '#0A2463');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('Kirim Data Ke Database', 61, 159);

    drawRoundedRect(ctx, 228, 138, 178, 34, 8, '#FFFFFF', '#3E92CC');
    ctx.fillStyle = '#0A2463';
    ctx.fillText('Tarik Data Dari Database', 243, 159);

    drawRoundedRect(ctx, 414, 138, 206, 34, 8, '#F0F9FF', '#3E92CC');
    ctx.fillStyle = '#0A2463';
    ctx.fillText('Unggah / Preset Tarakanita', 436, 159);

    drawRoundedRect(ctx, 628, 138, 170, 34, 8, '#ECFDF5', '#6EE7B7');
    ctx.fillStyle = '#065F46';
    ctx.fillText('Simpan Pengaturan -> DB', 645, 159);

    drawRoundedRect(ctx, 806, 138, 110, 34, 8, '#059669');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Buka Database', 822, 159);

    ctx.fillStyle = '#64748B';
    ctx.font = '10.5px sans-serif';
    ctx.fillText('Sinkron terakhir: 10 Des 2026 · Code.gs v2.32.0 · Pengembang Tetap: Antonius Seno Pratomo, S.Kom. · Lokal Port 9630.', 46, 192);

    // Link Spreadsheet & Link Web App GS Configuration Card
    drawRoundedRect(ctx, 28, 220, 904, 294, 12, '#FFFFFF', '#E2E8F0');
    ctx.fillStyle = '#0A2463';
    ctx.font = 'bold 13.5px sans-serif';
    ctx.fillText('Pengaturan Link Google Spreadsheet (Otomatis Masuk Code.gs) & Web App GS', 46, 246);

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

    // Blueprint Code.gs v2.32.0 preview footer
    drawRoundedRect(ctx, 46, 386, 868, 114, 10, '#0F172A');
    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 11px monospace';
    ctx.fillText("google-apps-script/Code.gs (v2.32.0) · Pengembang Terkunci: Antonius Seno Pratomo, S.Kom.", 62, 412);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '10.5px monospace';
    ctx.fillText('Web Publik: http://tarakanita.ddns.net/alstar/ · Lokal: http://localhost:9630/alstar/ (port 9630).', 62, 438);
    ctx.fillText('Banner Auto-Fit (1200x450) -> Google Sheets · APK: ALSTAR-mobile.apk (.github/workflows/build-apk.yml).', 62, 458);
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
  doc.text('DOKUMEN BUKU PANDUAN PENGGUNA · ALSTAR (Alumni Sekolah Tarakanita)', logoData ? 45 : 14, 14);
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
      `ALSTAR (Alumni Sekolah Tarakanita) · Buku Panduan (${spec.roleId.toUpperCase()}) · Pembuat: Antonius Seno Pratomo, S.Kom. · Hal ${p}/${pageCount}`,
      14,
      289
    );
  }

  doc.save(`buku-panduan-alstar-${spec.roleId}.pdf`);
}
