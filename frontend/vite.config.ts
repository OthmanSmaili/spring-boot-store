import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/auth': 'http://localhost:8080',
      '/products': 'http://localhost:8080',
      '/carts': 'http://localhost:8080',
      '/orders': 'http://localhost:8080',
      '/checkout': 'http://localhost:8080',
      '/users': 'http://localhost:8080',
      '/admin': 'http://localhost:8080',
      '/settings': 'http://localhost:8080',
    },
  },
  build: {
    outDir: '../src/main/resources/static',
    emptyOutDir: true,
  },
})
