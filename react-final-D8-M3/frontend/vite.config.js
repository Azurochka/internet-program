import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// При разработке браузер обращается к одному адресу: Vite пересылает /api и /media в Django.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:8000',
      '/media': 'http://127.0.0.1:8000',
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
  },
})
