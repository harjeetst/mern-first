import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    // Forward /api calls to the Express server (avoids CORS/cookie headaches in dev)
    proxy: { '/api': 'http://localhost:5001' },
  },
})
