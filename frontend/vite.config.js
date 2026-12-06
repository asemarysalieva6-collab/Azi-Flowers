import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const frontendDirectory = fileURLToPath(new URL('.', import.meta.url))
const projectDirectory = path.resolve(frontendDirectory, '..')

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, projectDirectory, '')
  const apiTarget = env.VITE_API_URL || 'http://127.0.0.1:3000'

  return {
    root: frontendDirectory,
    plugins: [react()],
    // favicon.svg and og-image.jpg are copied to dist as-is.
    publicDir: path.join(frontendDirectory, 'public'),
    build: {
      outDir: path.join(projectDirectory, 'dist'),
      emptyOutDir: true,
    },
    server: {
      // Vite serves the React app (and falls back to index.html for router paths);
      // only API calls and uploaded images go to the configured backend.
      proxy: {
        '/api': apiTarget,
        '/uploads': apiTarget,
      },
    },
  }
})
