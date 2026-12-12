import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Connect} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so relative URLs like
      // "src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds (at both / and /alstar/). Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'gas-proxy-and-shortlink-dev-middleware',
        configureServer(server) {
          attachAlstarMiddleware(server.middlewares);
        },
        configurePreviewServer(server) {
          attachAlstarMiddleware(server.middlewares);
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      port: Number(process.env.PORT) || 3000,
      host: '0.0.0.0',
      allowedHosts: true,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    preview: {
      port: 9630,
      host: '0.0.0.0',
    },
  };
});

function attachAlstarMiddleware(middlewares: Connect.Server) {
  // Support serving under http://tarakanita.ddns.net/alstar/ and http://localhost:9630/alstar/
  middlewares.use((req, res, next) => {
    const rawUrl = req.url || '/';
    const qIndex = rawUrl.indexOf('?');
    const pathname = qIndex >= 0 ? rawUrl.slice(0, qIndex) : rawUrl;
    const query = qIndex >= 0 ? rawUrl.slice(qIndex) : '';
    if (pathname === '/alstar') {
      res.statusCode = 301;
      res.setHeader('Location', `/alstar/${query}`);
      res.end();
      return;
    }
    if (pathname.startsWith('/alstar/')) {
      const stripped = pathname.slice('/alstar'.length) || '/';
      req.url = `${stripped}${query}`;
    }
    next();
  });

  const isDisallowedHost = (host: string) => {
    const lower = host.toLowerCase();
    return (
      lower === 'localhost' ||
      lower === '127.0.0.1' ||
      lower === '0.0.0.0' ||
      lower === '::1' ||
      lower.endsWith('.local') ||
      lower.endsWith('.internal') ||
      lower.startsWith('10.') ||
      lower.startsWith('192.168.') ||
      lower.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(lower)
    );
  };

  const mergeSearchParams = (target: string, sourceSearchParams: URLSearchParams): string => {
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
  };

  const resolveTargetUrl = async (rawUrl: string): Promise<string> => {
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
      if (!['http:', 'https:'].includes(parsed.protocol) || isDisallowedHost(parsed.hostname)) {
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
  };

  middlewares.use('/api/resolve-url', async (req, res) => {
    try {
      const reqUrl = new URL(req.url || '/', 'http://localhost');
      const raw = String(reqUrl.searchParams.get('url') || '').trim();
      if (!raw) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ok: false, error: 'URL kosong'}));
        return;
      }
      const resolvedUrl = await resolveTargetUrl(raw);
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ok: true, resolvedUrl}));
    } catch (err) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          ok: false,
          error: err instanceof Error ? err.message : 'Gagal resolve URL',
        })
      );
    }
  });

  middlewares.use('/api/server-config', async (req, res) => {
    const serverConfigPath = path.resolve(__dirname, 'server-db-config.json');
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    if (req.method === 'POST') {
      try {
        const chunks: Buffer[] = [];
        for await (const chunk of req) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        }
        const rawBody = Buffer.concat(chunks).toString('utf8').trim();
        const body = (rawBody ? JSON.parse(rawBody) : {}) as {
          spreadsheetUrl?: string;
          gasUrl?: string;
        };
        const config = {
          spreadsheetUrl: String(body.spreadsheetUrl || '').trim(),
          gasUrl: String(body.gasUrl || '').trim(),
          updatedAt: new Date().toISOString(),
        };
        fs.writeFileSync(serverConfigPath, JSON.stringify(config, null, 2), 'utf8');
        res.end(JSON.stringify({ok: true, ...config}));
      } catch (err) {
        res.statusCode = 400;
        res.end(
          JSON.stringify({
            ok: false,
            error: err instanceof Error ? err.message : 'Gagal simpan konfigurasi server',
          })
        );
      }
      return;
    }

    try {
      if (fs.existsSync(serverConfigPath)) {
        const raw = fs.readFileSync(serverConfigPath, 'utf8').trim();
        if (raw) {
          const parsed = JSON.parse(raw);
          res.end(JSON.stringify(parsed));
          return;
        }
      }
      res.end(JSON.stringify({spreadsheetUrl: 'https://s.id/db-alstar', gasUrl: 'https://s.id/gs-alstar'}));
    } catch {
      res.end(JSON.stringify({spreadsheetUrl: 'https://s.id/db-alstar', gasUrl: 'https://s.id/gs-alstar'}));
    }
  });

  middlewares.use('/api/gas-proxy', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.end(JSON.stringify({ok: false, error: 'Method tidak diizinkan.'}));
      return;
    }
    try {
      const chunks: Buffer[] = [];
      for await (const chunk of req) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      const rawBody = Buffer.concat(chunks).toString('utf8').trim();
      let payload: {
        url?: string;
        method?: 'GET' | 'POST';
        body?: Record<string, unknown>;
      };
      try {
        payload = (rawBody ? JSON.parse(rawBody) : {}) as typeof payload;
      } catch {
        res.statusCode = 400;
        res.end(JSON.stringify({ok: false, error: 'Format payload JSON tidak valid.'}));
        return;
      }

      const targetUrl = String(payload.url || '').trim();
      if (!targetUrl) {
        res.statusCode = 400;
        res.end(JSON.stringify({ok: false, error: 'URL Google Apps Script wajib diisi.'}));
        return;
      }

      const resolved = await resolveTargetUrl(targetUrl);
      const parsed = new URL(resolved);
      if (parsed.hostname === 'docs.google.com') {
        res.statusCode = 200;
        res.end(
          JSON.stringify({
            ok: false,
            error:
              'Link tersebut adalah Google Spreadsheet, bukan URL Web App Google Apps Script (/exec). Buka Extensions > Apps Script di Spreadsheet Anda, lalu Deploy > Web App dan salin URL /exec.',
          })
        );
        return;
      }
      if (parsed.hostname === 'script.google.com' && !parsed.pathname.includes('/macros/')) {
        res.statusCode = 200;
        res.end(
          JSON.stringify({
            ok: false,
            error:
              'Link tersebut adalah halaman editor Apps Script, bukan URL Web App (/exec). Klik Deploy > New deployment > Web App lalu salin URL berakhiran /exec.',
          })
        );
        return;
      }
      if (parsed.hostname === 'script.google.com' && parsed.pathname.replace(/\/+$/, '').endsWith('/dev')) {
        res.statusCode = 200;
        res.end(
          JSON.stringify({
            ok: false,
            error:
              'URL berakhiran /dev adalah tautan Test Deployment khusus pemilik script. Silakan klik Deploy > New deployment > Web App dan gunakan URL produksi berakhiran /exec.',
          })
        );
        return;
      }

      const reqMethod = payload.method === 'POST' ? 'POST' : 'GET';
      const bodyStr = reqMethod === 'POST' ? JSON.stringify(payload.body || {}) : undefined;

      const fetchWithRedirects = async (initialUrl: string) => {
        let currentUrl = initialUrl;
        let currentMethod: 'GET' | 'POST' = reqMethod;
        let currentBody = bodyStr;

        for (let hop = 0; hop < 8; hop++) {
          const hopParsed = new URL(currentUrl);
          if (
            !['http:', 'https:'].includes(hopParsed.protocol) ||
            isDisallowedHost(hopParsed.hostname)
          ) {
            throw new Error('URL redirect tidak diizinkan.');
          }

          const resp = await fetch(currentUrl, {
            method: currentMethod,
            redirect: 'manual',
            signal: AbortSignal.timeout(25000),
            headers:
              currentMethod === 'POST'
                ? {'Content-Type': 'text/plain;charset=utf-8', Accept: 'application/json'}
                : {Accept: 'application/json'},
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

          const text = await resp.text();
          return {status: resp.status, finalUrl: currentUrl, text};
        }
        throw new Error('Terlalu banyak pengalihan (redirect) dari Google Apps Script.');
      };

      const {status: upstreamStatus, finalUrl, text} = await fetchWithRedirects(resolved);

      if (
        upstreamStatus === 401 ||
        upstreamStatus === 403 ||
        finalUrl.includes('accounts.google.com') ||
        text.includes('accounts.google.com/ServiceLogin') ||
        text.includes("window['ppConfig']") ||
        text.includes('ppConfig')
      ) {
        const isWorkspaceDomainUrl = resolved.includes('/a/macros/');
        res.statusCode = 200;
        res.end(
          JSON.stringify({
            ok: false,
            error: isWorkspaceDomainUrl
              ? 'Akses Web App Google Apps Script ditolak (HTTP 401 — domain Workspace membatasi akses publik). Solusi: buka Google Sheets & Apps Script menggunakan akun @gmail.com biasa, jalankan setupInitialDatabase(), lalu Deploy > New deployment > Web App dengan Execute as: Me dan Who has access: Anyone.'
              : 'Akses Web App Google Apps Script ditolak (HTTP 401). Pastikan: (1) Klik Deploy > Manage deployments > Execute as: Me dan Who has access: Anyone (Siapa saja), (2) Gunakan URL berakhiran /exec (bukan /dev), dan (3) Jika Anda memakai akun Google Workspace sekolah/kantor yang memblokir akses publik, deploy Web App menggunakan akun @gmail.com pribadi.',
          })
        );
        return;
      }

      try {
        const json = JSON.parse(text);
        res.statusCode = 200;
        res.end(JSON.stringify(json));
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
        res.statusCode = 200;
        res.end(
          JSON.stringify({
            ok: false,
            error: friendlyError,
          })
        );
      }
    } catch (err) {
      res.statusCode = 200;
      res.end(
        JSON.stringify({
          ok: false,
          error:
            err instanceof Error
              ? `Gagal menghubungi Google Apps Script: ${err.message}`
              : 'Gagal menghubungi Google Apps Script.',
        })
      );
    }
  });
}
