import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // dev only: forward API calls to Django, so the browser sees one origin (no CORS)
    proxy: { '/api': 'http://localhost:8000' },
  },
});
