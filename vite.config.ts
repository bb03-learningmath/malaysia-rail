import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { testTimeout: 120000 }, worker: { format: 'es' }, base: './', build: { chunkSizeWarningLimit: 3000 }, server: { port: 5173 }, preview: { port: 4173 } });
