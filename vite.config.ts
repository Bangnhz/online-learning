import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'

export default defineConfig(({ mode }) => {
  const config = loadEnv(mode, process.cwd(), '')
  const db = 'http://127.0.0.1:' + (config.API_PORT || '4318')
  return {
    root: 'frontend',
    envDir: process.cwd(),
    plugins: [react(), tailwindcss()],
    server: {
      host: '127.0.0.1', port: 5173, strictPort: true,
      proxy: { '/api': { target: db } },
      fs: {
        allow: ['frontend','data','node_modules'].map(dir => resolve(dir)),
        deny: ['**/database/**', '**/.env', '**/.env.*', '**/*.{crt,pem}', '**/.git/**'],
      },
    },
    preview: {host: '127.0.0.1', proxy: { '/api': {target: db} }},
    build: { outDir: 'dist' },
  }
})
