import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { readdirSync, readFileSync } from 'node:fs';
import { parseLevel } from './src/levels/schema';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };
const levelsDir = new URL('./src/levels/', import.meta.url);

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'validate-levels',
      buildStart() {
        for (const file of readdirSync(levelsDir).filter(f => f.endsWith('.json'))) {
          parseLevel(JSON.parse(readFileSync(new URL(file, levelsDir), 'utf8')));
        }
      },
    },
  ],
  define: { __APP_VERSION__: JSON.stringify(version) },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react')) return 'react';
        },
      },
    },
  },
  test: { include: ['src/**/*.test.ts'], isolate: false },
});
