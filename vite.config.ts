import http from 'node:http'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

/** Prefer IPv4 loopback for the dev proxy — avoids Windows `localhost` → ::1 vs API on 127.0.0.1 (ECONNRESET). */
function proxyApiTarget(raw: string | undefined): string {
  const base = (raw || 'http://127.0.0.1:4000').trim().replace(/\/$/, '')
  return base.replace(/:\/\/localhost\b/i, '://127.0.0.1')
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const apiProxyTarget = proxyApiTarget(env.VITE_API_URL)

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: apiProxyTarget,
          changeOrigin: true,
          secure: false,
          // Force IPv4 for proxy → API (Windows dual-stack issues).
          agent: new http.Agent({ family: 4 }),
        },
      },
    },
  }
})
