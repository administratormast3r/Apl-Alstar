import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { getTarkiLogoPngDataUrl } from '../components/TarkiLogo';
import { AlumniRecord, InfoReuni } from '../types/alumni';

export function exportAlumniToExcel(records: AlumniRecord[], filterLabel: string): void {
  // 1. Sheet Utama: Rekap Data Alumni Lengkap (Semua Data untuk Pelaporan & Arsip Sekolah)
  const rows = records.map((a, idx) => ({
    No: idx + 1,
    'ID Alumni': a.id_alumni,
    'Unit Sekolah Tarakanita': a.unit_sekolah || 'SMA Tarakanita Citra Raya',
    'Nama Lengkap': a.nama_lengkap,
    Panggilan: a.nama_panggilan || '-',
    'Jenis Kelamin': a.jenis_kelamin,
    'Tempat Lahir': a.tempat_lahir || '-',
    'Tanggal Lahir': a.tanggal_lahir || '-',
    Angkatan: `Angkatan ${a.angkatan}`,
    'Tahun Lulus': a.tahun_lulus,
    'Jurusan SMA': a.jurusan_sma,
    'Nomor WhatsApp / Telp': a.no_whatsapp,
    Email: a.email,
    'Alamat Lengkap Domisili': a.alamat_lengkap || '-',
    'Kota Domisili': a.kota_domisili,
    'Negara Domisili': a.negara_domisili,
    'Status Studi Lanjut': a.status_studi,
    'Perguruan Tinggi': a.nama_kampus || '-',
    'Fakultas & Prodi': a.fakultas_prodi || '-',
    'Jalur Masuk PT': a.jalur_masuk,
    'Status Aktivitas': a.status_aktivitas,
    'Bidang Industri': a.bidang_industri || '-',
    'Jabatan / Posisi': a.jabatan_posisi || '-',
    'Perusahaan / Instansi': a.nama_perusahaan || '-',
    'Waktu Tunggu Kerja': a.waktu_tunggu_kerja,
    'Bersedia Mentor': a.bersedia_mentor,
    'Kesan & Pesan': a.kesan_pesan || '-',
    LinkedIn: a.linkedin_url || '-',
    Instagram: a.instagram_handle || '-',
    'Pengaturan Privasi': a.privasi_kontak,
    'Status Verifikasi Admin': a.status_verifikasi,
    'Waktu Pembaruan': a.updated_at,
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);

  const colKeys = Object.keys(rows[0] || {});
  worksheet['!cols'] = colKeys.map((k) => ({
    wch: Math.max(k.length + 3, 14),
  }));

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Alumni Lengkap');

  // 2. Sheet Ringkasan Statistik Tracer Study (Untuk Akreditasi & Rapat Pimpinan)
  const total = records.length;
  const verifiedCount = records.filter((r) => r.status_verifikasi === 'Terverifikasi').length;
  const kuliahCount = records.filter((r) => r.status_studi !== 'Tidak Kuliah').length;
  const kerjaCount = records.filter((r) => r.status_aktivitas === 'Bekerja').length;
  const usahaCount = records.filter((r) => r.status_aktivitas === 'Wirausaha').length;
  const mentorCount = records.filter((r) => r.bersedia_mentor === 'Ya').length;

  const activityMap = new Map<string, number>();
  records.forEach((r) => {
    activityMap.set(r.status_aktivitas, (activityMap.get(r.status_aktivitas) || 0) + 1);
  });

  const jalurMap = new Map<string, number>();
  records.forEach((r) => {
    if (r.jalur_masuk && r.jalur_masuk !== '-') {
      jalurMap.set(r.jalur_masuk, (jalurMap.get(r.jalur_masuk) || 0) + 1);
    }
  });

  const unitMap = new Map<string, number>();
  records.forEach((r) => {
    const unit = r.unit_sekolah || 'SMA Tarakanita Citra Raya';
    unitMap.set(unit, (unitMap.get(unit) || 0) + 1);
  });

  const summaryRows = [
    { Indikator: 'Nama Lembaga', Nilai: 'Yayasan Tarakanita (Seluruh Sekolah Tarakanita)' },
    { Indikator: 'Cakupan Filter Laporan', Nilai: filterLabel },
    { Indikator: 'Tanggal Pembuatan Laporan', Nilai: new Date().toLocaleDateString('id-ID', { dateStyle: 'full' }) },
    { Indikator: 'Total Alumni Terdata dalam Tampilan Ini', Nilai: total },
    {
      Indikator: 'Jumlah Alumni Terverifikasi Admin',
      Nilai: `${verifiedCount} (${total ? Math.round((verifiedCount / total) * 100) : 0}%)`,
    },
    {
      Indikator: 'Melanjutkan ke Perguruan Tinggi (D3/S1/S2/S3)',
      Nilai: `${kuliahCount} (${total ? Math.round((kuliahCount / total) * 100) : 0}%)`,
    },
    {
      Indikator: 'Bekerja (Karyawan / Profesional)',
      Nilai: `${kerjaCount} (${total ? Math.round((kerjaCount / total) * 100) : 0}%)`,
    },
    {
      Indikator: 'Wirausaha / Membuka Usaha Sendiri',
      Nilai: `${usahaCount} (${total ? Math.round((usahaCount / total) * 100) : 0}%)`,
    },
    {
      Indikator: 'Alumni Bersedia Menjadi Mentor / Narasumber Siswa',
      Nilai: `${mentorCount} (${total ? Math.round((mentorCount / total) * 100) : 0}%)`,
    },
    { Indikator: '--- Sebaran per Unit Sekolah Tarakanita ---', Nilai: '---' },
    ...Array.from(unitMap.entries()).map(([k, v]) => ({
      Indikator: `Unit: ${k}`,
      Nilai: `${v} alumni`,
    })),
    { Indikator: '--- Rincian Sebaran Aktivitas Utama ---', Nilai: '---' },
    ...Array.from(activityMap.entries()).map(([k, v]) => ({
      Indikator: `Aktivitas: ${k}`,
      Nilai: `${v} (${total ? Math.round((v / total) * 100) : 0}%)`,
    })),
    { Indikator: '--- Rincian Jalur Masuk Perguruan Tinggi ---', Nilai: '---' },
    ...Array.from(jalurMap.entries()).map(([k, v]) => ({
      Indikator: `Jalur Masuk: ${k}`,
      Nilai: `${v} orang`,
    })),
  ];

  const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
  summarySheet['!cols'] = [{ wch: 48 }, { wch: 38 }];
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Ringkasan Statistik Akreditasi');

  // 3. Sheet Sebaran per Angkatan
  const angkatanMap = new Map<number, { total: number; terverifikasi: number; kuliah: number; kerja: number }>();
  records.forEach((r) => {
    const cur = angkatanMap.get(r.angkatan) || { total: 0, terverifikasi: 0, kuliah: 0, kerja: 0 };
    cur.total += 1;
    if (r.status_verifikasi === 'Terverifikasi') cur.terverifikasi += 1;
    if (r.status_studi !== 'Tidak Kuliah') cur.kuliah += 1;
    if (r.status_aktivitas === 'Bekerja' || r.status_aktivitas === 'Wirausaha') cur.kerja += 1;
    angkatanMap.set(r.angkatan, cur);
  });

  const angkatanRows = Array.from(angkatanMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([akt, data]) => ({
      Angkatan: `Angkatan ${akt}`,
      'Total Terdata': data.total,
      'Terverifikasi Admin': data.terverifikasi,
      'Studi Lanjut': data.kuliah,
      'Bekerja / Wirausaha': data.kerja,
      '% Terverifikasi': `${Math.round((data.terverifikasi / data.total) * 100)}%`,
    }));

  const angkatanSheet = XLSX.utils.json_to_sheet(angkatanRows);
  angkatanSheet['!cols'] = [{ wch: 18 }, { wch: 16 }, { wch: 22 }, { wch: 16 }, { wch: 22 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(workbook, angkatanSheet, 'Rekap per Angkatan');

  const safeName = filterLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  XLSX.writeFile(workbook, `laporan-alumni-tarki-${safeName}.xlsx`);
}

export function exportAlumniToCsv(records: AlumniRecord[], filterLabel: string): void {
  const headers = [
    'No',
    'ID Alumni',
    'Unit Sekolah Tarakanita',
    'Nama Lengkap',
    'Nama Panggilan',
    'Jenis Kelamin',
    'Tempat Lahir',
    'Tanggal Lahir',
    'Angkatan',
    'Tahun Lulus',
    'Jurusan SMA',
    'Nomor WhatsApp / Telp',
    'Email',
    'Alamat Lengkap',
    'Kota Domisili',
    'Negara Domisili',
    'Status Studi',
    'Perguruan Tinggi',
    'Fakultas & Prodi',
    'Jalur Masuk',
    'Status Aktivitas',
    'Bidang Industri',
    'Jabatan / Posisi',
    'Perusahaan / Instansi',
    'Waktu Tunggu Kerja',
    'Bersedia Mentor',
    'Kesan & Pesan',
    'LinkedIn',
    'Instagram',
    'Status Verifikasi Admin',
    'Terakhir Diperbarui',
  ];

  const escapeCsv = (val: string | number) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const lines = [
    headers.map(escapeCsv).join(','),
    ...records.map((a, idx) =>
      [
        idx + 1,
        a.id_alumni,
        a.unit_sekolah || 'SMA Tarakanita Citra Raya',
        a.nama_lengkap,
        a.nama_panggilan || '',
        a.jenis_kelamin,
        a.tempat_lahir || '',
        a.tanggal_lahir || '',
        a.angkatan,
        a.tahun_lulus,
        a.jurusan_sma,
        a.no_whatsapp,
        a.email,
        a.alamat_lengkap || '',
        a.kota_domisili,
        a.negara_domisili,
        a.status_studi,
        a.nama_kampus || '',
        a.fakultas_prodi || '',
        a.jalur_masuk || '',
        a.status_aktivitas,
        a.bidang_industri || '',
        a.jabatan_posisi || '',
        a.nama_perusahaan || '',
        a.waktu_tunggu_kerja || '',
        a.bersedia_mentor,
        a.kesan_pesan || '',
        a.linkedin_url || '',
        a.instagram_handle || '',
        a.status_verifikasi,
        a.updated_at,
      ]
        .map(escapeCsv)
        .join(',')
    ),
  ];

  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = filterLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  a.href = url;
  a.download = `laporan-alumni-tarki-${safeName}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportAlumniToPdf(records: AlumniRecord[], filterLabel: string): Promise<void> {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const logoData = await getTarkiLogoPngDataUrl(120);

  doc.setFillColor(10, 36, 99); // #0A2463
  doc.rect(0, 0, 297, 26, 'F');
  if (logoData) {
    doc.addImage(logoData, 'PNG', 10, 4, 18, 18);
  }
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text('JEJAK TARKI — Laporan Resmi Pendataan & Tracer Study Alumni', logoData ? 32 : 14, 11);
  doc.setFontSize(9);
  doc.text(
    `Jaringan Sekolah Yayasan Tarakanita  |  Cakupan: ${filterLabel}  |  Total: ${records.length} Alumni Terdata`,
    logoData ? 32 : 14,
    18
  );

  const verifiedCount = records.filter((r) => r.status_verifikasi === 'Terverifikasi').length;
  const workingCount = records.filter(
    (r) => r.status_aktivitas === 'Bekerja' || r.status_aktivitas === 'Wirausaha'
  ).length;
  const studyingCount = records.filter((r) => r.status_studi !== 'Tidak Kuliah').length;

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(8.5);
  doc.text(
    `Ringkasan Akreditasi: Terverifikasi ${verifiedCount} (${records.length ? Math.round((verifiedCount / records.length) * 100) : 0}%)   ·   Studi Lanjut ${studyingCount} (${records.length ? Math.round((studyingCount / records.length) * 100) : 0}%)   ·   Bekerja / Wirausaha ${workingCount}   ·   Dicetak ${new Date().toLocaleDateString('id-ID')}`,
    14,
    33
  );

  autoTable(doc, {
    startY: 37,
    head: [
      [
        'No',
        'Unit Sekolah',
        'Nama Lengkap',
        'Akt / Lulus',
        'No. Telp / WA',
        'Email',
        'Domisili',
        'Studi Lanjut',
        'Karier & Instansi',
        'Verifikasi',
      ],
    ],
    body: records.map((a, idx) => [
      idx + 1,
      a.unit_sekolah || 'SMA Tarakanita Citra Raya',
      a.nama_lengkap,
      `Akt ${a.angkatan} (${a.tahun_lulus})`,
      a.no_whatsapp,
      a.email,
      a.kota_domisili,
      a.status_studi === 'Tidak Kuliah' ? 'Tidak Kuliah' : `${a.status_studi} · ${a.nama_kampus || '-'}`,
      `${a.status_aktivitas}${a.nama_perusahaan ? ` (${a.nama_perusahaan})` : ''}`,
      a.status_verifikasi,
    ]),
    styles: {
      fontSize: 7.2,
      cellPadding: 2,
      textColor: [15, 23, 42],
    },
    headStyles: {
      fillColor: [10, 36, 99],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });

  const safeName = filterLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`laporan-akreditasi-tarki-${safeName}.pdf`);
}

export async function exportSingleAlumniToPdf(
  alumni: AlumniRecord,
  options: { includePrivate?: boolean } = {}
): Promise<void> {
  const includePrivate = Boolean(options.includePrivate);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const logoData = await getTarkiLogoPngDataUrl(150);

  // Header Banner
  doc.setFillColor(10, 36, 99);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setFillColor(244, 180, 0);
  doc.rect(0, 32, 210, 1.5, 'F');

  if (logoData) {
    doc.addImage(logoData, 'PNG', 12, 5, 22, 22);
  }

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('JEJAK TARKI — ARSIP BIODATA & TRACER STUDY ALUMNI', logoData ? 38 : 14, 13);

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `${alumni.unit_sekolah || 'SMA Tarakanita Citra Raya'} · Yayasan Tarakanita`,
    logoData ? 38 : 14,
    20
  );
  doc.setFontSize(8.5);
  doc.setTextColor(219, 234, 254);
  doc.text(
    `ID Arsip: ${alumni.id_alumni}   |   Status: ${alumni.status_verifikasi}   |   Dicetak: ${new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}`,
    logoData ? 38 : 14,
    26.5
  );

  // Identity Title Box
  doc.setTextColor(10, 36, 99);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text(alumni.nama_lengkap, 14, 44);

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Sapaan: Kak ${alumni.nama_panggilan || '-'}   ·   Angkatan ${alumni.angkatan} (Lulus ${alumni.tahun_lulus})   ·   Jurusan ${alumni.jurusan_sma}`,
    14,
    50
  );

  if (!includePrivate) {
    doc.setFillColor(240, 249, 255);
    doc.roundedRect(14, 54, 182, 9, 2, 2, 'F');
    doc.setFontSize(8);
    doc.setTextColor(3, 105, 161);
    doc.text(
      'Catatan Privasi: Dicetak dari tampilan publik. Nomor WhatsApp, Email, TTL, dan Alamat Lengkap dilindungi.',
      17,
      59.8
    );
  }

  let currentY = includePrivate ? 56 : 67;

  // Section A: Identitas & Domisili
  autoTable(doc, {
    startY: currentY,
    head: [['A. IDENTITAS PRIBADI & ASAL SEKOLAH', 'KETERANGAN']],
    body: [
      ['Asal Sekolah Tarakanita', alumni.unit_sekolah || 'SMA Tarakanita Citra Raya'],
      ['Nama Lengkap & Panggilan', `${alumni.nama_lengkap} (${alumni.nama_panggilan || '-'})`],
      ['Angkatan & Tahun Lulus', `Angkatan ke-${alumni.angkatan} · Tahun Lulus ${alumni.tahun_lulus}`],
      ['Jurusan / Peminatan', alumni.jurusan_sma],
      ['Jenis Kelamin', alumni.jenis_kelamin],
      [
        'Tempat, Tanggal Lahir',
        includePrivate
          ? `${alumni.tempat_lahir || '-'}, ${alumni.tanggal_lahir || '-'}`
          : 'Dilindungi (Hanya Admin Sekolah)',
      ],
      ['Kota & Negara Domisili', `${alumni.kota_domisili}, ${alumni.negara_domisili}`],
      [
        'Alamat Lengkap',
        includePrivate ? alumni.alamat_lengkap || '-' : 'Dilindungi (Hanya Admin Sekolah)',
      ],
    ],
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 2.5, textColor: [15, 23, 42] },
    headStyles: { fillColor: [10, 36, 99], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 62, fontStyle: 'bold', fillColor: [248, 250, 252] } },
  });

  currentY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 5;

  // Section B: Kontak & Jejaring
  autoTable(doc, {
    startY: currentY,
    head: [['B. KONTAK & JEJARING DIGITAL', 'KETERANGAN']],
    body: [
      [
        'Nomor WhatsApp / Telepon',
        includePrivate ? alumni.no_whatsapp || '-' : 'Dilindungi (Hanya Admin Sekolah)',
      ],
      [
        'Email Aktif',
        includePrivate ? alumni.email || '-' : 'Dilindungi (Hanya Admin Sekolah)',
      ],
      ['Pengaturan Privasi Kontak', alumni.privasi_kontak],
      ['Profil LinkedIn', alumni.linkedin_url || '-'],
      ['Instagram', alumni.instagram_handle || '-'],
    ],
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 2.5, textColor: [15, 23, 42] },
    headStyles: { fillColor: [62, 146, 204], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 62, fontStyle: 'bold', fillColor: [248, 250, 252] } },
  });

  currentY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 5;

  // Section C & D: Studi & Karier
  autoTable(doc, {
    startY: currentY,
    head: [['C. DATA TRACER STUDY (STUDI & KARIER)', 'KETERANGAN']],
    body: [
      ['Jenjang Pendidikan Lanjutan', alumni.status_studi],
      ['Nama Perguruan Tinggi', alumni.nama_kampus || '-'],
      ['Fakultas & Program Studi', alumni.fakultas_prodi || '-'],
      ['Jalur Masuk Perguruan Tinggi', alumni.jalur_masuk || '-'],
      ['Status Aktivitas Saat Ini', alumni.status_aktivitas],
      ['Bidang Industri / Sektor', alumni.bidang_industri || '-'],
      ['Jabatan / Posisi', alumni.jabatan_posisi || '-'],
      ['Perusahaan / Instansi / Usaha', alumni.nama_perusahaan || '-'],
      ['Waktu Tunggu Kerja Pertama', alumni.waktu_tunggu_kerja || '-'],
      ['Kesediaan Jadi Mentor Adik Kelas', alumni.bersedia_mentor],
    ],
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 2.5, textColor: [15, 23, 42] },
    headStyles: { fillColor: [10, 36, 99], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 62, fontStyle: 'bold', fillColor: [248, 250, 252] } },
  });

  currentY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

  // Section D: Kesan & Pesan
  if (currentY < 252) {
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(10, 36, 99);
    doc.text('D. Kesan & Pesan untuk Sekolah Tarakanita:', 14, currentY);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    const wrappedNote = doc.splitTextToSize(`"${alumni.kesan_pesan || '-'}"`, 180);
    doc.text(wrappedNote, 14, currentY + 5.5);
  }

  // Footer
  doc.setDrawColor(226, 232, 240);
  doc.line(14, 278, 196, 278);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Arsip Resmi JEJAK TARKI · Yayasan Tarakanita · Terakhir diperbarui: ${new Date(alumni.updated_at).toLocaleDateString('id-ID')}`,
    14,
    284
  );

  const safeSlug = alumni.nama_lengkap.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`arsip-alumni-${alumni.id_alumni}-${safeSlug}.pdf`);
}

function escapeHtml(val: string | number | undefined | null): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildAlumniDossierMarkup(
  alumni: AlumniRecord,
  includePrivate: boolean,
  logoData: string,
  printedDate: string,
  isLast: boolean
): string {
  const updatedDate = new Date(alumni.updated_at).toLocaleDateString('id-ID', { dateStyle: 'long' });

  const ttlText = includePrivate
    ? `${alumni.tempat_lahir || '-'}, ${alumni.tanggal_lahir || '-'}`
    : 'Dilindungi (Hanya Admin Sekolah)';
  const alamatText = includePrivate
    ? alumni.alamat_lengkap || '-'
    : 'Dilindungi (Hanya Admin Sekolah)';
  const waText = includePrivate
    ? alumni.no_whatsapp || '-'
    : 'Dilindungi (Hanya Admin Sekolah)';
  const emailText = includePrivate
    ? alumni.email || '-'
    : 'Dilindungi (Hanya Admin Sekolah)';

  return `<div class="${isLast ? 'dossier-page last-page' : 'dossier-page'}">
  <div class="header">
    ${logoData ? `<img src="${logoData}" alt="Logo Tarakanita" />` : ''}
    <div class="header-title">
      <p class="header-kicker">Yayasan Tarakanita · JEJAK TARKI</p>
      <h1>LEMBAR PEMBERKASAN DATA ALUMNI</h1>
      <p class="header-sub">${escapeHtml(alumni.unit_sekolah || 'SMA Tarakanita Citra Raya')} · Arsip Resmi Sekolah</p>
    </div>
  </div>

  <div class="meta-bar">
    <span>ID Alumni: <strong>${escapeHtml(alumni.id_alumni)}</strong></span>
    <span>Status Verifikasi: <strong>${escapeHtml(alumni.status_verifikasi)}</strong></span>
    <span>Dicetak: <strong>${escapeHtml(printedDate)}</strong></span>
  </div>

  <div class="identity-banner">
    <h2>${escapeHtml(alumni.nama_lengkap)}</h2>
    <p>Sapaan: Kak ${escapeHtml(alumni.nama_panggilan || '-')} · Angkatan ${escapeHtml(alumni.angkatan)} (Lulus ${escapeHtml(alumni.tahun_lulus)}) · Jurusan ${escapeHtml(alumni.jurusan_sma)}</p>
  </div>

  <div class="section-title">A. IDENTITAS PRIBADI &amp; ASAL SEKOLAH</div>
  <table>
    <tr><td class="label">Unit Sekolah Tarakanita</td><td>${escapeHtml(alumni.unit_sekolah || 'SMA Tarakanita Citra Raya')}</td></tr>
    <tr><td class="label">Nama Lengkap &amp; Panggilan</td><td>${escapeHtml(alumni.nama_lengkap)} (${escapeHtml(alumni.nama_panggilan || '-')})</td></tr>
    <tr><td class="label">Angkatan &amp; Tahun Lulus</td><td>Angkatan ke-${escapeHtml(alumni.angkatan)} · Tahun Lulus ${escapeHtml(alumni.tahun_lulus)}</td></tr>
    <tr><td class="label">Jurusan / Peminatan</td><td>${escapeHtml(alumni.jurusan_sma)}</td></tr>
    <tr><td class="label">Jenis Kelamin</td><td>${escapeHtml(alumni.jenis_kelamin)}</td></tr>
    <tr><td class="label">Tempat, Tanggal Lahir</td><td>${escapeHtml(ttlText)}</td></tr>
    <tr><td class="label">Kota &amp; Negara Domisili</td><td>${escapeHtml(alumni.kota_domisili)}, ${escapeHtml(alumni.negara_domisili)}</td></tr>
    <tr><td class="label">Alamat Lengkap</td><td>${escapeHtml(alamatText)}</td></tr>
  </table>

  <div class="section-title sky">B. KONTAK &amp; JEJARING DIGITAL</div>
  <table>
    <tr><td class="label">Nomor WhatsApp / Telepon</td><td>${escapeHtml(waText)}</td></tr>
    <tr><td class="label">Email Aktif</td><td>${escapeHtml(emailText)}</td></tr>
    <tr><td class="label">Pengaturan Privasi</td><td>${escapeHtml(alumni.privasi_kontak)}</td></tr>
    <tr><td class="label">LinkedIn / Instagram</td><td>${escapeHtml(alumni.linkedin_url || '-')} / ${escapeHtml(alumni.instagram_handle || '-')}</td></tr>
  </table>

  <div class="section-title">C. DATA TRACER STUDY (STUDI LANJUT &amp; KARIER)</div>
  <table>
    <tr><td class="label">Pendidikan Lanjutan</td><td>${escapeHtml(alumni.status_studi)}${alumni.nama_kampus ? ` · ${escapeHtml(alumni.nama_kampus)}` : ''}</td></tr>
    <tr><td class="label">Fakultas &amp; Program Studi</td><td>${escapeHtml(alumni.fakultas_prodi || '-')}</td></tr>
    <tr><td class="label">Jalur Masuk PT</td><td>${escapeHtml(alumni.jalur_masuk || '-')}</td></tr>
    <tr><td class="label">Status Aktivitas</td><td>${escapeHtml(alumni.status_aktivitas)}</td></tr>
    <tr><td class="label">Bidang Industri &amp; Jabatan</td><td>${escapeHtml(alumni.bidang_industri || '-')} · ${escapeHtml(alumni.jabatan_posisi || '-')}</td></tr>
    <tr><td class="label">Perusahaan / Instansi</td><td>${escapeHtml(alumni.nama_perusahaan || '-')}</td></tr>
    <tr><td class="label">Waktu Tunggu Kerja</td><td>${escapeHtml(alumni.waktu_tunggu_kerja || '-')}</td></tr>
    <tr><td class="label">Kesediaan Jadi Mentor</td><td>${escapeHtml(alumni.bersedia_mentor)}</td></tr>
  </table>

  <div class="note-box">
    <strong>D. Kesan &amp; Pesan untuk Sekolah:</strong> “${escapeHtml(alumni.kesan_pesan || '-')}”
  </div>

  <div class="sign-grid">
    <div class="sign-box">
      <p>Alumni / Pemilik Data,</p>
      <div class="sign-space"></div>
      <div class="sign-line">${escapeHtml(alumni.nama_lengkap)}</div>
    </div>
    <div class="sign-box">
      <p>Mengetahui, Admin / Koordinator Sekolah,</p>
      <div class="sign-space"></div>
      <div class="sign-line">Pengurus JEJAK TARKI</div>
    </div>
  </div>

  <div class="footer">
    <span>Dokumen Pemberkasan Resmi JEJAK TARKI · Yayasan Tarakanita</span>
    <span>Pembaruan data terakhir: ${escapeHtml(updatedDate)}</span>
  </div>
</div>`;
}

function triggerHtmlPrintIframe(html: string): void {
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    iframe.remove();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const cleanup = () => {
    window.setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 1000);
  };

  iframe.contentWindow.onafterprint = cleanup;
  window.setTimeout(() => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    window.setTimeout(cleanup, 60000);
  }, 250);
}

const DOSSIER_PRINT_CSS = `
  @page { size: A4 portrait; margin: 14mm 15mm; }
  * { box-sizing: border-box; }
  body {
    font-family: "Plus Jakarta Sans", Arial, sans-serif;
    color: #0f172a;
    margin: 0;
    padding: 0;
    font-size: 11px;
    line-height: 1.45;
  }
  .dossier-page { page-break-after: always; }
  .dossier-page.last-page { page-break-after: auto; }
  .header {
    display: flex;
    align-items: center;
    gap: 14px;
    border-bottom: 3px solid #0A2463;
    padding-bottom: 10px;
    margin-bottom: 12px;
  }
  .header img { width: 52px; height: 52px; object-fit: contain; }
  .header-title { flex: 1; }
  .header-kicker {
    font-size: 9.5px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #3E92CC;
    text-transform: uppercase;
    margin: 0 0 2px;
  }
  .header h1 {
    font-size: 16px;
    margin: 0;
    color: #0A2463;
    letter-spacing: 0.01em;
  }
  .header-sub {
    font-size: 10.5px;
    color: #475569;
    margin: 2px 0 0;
  }
  .meta-bar {
    display: flex;
    justify-content: space-between;
    background: #F8FAFC;
    border: 1px solid #CBD5E1;
    border-radius: 6px;
    padding: 7px 10px;
    margin-bottom: 12px;
    font-size: 10px;
  }
  .meta-bar strong { color: #0A2463; }
  .identity-banner {
    margin-bottom: 12px;
  }
  .identity-banner h2 {
    margin: 0;
    font-size: 15px;
    color: #0A2463;
  }
  .identity-banner p {
    margin: 2px 0 0;
    color: #475569;
    font-size: 10.5px;
  }
  .section-title {
    background: #0A2463;
    color: #ffffff;
    font-size: 10.5px;
    font-weight: 700;
    padding: 5px 9px;
    margin: 10px 0 0;
    letter-spacing: 0.03em;
  }
  .section-title.sky { background: #3E92CC; }
  table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 8px;
  }
  td {
    border: 1px solid #CBD5E1;
    padding: 5px 8px;
    vertical-align: top;
  }
  td.label {
    width: 34%;
    background: #F8FAFC;
    font-weight: 600;
    color: #1e293b;
  }
  .note-box {
    border: 1px solid #CBD5E1;
    background: #F8FAFC;
    padding: 8px 10px;
    border-radius: 4px;
    font-style: italic;
    color: #334155;
    margin-top: 6px;
  }
  .sign-grid {
    display: flex;
    justify-content: space-between;
    gap: 24px;
    margin-top: 22px;
    page-break-inside: avoid;
  }
  .sign-box {
    width: 44%;
    text-align: center;
    font-size: 10.5px;
  }
  .sign-space { height: 54px; }
  .sign-line {
    border-top: 1px solid #334155;
    padding-top: 4px;
    font-weight: 600;
    color: #0A2463;
  }
  .footer {
    margin-top: 14px;
    border-top: 1px solid #E2E8F0;
    padding-top: 6px;
    font-size: 9px;
    color: #64748B;
    display: flex;
    justify-content: space-between;
  }
`;

export async function printSingleAlumniDossier(
  alumni: AlumniRecord,
  options: { includePrivate?: boolean } = {}
): Promise<void> {
  const includePrivate = Boolean(options.includePrivate);
  const logoData = await getTarkiLogoPngDataUrl(150);
  const printedDate = new Date().toLocaleDateString('id-ID', { dateStyle: 'long' });

  const bodyMarkup = buildAlumniDossierMarkup(alumni, includePrivate, logoData, printedDate, true);
  const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>Lembar Pemberkasan Alumni - ${escapeHtml(alumni.nama_lengkap)}</title>
<style>${DOSSIER_PRINT_CSS}</style>
</head>
<body>${bodyMarkup}</body>
</html>`;

  triggerHtmlPrintIframe(html);
}

export async function printMultipleAlumniDossiers(
  records: AlumniRecord[],
  options: { includePrivate?: boolean } = {}
): Promise<void> {
  if (!records.length) return;
  const includePrivate = Boolean(options.includePrivate);
  const logoData = await getTarkiLogoPngDataUrl(150);
  const printedDate = new Date().toLocaleDateString('id-ID', { dateStyle: 'long' });

  const pagesMarkup = records
    .map((alumni, idx) =>
      buildAlumniDossierMarkup(
        alumni,
        includePrivate,
        logoData,
        printedDate,
        idx === records.length - 1
      )
    )
    .join('\n');

  const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>Lembar Pemberkasan Massal (${records.length} Alumni) — JEJAK TARKI</title>
<style>${DOSSIER_PRINT_CSS}</style>
</head>
<body>${pagesMarkup}</body>
</html>`;

  triggerHtmlPrintIframe(html);
}

export function exportDatabaseBackupJson(payload: {
  alumni: AlumniRecord[];
  infoReuni: InfoReuni[];
  source: 'google_sheets' | 'local_demo';
  exportedBy: string;
  scopeLabel: string;
}): string {
  const now = new Date();
  const backupPayload = {
    app: 'JEJAK TARKI — Jejaring & Tracer Study Alumni Yayasan Tarakanita',
    backup_version: '1.0',
    exported_at: now.toISOString(),
    exported_by: payload.exportedBy,
    data_source: payload.source,
    scope: payload.scopeLabel,
    summary: {
      total_alumni: payload.alumni.length,
      terverifikasi: payload.alumni.filter((a) => a.status_verifikasi === 'Terverifikasi').length,
      menunggu_verifikasi: payload.alumni.filter((a) => a.status_verifikasi === 'Menunggu Verifikasi')
        .length,
      total_agenda_reuni: payload.infoReuni.length,
    },
    data: {
      alumni: payload.alumni,
      info_reuni: payload.infoReuni,
    },
  };

  const jsonStr = JSON.stringify(backupPayload, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(
    2,
    '0'
  )}`;
  const filename = `backup-database-jejak-tarki-${stamp}.json`;
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  return filename;
}

