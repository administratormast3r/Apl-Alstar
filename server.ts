import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 9630;
const HOST = process.env.HOST || '0.0.0.0';
const distDir = path.resolve(__dirname, 'dist');

function isPrivateOrLocalHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '0.0.0.0' ||
    lower === '::1' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  const ipv4Match = lower.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }
  return false;
}

async function resolveShortlinkTarget(rawUrl: string): Promise<string> {
  let current = rawUrl.trim();
  if (!/^https?:\/\//i.test(current)) {
    current = `https://${current}`;
  }
  for (let hop = 0; hop < 6; hop++) {
    const parsed = new URL(current);
    if (!['http:', 'https:'].includes(parsed.protocol) || isPrivateOrLocalHost(parsed.hostname)) {
      throw new Error('URL tidak diizinkan.');
    }
    if (parsed.hostname === 'script.google.com' || parsed.hostname === 'docs.google.com') {
      return current;
    }
    const resp = await fetch(current, {
      method: 'GET',
      redirect: 'manual',
    });
    const loc = resp.headers.get('location');
    if (loc) {
      current = new URL(loc, current).toString();
      continue;
    }
    return current;
  }
  return current;
}

app.get('/api/resolve-url', async (req, res) => {
  const target = String(req.query.url || '').trim();
  if (!target) {
    res.status(400).json({ ok: false, error: 'Parameter url wajib diisi.' });
    return;
  }
  try {
    const resolvedUrl = await resolveShortlinkTarget(target);
    res.json({ ok: true, resolvedUrl });
  } catch (err) {
    res.status(400).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Gagal menyelesaikan shortlink.',
    });
  }
});

if (!fs.existsSync(distDir)) {
  console.warn(
    '[JEJAK TARKI] Folder dist/ belum ditemukan. Jalankan "npm run build" terlebih dahulu sebelum menjalankan server produksi lokal.'
  );
}

app.use(express.static(distDir));

app.get('*', (_req, res) => {
  const indexHtml = path.join(distDir, 'index.html');
  if (fs.existsSync(indexHtml)) {
    res.sendFile(indexHtml);
  } else {
    res
      .status(503)
      .send('Build belum tersedia. Jalankan "npm run build" lalu mulai ulang "npm start".');
  }
});

app.listen(PORT, HOST, () => {
  console.log(`JEJAK TARKI Local Server berjalan di http://localhost:${PORT} (bind ${HOST}:${PORT})`);
});
