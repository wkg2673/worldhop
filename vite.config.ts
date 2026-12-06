import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    // The main bundle includes the bundled Natural Earth boundaries and
    // country metadata that power offline Country Streak lookups.
    chunkSizeWarningLimit: 2200,
  },
});
