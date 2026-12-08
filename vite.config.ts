import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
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
        name: 'resolve-shortlink-dev-middleware',
        configureServer(server) {
          server.middlewares.use('/api/resolve-url', async (req, res) => {
            try {
              const reqUrl = new URL(req.url || '/', 'http://localhost');
              let current = String(reqUrl.searchParams.get('url') || '').trim();
              if (!current) {
                res.statusCode = 400;
                res.end(JSON.stringify({ok: false, error: 'URL kosong'}));
                return;
              }
              if (!/^https?:\/\//i.test(current)) {
                current = `https://${current}`;
              }
              for (let hop = 0; hop < 6; hop++) {
                const parsed = new URL(current);
                const host = parsed.hostname.toLowerCase();
                if (
                  !['http:', 'https:'].includes(parsed.protocol) ||
                  host === 'localhost' ||
                  host === '127.0.0.1' ||
                  host.startsWith('10.') ||
                  host.startsWith('192.168.') ||
                  host.startsWith('169.254.')
                ) {
                  throw new Error('URL tidak diizinkan.');
                }
                if (host === 'script.google.com' || host === 'docs.google.com') break;
                const resp = await fetch(current, {method: 'GET', redirect: 'manual'});
                const loc = resp.headers.get('location');
                if (loc) {
                  current = new URL(loc, current).toString();
                  continue;
                }
                break;
              }
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ok: true, resolvedUrl: current}));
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
