import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';

const MIME_BY_EXT: Record<string, string> = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.avif': 'image/avif',
};

/**
 * Serves static `/images/*` assets in dev directly from disk with long-lived
 * browser caching so navigation and scrolling never wait 2–15s on Vite's
 * `no-cache` middleware or re-request product cutouts on every route change.
 */
function fastDevImagesPlugin(): Plugin {
  const publicImagesDir = path.resolve(__dirname, './public/images');
  return {
    name: 'fast-dev-images',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url;
        if (!rawUrl || !rawUrl.startsWith('/images/')) {
          next();
          return;
        }
        const cleanPath = decodeURIComponent(rawUrl.split('?')[0]);
        const relPath = cleanPath.replace(/^\/images\//, '');
        const fullPath = path.resolve(publicImagesDir, relPath);
        if (!fullPath.startsWith(publicImagesDir)) {
          next();
          return;
        }
        fs.stat(fullPath, (err, stat) => {
          if (err || !stat.isFile()) {
            next();
            return;
          }
          const ext = path.extname(fullPath).toLowerCase();
          const contentType = MIME_BY_EXT[ext] || 'application/octet-stream';
          const etag = `W/"${stat.size}-${Math.trunc(stat.mtimeMs)}"`;
          res.setHeader('Content-Type', contentType);
          res.setHeader('Cache-Control', 'public, max-age=86400');
          res.setHeader('ETag', etag);
          if (req.headers['if-none-match'] === etag) {
            res.statusCode = 304;
            res.end();
            return;
          }
          res.setHeader('Content-Length', String(stat.size));
          fs.createReadStream(fullPath).pipe(res);
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [fastDevImagesPlugin(), react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5172,
    strictPort: false,
    watch: {
      ignored: ['**/public/images/**', '**/dist/**'],
    },
    proxy: {
      '/api': {
        target: process.env.VITE_API_URL || 'http://127.0.0.1:4000',
        changeOrigin: true,
      },
      '/sitemap.xml': {
        target: process.env.VITE_API_URL || 'http://127.0.0.1:4000',
        changeOrigin: true,
      },
      '/llms.txt': {
        target: process.env.VITE_API_URL || 'http://127.0.0.1:4000',
        changeOrigin: true,
      },
      '/llms-full.txt': {
        target: process.env.VITE_API_URL || 'http://127.0.0.1:4000',
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 5172,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (
              id.includes('/react/') ||
              id.includes('/react-dom/') ||
              id.includes('/react-router') ||
              id.includes('/scheduler/')
            ) {
              return 'vendor-react';
            }
            if (id.includes('/lucide-react/')) {
              return 'vendor-icons';
            }
          }
          return undefined;
        },
      },
    },
  },
});
