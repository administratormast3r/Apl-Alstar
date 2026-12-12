import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { getTarkiLogoPngDataUrl } from '../components/TarkiLogo';
import { getStoredBranding } from '../context/BrandingContext';
import { AdminUser, AgendaCategoryRecord, AlumniRecord, InfoReuni } from '../types/alumni';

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

export const AVAILABLE_PDF_COLUMNS = [
  { id: 'no', label: 'No' },
  { id: 'unit_sekolah', label: 'Unit Sekolah' },
  { id: 'nama_lengkap', label: 'Nama Lengkap' },
  { id: 'angkatan', label: 'Angkatan & Lulus' },
  { id: 'no_whatsapp', label: 'No. WhatsApp' },
  { id: 'email', label: 'Email' },
  { id: 'kota_domisili', label: 'Domisili' },
  { id: 'status_studi', label: 'Studi Lanjut' },
  { id: 'status_aktivitas', label: 'Karier & Instansi' },
  { id: 'status_verifikasi', label: 'Verifikasi' },
  { id: 'jurusan_sma', label: 'Jurusan SMA' },
  { id: 'jenis_kelamin', label: 'Gender' },
  { id: 'tempat_lahir', label: 'Tempat Lahir' },
  { id: 'tanggal_lahir', label: 'Tgl Lahir' },
  { id: 'alamat_lengkap', label: 'Alamat' },
  { id: 'kesan_pesan', label: 'Kesan & Pesan' },
];

export async function exportAlumniToPdf(
  records: AlumniRecord[],
  filterLabel: string,
  selectedColumns?: string[]
): Promise<void> {
  const defaultCols = ['no', 'unit_sekolah', 'nama_lengkap', 'angkatan', 'no_whatsapp', 'email', 'kota_domisili', 'status_studi', 'status_aktivitas', 'status_verifikasi'];
  const colsToUse = selectedColumns && selectedColumns.length > 0 ? selectedColumns : defaultCols;
  const orientation = colsToUse.length > 5 ? 'landscape' : 'portrait';

  const doc = new jsPDF({ orientation, unit: 'mm', format: 'a4' });
  const pageWidth = orientation === 'landscape' ? 297 : 210;
  const branding = getStoredBranding();
  const logoData = await getTarkiLogoPngDataUrl(120, branding.logoUrl);

  doc.setFillColor(10, 36, 99); // #0A2463
  doc.rect(0, 0, pageWidth, 26, 'F');
  if (logoData) {
    doc.addImage(logoData, 'PNG', 10, 4, 18, 18);
  }
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13);
  doc.text('ALSTAR — Laporan Resmi Pendataan & Tracer Study Alumni (A4)', logoData ? 32 : 14, 11);
  doc.setFontSize(8.5);
  doc.text(
    `Jaringan Sekolah Yayasan Tarakanita  |  Cakupan: ${filterLabel}  |  Total: ${records.length} Alumni Terdata`,
    logoData ? 32 : 14,
    18
  );

  const columnMap: Record<string, { header: string; getValue: (a: AlumniRecord, idx: number) => string | number }> = {
    no: { header: 'No', getValue: (_, idx) => idx + 1 },
    unit_sekolah: { header: 'Unit Sekolah', getValue: (a) => a.unit_sekolah || 'SMA Tarakanita Citra Raya' },
    nama_lengkap: { header: 'Nama Lengkap', getValue: (a) => a.nama_lengkap },
    angkatan: { header: 'Akt / Lulus', getValue: (a) => `Akt ${a.angkatan} (${a.tahun_lulus})` },
    no_whatsapp: { header: 'No. Telp / WA', getValue: (a) => a.no_whatsapp },
    email: { header: 'Email', getValue: (a) => a.email },
    kota_domisili: { header: 'Domisili', getValue: (a) => a.kota_domisili },
    status_studi: { header: 'Studi Lanjut', getValue: (a) => a.status_studi === 'Tidak Kuliah' ? 'Tidak Kuliah' : `${a.status_studi} · ${a.nama_kampus || '-'}` },
    status_aktivitas: { header: 'Karier & Instansi', getValue: (a) => `${a.status_aktivitas}${a.nama_perusahaan ? ` (${a.nama_perusahaan})` : ''}` },
    status_verifikasi: { header: 'Verifikasi', getValue: (a) => a.status_verifikasi },
    jurusan_sma: { header: 'Jurusan SMA', getValue: (a) => a.jurusan_sma },
    jenis_kelamin: { header: 'Gender', getValue: (a) => a.jenis_kelamin },
    tempat_lahir: { header: 'Tempat Lahir', getValue: (a) => a.tempat_lahir || '-' },
    tanggal_lahir: { header: 'Tgl Lahir', getValue: (a) => a.tanggal_lahir || '-' },
    alamat_lengkap: { header: 'Alamat', getValue: (a) => a.alamat_lengkap || '-' },
    kesan_pesan: { header: 'Kesan & Pesan', getValue: (a) => a.kesan_pesan || '-' },
  };

  const headRow = colsToUse.map((id) => columnMap[id]?.header || id);
  const bodyRows = records.map((a, idx) =>
    colsToUse.map((id) => {
      const colDef = columnMap[id];
      return colDef ? colDef.getValue(a, idx) : '';
    })
  );

  autoTable(doc, {
    startY: 32,
    head: [headRow],
    body: bodyRows,
    styles: {
      fontSize: 7,
      cellPadding: 1.8,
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
  doc.save(`laporan-alumni-alstar-a4-${safeName}.pdf`);
}

export async function exportSingleAlumniToPdf(
  alumni: AlumniRecord,
  options: { includePrivate?: boolean } = {}
): Promise<void> {
  const includePrivate = Boolean(options.includePrivate);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const branding = getStoredBranding();
  const logoData = await getTarkiLogoPngDataUrl(150, branding.logoUrl);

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
  doc.text('ALSTAR — ARSIP BIODATA & TRACER STUDY ALUMNI', logoData ? 38 : 14, 13);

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
    `Arsip Resmi ALSTAR (Alumni Sekolah Tarakanita) · Yayasan Tarakanita · Terakhir diperbarui: ${new Date(alumni.updated_at).toLocaleDateString('id-ID')}`,
    14,
    284
  );

  const safeSlug = alumni.nama_lengkap.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  doc.save(`arsip-alumni-${alumni.id_alumni}-${safeSlug}.pdf`);
}

export function exportDatabaseBackupJson(payload: {
  alumni: AlumniRecord[];
  infoReuni: InfoReuni[];
  users?: AdminUser[];
  agendaCategories?: string[];
  agendaCategoryItems?: AgendaCategoryRecord[];
  settings?: {
    email_notif_enabled: boolean;
    auto_sync_10m: boolean;
    theme_mode?: 'light' | 'dark';
    default_direktori_view?: 'grouped' | 'list';
    pdf_export_columns?: string[];
    sheets_blueprint_minimized?: boolean;
    code_gs_minimized?: boolean;
    alumni_tools_minimized?: boolean;
    minimized_sheet_tabs?: string[];
    alumni_view_mode?: 'grouped' | 'table';
    alumni_layout_mode?: 'table' | 'card';
    alumni_sort_key?: string;
    alumni_sort_dir?: 'asc' | 'desc';
    users_sort_key?: string;
    users_sort_dir?: 'asc' | 'desc';
    users_view_mode?: 'grouped' | 'table';
    users_layout_mode?: 'table' | 'card';
    blueprint_layout_mode?: 'table' | 'card';
    custom_school_units?: string[];
    charts_minimized?: Record<string, boolean>;
    app_name?: string;
    app_tagline?: string;
    app_creator?: string;
    logo_url?: string;
    banner_url?: string;
    spreadsheet_url?: string;
    gas_url?: string;
  };
  source: 'google_sheets' | 'local_demo';
  exportedBy: string;
  scopeLabel: string;
}): string {
  const now = new Date();
  const backupPayload = {
    app: 'ALSTAR (Alumni Sekolah Tarakanita) — Jejaring & Tracer Study Alumni Yayasan Tarakanita',
    backup_version: '1.5',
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
      ...(payload.users ? { total_pengguna_admin: payload.users.length } : {}),
      ...(payload.agendaCategories ? { total_kategori_agenda: payload.agendaCategories.length } : {}),
      ...(payload.agendaCategoryItems
        ? { total_detail_kategori: payload.agendaCategoryItems.length }
        : {}),
    },
    data: {
      alumni: payload.alumni,
      info_reuni: payload.infoReuni,
      ...(payload.users ? { users: payload.users } : {}),
      ...(payload.agendaCategories ? { agenda_categories: payload.agendaCategories } : {}),
      ...(payload.agendaCategoryItems
        ? { agenda_category_items: payload.agendaCategoryItems }
        : {}),
      ...(payload.settings ? { settings: payload.settings } : {}),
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
  const filename = `backup-database-alstar-${stamp}.json`;
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  return filename;
}

