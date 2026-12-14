import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve, join } from 'path';
import { readdirSync } from 'fs';

// Descobre dinamicamente todos os .html dentro de resources/
function getHtmlEntries(resourcesDir: string): Record<string, string> {
  const entries: Record<string, string> = {};

  const scan = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        scan(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.html')) {
        // Chave: caminho relativo sem extensão (ex: "login", "app/index")
        const relative = fullPath
          .replace(resourcesDir + '\\', '')
          .replace(resourcesDir + '/', '')
          .replace(/\.html$/, '')
          .replace(/\\/g, '/');
        entries[relative] = fullPath;
      }
    }
  };

  scan(resourcesDir);
  return entries;
}

const resourcesDir = resolve(__dirname, 'resources');
const htmlEntries = getHtmlEntries(resourcesDir);

export default defineConfig({
  root: 'resources',
  base: '/',
  plugins: [react()],
  build: {
    outDir: '../public',
    emptyOutDir: true,
    rollupOptions: {
      input: htmlEntries,
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'resources/js'),
      '@app': resolve(__dirname, 'app'),
      '@utils': resolve(__dirname, 'utils'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/ws': {
        target: 'ws://localhost:3000',
        ws: true,
      },
    },
  },
});
