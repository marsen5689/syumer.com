import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Multi-page site: the portfolio plus a standalone page per project.
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        lalala: resolve(import.meta.dirname, 'lalala/index.html'),
        stickerOwnerBot: resolve(import.meta.dirname, 'sticker-owner-bot/index.html'),
      },
    },
  },
})
