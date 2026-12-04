import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import basicSsl from '@vitejs/plugin-basic-ssl'

import packageJson from './package.json'

// https://vite.dev/config/
export default defineConfig({
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(packageJson.version)
  },
  plugins: [react(), tailwindcss(), basicSsl()],
  server: {
    host: true,
    proxy: {
      '/whatt-proxy': {
        target: 'https://whatt.io',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/whatt-proxy/, '')
      },
      '/id-proxy': {
        target: 'https://id.whatt.io',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/id-proxy/, '')
      },
      '/explorer-proxy': {
        target: 'https://explorer.whattio.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/explorer-proxy/, '')
      },
      '/api': {
        target: `http://localhost:${process.env.PORT || 8080}`,
        changeOrigin: true
      }
    }
  }
})
