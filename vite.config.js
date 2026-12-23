import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: "/MaxHub/",
  server: {
    hmr: {
      clientPort: 8080,
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        boutique: 'boutique.html',
      },
    },
  },
})