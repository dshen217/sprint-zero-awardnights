import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// No dev proxy on purpose: the SPA routes /search and /watchlist share names
// with API paths, so the client calls the backend on its own origin instead.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173, strictPort: true },
});
