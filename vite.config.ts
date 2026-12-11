import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { execFile } from 'child_process';
import fs from 'fs';
import path from 'path';
import { defineConfig, Plugin } from 'vite';

const DJANGO_DIR = process.env.WATCH_BACKEND_DIR || 'C:\\Users\\Narcisse HOUNKPE\\Desktop\\WATCH';
const DB_PATH = path.join(DJANGO_DIR, 'db.sqlite3');
const MEDIA_DIR = path.join(DJANGO_DIR, 'media');

const MIME_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
};

function watchDbBridgePlugin(): Plugin {
  const attachMiddleware = (middlewares: {
    use: (
      handler: (
        req: { url?: string; method?: string },
        res: {
          statusCode: number;
          setHeader: (k: string, v: string) => void;
          end: (body?: Buffer | string) => void;
        },
        next: () => void
      ) => void
    ) => void;
  }) => {
    middlewares.use((req, res, next) => {
      const reqUrl = (req.url || '').split('?')[0];

      // 1. Serve /media/* from Django media folder
      if (reqUrl.startsWith('/media/')) {
        const relPath = decodeURIComponent(reqUrl.slice('/media/'.length)).replace(/\.\./g, '');
        const filePath = path.join(MEDIA_DIR, relPath);
        if (filePath.startsWith(MEDIA_DIR) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
          const ext = path.extname(filePath).toLowerCase();
          res.statusCode = 200;
          res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
          res.setHeader('Cache-Control', 'public, max-age=3600');
          res.end(fs.readFileSync(filePath));
          return;
        }
        res.statusCode = 404;
        res.end('Not found');
        return;
      }

      // 2. Serve /api/catalog from db.sqlite3
      if (reqUrl === '/api/catalog' && req.method === 'GET') {
        if (!fs.existsSync(DB_PATH)) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: 'Database not found', watches: [] }));
          return;
        }

        const pyScript = `
import sqlite3, json, sys
conn = sqlite3.connect(sys.argv[1])
conn.row_factory = sqlite3.Row
watches = [dict(r) for r in conn.execute(
    "SELECT id, name, slug, price, gender, is_available, is_new, image, description, position FROM shop_watch ORDER BY position, name"
)]
colors = [dict(r) for r in conn.execute(
    "SELECT id, watch_id, name, hex_color, image, position FROM shop_watchcolor ORDER BY position, id"
)]
by_watch = {}
for c in colors:
    by_watch.setdefault(c["watch_id"], []).append(c)
for w in watches:
    w["colors"] = by_watch.get(w["id"], [])
print(json.dumps({"watches": watches}, ensure_ascii=False))
`;

        execFile('python', ['-c', pyScript, DB_PATH], { maxBuffer: 10 * 1024 * 1024 }, (err, stdout) => {
          if (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: err.message, watches: [] }));
            return;
          }
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(stdout);
        });
        return;
      }

      next();
    });
  };

  return {
    name: 'watch-db-bridge',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      watchDbBridgePlugin(),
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
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
