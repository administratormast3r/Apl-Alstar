/**
 * Utilitas kompresi gambar client-side agar gambar yang diunggah (Logo, Banner, Foto Profil, Poster Agenda)
 * memiliki ukuran Data URL <= 42.000 karakter sehingga aman disimpan langsung ke satu sel Google Sheets
 * (batas maksimal Google Sheets: 50.000 karakter per sel).
 */

export interface ImageCompressOptions {
  maxWidth?: number;
  maxHeight?: number;
  maxChars?: number;
  preferPng?: boolean;
  label?: string;
}

const DEFAULT_MAX_CHARS = 42000;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('File gambar tidak dapat diproses oleh browser.'));
    img.src = src;
  });
}

export async function compressImageFileToDataUrl(
  file: File,
  options: ImageCompressOptions = {}
): Promise<string> {
  const {
    maxWidth = 1024,
    maxHeight = 512,
    maxChars = DEFAULT_MAX_CHARS,
    preferPng = false,
    label = 'gambar',
  } = options;

  if (!file.type.startsWith('image/')) {
    throw new Error(`File ${label} harus berupa gambar (JPG, PNG, SVG, atau WebP).`);
  }

  const rawDataUrl = await readFileAsDataUrl(file);

  // SVG tidak perlu rasterisasi jika ukurannya sudah aman untuk satu sel Google Sheets
  if (file.type === 'image/svg+xml') {
    if (rawDataUrl.length <= maxChars) {
      return rawDataUrl;
    }
    // Jika SVG terlalu besar, konversi ke raster terkompresi via canvas di bawah
  }

  const img = await loadImageElement(rawDataUrl);
  const srcWidth = Math.max(1, img.naturalWidth || img.width || maxWidth);
  const srcHeight = Math.max(1, img.naturalHeight || img.height || maxHeight);

  let ratio = Math.min(1, maxWidth / srcWidth, maxHeight / srcHeight);
  let targetW = Math.max(1, Math.round(srcWidth * ratio));
  let targetH = Math.max(1, Math.round(srcHeight * ratio));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    if (rawDataUrl.length <= maxChars) return rawDataUrl;
    throw new Error(`Browser tidak mendukung kompresi ${label}.`);
  }

  // Coba PNG terlebih dahulu jika preferPng (mis. logo transparan)
  if (preferPng) {
    canvas.width = targetW;
    canvas.height = targetH;
    ctx.clearRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);
    const pngUrl = canvas.toDataURL('image/png');
    if (pngUrl.length <= maxChars) {
      return pngUrl;
    }
  }

  // Coba WebP (mendukung transparansi & kompresi tinggi) lalu JPEG bertahap hingga <= maxChars
  const mimeCandidates = preferPng ? ['image/webp', 'image/jpeg'] : ['image/jpeg', 'image/webp'];
  const qualities = [0.84, 0.72, 0.58, 0.45, 0.34];

  for (let scaleAttempt = 0; scaleAttempt < 4; scaleAttempt++) {
    canvas.width = targetW;
    canvas.height = targetH;

    for (const mime of mimeCandidates) {
      for (const quality of qualities) {
        ctx.clearRect(0, 0, targetW, targetH);
        if (mime === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetW, targetH);
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const candidate = canvas.toDataURL(mime, quality);
        if (candidate.startsWith(`data:${mime}`) && candidate.length <= maxChars) {
          return candidate;
        }
      }
    }

    targetW = Math.max(48, Math.round(targetW * 0.72));
    targetH = Math.max(48, Math.round(targetH * 0.72));
  }

  // Fallback terakhir ukuran sangat ringkas
  canvas.width = Math.max(48, targetW);
  canvas.height = Math.max(48, targetH);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const finalCandidate = canvas.toDataURL('image/jpeg', 0.3);
  if (finalCandidate.length <= maxChars) {
    return finalCandidate;
  }

  throw new Error(
    `Ukuran file ${label} terlalu besar untuk disimpan ke sel Google Sheets. Gunakan gambar dengan resolusi lebih kecil atau tempel tautan URL gambar.`
  );
}
