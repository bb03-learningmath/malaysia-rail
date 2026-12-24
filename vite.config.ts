import { defineConfig } from 'vite';
export default defineConfig({ worker: { format: 'es' }, base: './', build: { chunkSizeWarningLimit: 3000 }, server: { port: 5173 }, preview: { port: 4173 } });
