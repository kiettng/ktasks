import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
const projectRoot = fileURLToPath(new URL('.', import.meta.url));
export default defineConfig({
  root: projectRoot + 'desktop',
  publicDir: projectRoot + 'public',
  plugins: [react()],
  resolve: { alias: { '@': projectRoot } },
  server: { host: '127.0.0.1', port: 1420, strictPort: true, fs: { allow: [projectRoot] } },
  build: { outDir: projectRoot + 'desktop-dist', emptyOutDir: true, target: 'es2022' },
  clearScreen: false,
});
