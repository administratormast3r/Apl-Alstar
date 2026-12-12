import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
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

app.set('trust proxy', true);
app.use(express.json({ limit: '15mb' }));

const appRouter = express.Router();

function mergeSearchParams(target: string, sourceSearchParams: URLSearchParams): string {
  if (!Array.from(sourceSearchParams.keys()).length) return target;
  try {
    const u = new URL(target);
    sourceSearchParams.forEach((value, key) => {
      if (!u.searchParams.has(key)) {
        u.searchParams.set(key, value);
      }
    });
    return u.toString();
  } catch {
    return target;
  }
}

async function resolveShortlinkTarget(rawUrl: string): Promise<string> {
  let current = rawUrl.trim();
  if (!/^https?:\/\//i.test(current)) {
    current = `https://${current}`;
  }
  let originalParams = new URLSearchParams();
  try {
    originalParams = new URL(current).searchParams;
  } catch {
    // ignore
  }

  for (let hop = 0; hop < 6; hop++) {
    const parsed = new URL(current);
    if (!['http:', 'https:'].includes(parsed.protocol) || isPrivateOrLocalHost(parsed.hostname)) {
      throw new Error('URL tidak diizinkan.');
    }
    if (
      parsed.hostname === 'script.google.com' ||
      parsed.hostname === 'script.googleusercontent.com' ||
      parsed.hostname === 'docs.google.com'
    ) {
      return hop > 0 ? mergeSearchParams(current, originalParams) : current;
    }
    const resp = await fetch(current, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(8000),
    });
    const loc = resp.headers.get('location');
    if (loc) {
      current = new URL(loc, current).toString();
      continue;
    }
    const ct = resp.headers.get('content-type') || '';
    if (ct.includes('text/html')) {
      const html = await resp.text();
      const metaMatch = html.match(/http-equiv=["']refresh["'][^>]*url=([^"'>\s]+)/i);
      if (metaMatch && metaMatch[1]) {
        current = new URL(metaMatch[1], current).toString();
        continue;
      }
      const scriptMatch = html.match(/https:\/\/script\.google\.com\/macros\/s\/[^\s"'<>]+/i);
      if (scriptMatch && scriptMatch[0]) {
        return mergeSearchParams(scriptMatch[0], originalParams);
      }
    }
    return hop > 0 ? mergeSearchParams(current, originalParams) : current;
  }
  return mergeSearchParams(current, originalParams);
}

appRouter.get('/api/resolve-url', async (req, res) => {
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

const serverConfigPath = path.resolve(__dirname, 'server-db-config.json');

appRouter.get('/api/server-config', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  try {
    if (fs.existsSync(serverConfigPath)) {
      const data = fs.readFileSync(serverConfigPath, 'utf8').trim();
      if (data) {
        res.json(JSON.parse(data));
        return;
      }
    }
    res.json({ spreadsheetUrl: 'https://s.id/db-alstar', gasUrl: 'https://s.id/gs-alstar' });
  } catch {
    res.json({ spreadsheetUrl: 'https://s.id/db-alstar', gasUrl: 'https://s.id/gs-alstar' });
  }
});

appRouter.post('/api/server-config', (req, res) => {
  try {
    const { spreadsheetUrl, gasUrl } = req.body || {};
    const config = {
      spreadsheetUrl: String(spreadsheetUrl || '').trim(),
      gasUrl: String(gasUrl || '').trim(),
      updatedAt: new Date().toISOString(),
    };
    fs.writeFileSync(serverConfigPath, JSON.stringify(config, null, 2), 'utf8');
    res.json({ ok: true, ...config });
  } catch (err) {
    res.status(500).json({ ok: false, error: err instanceof Error ? err.message : 'Gagal menyimpan konfigurasi server.' });
  }
});

appRouter.post('/api/gas-proxy', async (req, res) => {
  const { url, method, body } = (req.body || {}) as {
    url?: string;
    method?: 'GET' | 'POST';
    body?: Record<string, unknown>;
  };
  const targetUrl = String(url || '').trim();
  if (!targetUrl) {
    res.status(400).json({ ok: false, error: 'URL Google Apps Script wajib diisi.' });
    return;
  }

  try {
    const resolved = await resolveShortlinkTarget(targetUrl);
    const parsed = new URL(resolved);

    if (parsed.hostname === 'docs.google.com') {
      res.json({
        ok: false,
        error:
          'Link tersebut adalah Google Spreadsheet, bukan URL Web App Google Apps Script (/exec). Buka Extensions > Apps Script di Spreadsheet Anda, lalu Deploy > Web App dan salin URL /exec.',
      });
      return;
    }
    if (parsed.hostname === 'script.google.com' && !parsed.pathname.includes('/macros/')) {
      res.json({
        ok: false,
        error:
          'Link tersebut adalah halaman editor Apps Script, bukan URL Web App (/exec). Klik Deploy > New deployment > Web App lalu salin URL berakhiran /exec.',
      });
      return;
    }
    if (parsed.hostname === 'script.google.com' && parsed.pathname.replace(/\/+$/, '').endsWith('/dev')) {
      res.json({
        ok: false,
        error:
          'URL berakhiran /dev adalah tautan Test Deployment khusus pemilik script. Silakan klik Deploy > New deployment > Web App dan gunakan URL produksi berakhiran /exec.',
      });
      return;
    }

    const reqMethod = method === 'POST' ? 'POST' : 'GET';
    const bodyStr = reqMethod === 'POST' ? JSON.stringify(body || {}) : undefined;

    let currentUrl = resolved;
    let currentMethod: 'GET' | 'POST' = reqMethod;
    let currentBody = bodyStr;
    let upstreamStatus = 200;
    let finalUrl = resolved;
    let text = '';
    let completed = false;

    for (let hop = 0; hop < 8; hop++) {
      const hopParsed = new URL(currentUrl);
      if (
        !['http:', 'https:'].includes(hopParsed.protocol) ||
        isPrivateOrLocalHost(hopParsed.hostname)
      ) {
        throw new Error('URL redirect tidak diizinkan.');
      }

      const resp = await fetch(currentUrl, {
        method: currentMethod,
        redirect: 'manual',
        signal: AbortSignal.timeout(25000),
        headers:
          currentMethod === 'POST'
            ? { 'Content-Type': 'text/plain;charset=utf-8', Accept: 'application/json' }
            : { Accept: 'application/json' },
        body: currentMethod === 'POST' ? currentBody : undefined,
      });

      const loc = resp.headers.get('location');
      if (loc && [301, 302, 303, 307, 308].includes(resp.status)) {
        currentUrl = new URL(loc, currentUrl).toString();
        if ([301, 302, 303].includes(resp.status)) {
          currentMethod = 'GET';
          currentBody = undefined;
        }
        continue;
      }

      upstreamStatus = resp.status;
      finalUrl = currentUrl;
      text = await resp.text();
      completed = true;
      break;
    }

    if (!completed) {
      throw new Error('Terlalu banyak pengalihan (redirect) dari Google Apps Script.');
    }

    if (
      upstreamStatus === 401 ||
      upstreamStatus === 403 ||
      finalUrl.includes('accounts.google.com') ||
      text.includes('accounts.google.com/ServiceLogin') ||
      text.includes("window['ppConfig']") ||
      text.includes('ppConfig')
    ) {
      const isWorkspaceDomainUrl = resolved.includes('/a/macros/');
      res.json({
        ok: false,
        error: isWorkspaceDomainUrl
          ? 'Akses Web App Google Apps Script ditolak (HTTP 401 — domain Workspace membatasi akses publik). Solusi: buka Google Sheets & Apps Script menggunakan akun @gmail.com biasa, jalankan setupInitialDatabase(), lalu Deploy > New deployment > Web App dengan Execute as: Me dan Who has access: Anyone.'
          : 'Akses Web App Google Apps Script ditolak (HTTP 401). Pastikan: (1) Klik Deploy > Manage deployments > Execute as: Me dan Who has access: Anyone (Siapa saja), (2) Gunakan URL berakhiran /exec (bukan /dev), dan (3) Jika Anda memakai akun Google Workspace sekolah/kantor yang memblokir akses publik, deploy Web App menggunakan akun @gmail.com pribadi.',
      });
      return;
    }

    try {
      const json = JSON.parse(text);
      res.json(json);
    } catch {
      const snippet = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
      let friendlyError =
        upstreamStatus === 404
          ? 'URL Web App Google Apps Script tidak ditemukan (404). Periksa kembali URL /exec Anda.'
          : `Respon Apps Script bukan JSON (HTTP ${upstreamStatus}). Pastikan Code.gs sudah ditempel dan di-deploy sebagai Web App.${snippet ? ` (${snippet})` : ''}`;
      if (/Script function not found:\s*(doGet|doPost)/i.test(snippet)) {
        friendlyError =
          'Fungsi doGet/doPost belum ditemukan di Google Apps Script Anda. Tempel seluruh Code.gs terbaru lalu klik Deploy > Manage deployments > Edit > New version.';
      } else if (/Authorization is required|You do not have permission|You need permission/i.test(snippet)) {
        friendlyError =
          'Web App Apps Script memerlukan otorisasi atau akses belum publik. Jalankan setupInitialDatabase() sekali di editor Apps Script, lalu atur Deploy Web App dengan Execute as: Me dan Who has access: Anyone.';
      } else if (/Sorry, unable to open the file at this time/i.test(snippet)) {
        friendlyError =
          'Google Apps Script sementara gagal diakses atau URL deployment tidak aktif. Periksa kembali URL /exec dan pastikan deployment aktif.';
      } else if (/Service invoked too many times/i.test(snippet)) {
        friendlyError =
          'Kuota panggilan Google Apps Script sementara penuh. Tunggu beberapa saat lalu coba kembali.';
      }
      res.json({
        ok: false,
        error: friendlyError,
      });
    }
  } catch (err) {
    res.json({
      ok: false,
      error:
        err instanceof Error
          ? `Gagal menghubungi Google Apps Script: ${err.message}`
          : 'Gagal menghubungi Google Apps Script.',
    });
  }
});

app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (!req.path.includes('/api/')) {
    next(err);
    return;
  }
  const msg = err instanceof Error ? err.message : 'Terjadi kesalahan pada permintaan API server.';
  res.status(400).json({ ok: false, error: msg });
});

if (!fs.existsSync(distDir)) {
  console.warn(
    '[ALSTAR] Folder dist/ belum ditemukan. Jalankan "npm run build" terlebih dahulu sebelum menjalankan server produksi lokal.'
  );
}

appRouter.use(express.static(distDir));

appRouter.get('*', (_req, res) => {
  const indexHtml = path.join(distDir, 'index.html');
  if (fs.existsSync(indexHtml)) {
    res.sendFile(indexHtml);
  } else {
    res
      .status(503)
      .send('Build belum tersedia. Jalankan "npm run build" lalu mulai ulang "npm start".');
  }
});

// Redirect /alstar (tanpa trailing slash) ke /alstar/ agar aset relatif & subpath selalu akurat
app.use((req, res, next) => {
  if (req.method === 'GET' && req.path === '/alstar' && !req.originalUrl.startsWith('/alstar/')) {
    const qIdx = req.originalUrl.indexOf('?');
    const query = qIdx >= 0 ? req.originalUrl.slice(qIdx) : '';
    res.redirect(301, `/alstar/${query}`);
    return;
  }
  next();
});

// Layani aplikasi di subpath /alstar/ (http://tarakanita.ddns.net/alstar/) sekaligus root /
app.use('/alstar', appRouter);
app.use('/', appRouter);

app.listen(PORT, HOST, () => {
  console.log(
    `ALSTAR (Alumni Sekolah Tarakanita) Server berjalan di http://localhost:${PORT} dan http://localhost:${PORT}/alstar/ (bind ${HOST}:${PORT})`
  );
});
