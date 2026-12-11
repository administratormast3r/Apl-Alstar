/**
 * Utilitas penyesuaian dimensi otomatis (auto-fit) & kompresi gambar client-side
 * agar gambar yang diunggah (Logo, Banner Dashboard/Beranda, Foto Profil, Poster Agenda)
 * otomatis menyesuaikan ukuran dan rasio target bila tidak sesuai, sekaligus terkompresi
 * menjadi Data URL <= 42.000 karakter sehingga aman disimpan langsung ke satu sel Google Sheets
 * (batas maksimal Google Sheets: 50.000 karakter per sel).
 */

export type ImageFitMode = 'contain' | 'cover';

export interface ImageCompressOptions {
  maxWidth?: number;
  maxHeight?: number;
  targetWidth?: number;
  targetHeight?: number;
  fitMode?: ImageFitMode;
  maxChars?: number;
  preferPng?: boolean;
  label?: string;
}

export interface FittedImageResult {
  dataUrl: string;
  originalWidth: number;
  originalHeight: number;
  finalWidth: number;
  finalHeight: number;
  wasAdjusted: boolean;
  adjustmentNote: string;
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

function drawFittedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  srcWidth: number,
  srcHeight: number,
  dstWidth: number,
  dstHeight: number,
  fitMode: ImageFitMode,
  fillBackground?: string
): void {
  ctx.clearRect(0, 0, dstWidth, dstHeight);
  if (fillBackground) {
    ctx.fillStyle = fillBackground;
    ctx.fillRect(0, 0, dstWidth, dstHeight);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (fitMode === 'cover') {
    const srcRatio = srcWidth / srcHeight;
    const dstRatio = dstWidth / dstHeight;
    let sx = 0;
    let sy = 0;
    let sw = srcWidth;
    let sh = srcHeight;

    if (Math.abs(srcRatio - dstRatio) > 0.015) {
      if (srcRatio > dstRatio) {
        sw = srcHeight * dstRatio;
        sx = (srcWidth - sw) / 2;
      } else {
        sh = srcWidth / dstRatio;
        sy = (srcHeight - sh) / 2;
      }
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dstWidth, dstHeight);
    return;
  }

  // Mode 'contain': pertahankan rasio asli tanpa memotong gambar, dipusatkan di kanvas target
  const scale = Math.min(dstWidth / srcWidth, dstHeight / srcHeight);
  const drawW = Math.max(1, Math.round(srcWidth * scale));
  const drawH = Math.max(1, Math.round(srcHeight * scale));
  const dx = Math.round((dstWidth - drawW) / 2);
  const dy = Math.round((dstHeight - drawH) / 2);
  ctx.drawImage(img, 0, 0, srcWidth, srcHeight, dx, dy, drawW, drawH);
}

export async function fitAndCompressImageFileToDataUrl(
  file: File,
  options: ImageCompressOptions = {}
): Promise<FittedImageResult> {
  const {
    maxWidth = 1200,
    maxHeight = 450,
    targetWidth,
    targetHeight,
    fitMode = 'contain',
    maxChars = DEFAULT_MAX_CHARS,
    preferPng = false,
    label = 'gambar',
  } = options;

  if (!file.type.startsWith('image/')) {
    throw new Error(`File ${label} harus berupa gambar (JPG, PNG, SVG, atau WebP).`);
  }

  const rawDataUrl = await readFileAsDataUrl(file);

  // SVG pada mode contain bisa dipertahankan apa adanya bila ukuran sudah ringkas
  if (file.type === 'image/svg+xml' && fitMode === 'contain' && rawDataUrl.length <= maxChars) {
    return {
      dataUrl: rawDataUrl,
      originalWidth: maxWidth,
      originalHeight: maxHeight,
      finalWidth: maxWidth,
      finalHeight: maxHeight,
      wasAdjusted: false,
      adjustmentNote: `Format vektor SVG (${label}) siap digunakan.`,
    };
  }

  const img = await loadImageElement(rawDataUrl);
  const srcWidth = Math.max(1, img.naturalWidth || img.width || maxWidth);
  const srcHeight = Math.max(1, img.naturalHeight || img.height || maxHeight);

  let initialW: number;
  let initialH: number;

  if (fitMode === 'cover' || (targetWidth && targetHeight)) {
    initialW = Math.max(1, targetWidth || maxWidth);
    initialH = Math.max(1, targetHeight || maxHeight);
  } else {
    const ratio = Math.min(1, maxWidth / srcWidth, maxHeight / srcHeight);
    initialW = Math.max(1, Math.round(srcWidth * ratio));
    initialH = Math.max(1, Math.round(srcHeight * ratio));
  }

  const srcRatio = srcWidth / srcHeight;
  const dstRatio = initialW / initialH;
  const ratioChanged = Math.abs(srcRatio - dstRatio) > 0.02;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    if (rawDataUrl.length <= maxChars) {
      return {
        dataUrl: rawDataUrl,
        originalWidth: srcWidth,
        originalHeight: srcHeight,
        finalWidth: srcWidth,
        finalHeight: srcHeight,
        wasAdjusted: false,
        adjustmentNote: `Ukuran asli ${srcWidth}×${srcHeight} px dipertahankan.`,
      };
    }
    throw new Error(`Browser tidak mendukung pemrosesan ${label}.`);
  }

  const buildNote = (finalW: number, finalH: number): { wasAdjusted: boolean; adjustmentNote: string } => {
    const sizeChanged = srcWidth !== finalW || srcHeight !== finalH || (fitMode === 'cover' && ratioChanged);
    if (!sizeChanged) {
      return {
        wasAdjusted: false,
        adjustmentNote: `Ukuran ${label} sudah sesuai (${finalW}×${finalH} px).`,
      };
    }
    if (fitMode === 'cover' && ratioChanged) {
      return {
        wasAdjusted: true,
        adjustmentNote: `Ukuran & rasio ${label} disesuaikan otomatis dari ${srcWidth}×${srcHeight} px menjadi ${finalW}×${finalH} px.`,
      };
    }
    return {
      wasAdjusted: true,
      adjustmentNote: `Dimensi ${label} disesuaikan otomatis dari ${srcWidth}×${srcHeight} px menjadi ${finalW}×${finalH} px.`,
    };
  };

  // Coba PNG terlebih dahulu jika preferPng (mis. logo transparan)
  if (preferPng) {
    canvas.width = initialW;
    canvas.height = initialH;
    drawFittedImage(ctx, img, srcWidth, srcHeight, initialW, initialH, fitMode);
    const pngUrl = canvas.toDataURL('image/png');
    if (pngUrl.length <= maxChars) {
      const info = buildNote(initialW, initialH);
      return {
        dataUrl: pngUrl,
        originalWidth: srcWidth,
        originalHeight: srcHeight,
        finalWidth: initialW,
        finalHeight: initialH,
        ...info,
      };
    }
  }

  // Coba WebP/JPEG dengan menjaga rasio target agar ukuran Data URL <= maxChars
  const mimeCandidates = preferPng ? ['image/webp', 'image/jpeg'] : ['image/jpeg', 'image/webp'];
  const qualities = [0.84, 0.72, 0.58, 0.45, 0.34];

  let curW = initialW;
  let curH = initialH;

  for (let scaleAttempt = 0; scaleAttempt < 5; scaleAttempt++) {
    canvas.width = curW;
    canvas.height = curH;

    for (const mime of mimeCandidates) {
      for (const quality of qualities) {
        drawFittedImage(
          ctx,
          img,
          srcWidth,
          srcHeight,
          curW,
          curH,
          fitMode,
          mime === 'image/jpeg' ? '#FFFFFF' : undefined
        );
        const candidate = canvas.toDataURL(mime, quality);
        if (candidate.startsWith(`data:${mime}`) && candidate.length <= maxChars) {
          const info = buildNote(curW, curH);
          return {
            dataUrl: candidate,
            originalWidth: srcWidth,
            originalHeight: srcHeight,
            finalWidth: curW,
            finalHeight: curH,
            ...info,
          };
        }
      }
    }

    const nextScale = 0.75;
    curW = Math.max(64, Math.round(curW * nextScale));
    curH = Math.max(48, Math.round(curH * nextScale));
  }

  // Fallback terakhir ukuran ringkas dengan rasio terjaga
  const fallbackScale = Math.min(1, 320 / Math.max(initialW, initialH));
  const fbW = Math.max(64, Math.round(initialW * fallbackScale));
  const fbH = Math.max(48, Math.round(initialH * fallbackScale));
  canvas.width = fbW;
  canvas.height = fbH;
  drawFittedImage(ctx, img, srcWidth, srcHeight, fbW, fbH, fitMode, '#FFFFFF');
  const finalCandidate = canvas.toDataURL('image/jpeg', 0.3);
  if (finalCandidate.length <= maxChars) {
    const info = buildNote(fbW, fbH);
    return {
      dataUrl: finalCandidate,
      originalWidth: srcWidth,
      originalHeight: srcHeight,
      finalWidth: fbW,
      finalHeight: fbH,
      ...info,
    };
  }

  throw new Error(
    `Ukuran file ${label} terlalu besar untuk disimpan ke sel Google Sheets. Gunakan gambar dengan resolusi lebih kecil atau tempel tautan URL gambar.`
  );
}

export async function compressImageFileToDataUrl(
  file: File,
  options: ImageCompressOptions = {}
): Promise<string> {
  const result = await fitAndCompressImageFileToDataUrl(file, options);
  return result.dataUrl;
}
