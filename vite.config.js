import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // favicon.svg and og-image.jpg are copied to dist as-is.
  publicDir: 'public',
  server: {
    // Vite serves the React app (and falls back to index.html for router paths);
    // only API calls and uploaded images go to the Express server.
    proxy: {
      '/api': 'http://127.0.0.1:3000',
      '/uploads': 'http://127.0.0.1:3000',
    },
  },
})
