import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
//
// `base` is read from the BASE_PATH env var so the GitHub Pages workflow can
// inject the repo name (assets need to load from /<repo>/...). For local dev
// and other hosts the default `/` is used.
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH || '/',
})
