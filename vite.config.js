import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { createHmac, timingSafeEqual } from 'crypto'
import { fileURLToPath } from 'url'
import path from 'path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const b64url = (buf) =>
  buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')

const signJWT = (payload, secret) => {
  const header = b64url(Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })))
  const body   = b64url(Buffer.from(JSON.stringify(payload)))
  const sig    = b64url(createHmac('sha256', secret).update(`${header}.${body}`).digest())
  return `${header}.${body}.${sig}`
}

const safeEqual = (a, b) => {
  const len = Math.max(a.length, b.length)
  const aBuf = Buffer.alloc(len, 0); aBuf.write(a)
  const bBuf = Buffer.alloc(len, 0); bBuf.write(b)
  return timingSafeEqual(aBuf, bBuf) && a.length === b.length
}

// Dev-only: mimics the Vercel /api/login serverless function
const devApiPlugin = (env) => ({
  name: 'dev-api-login',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url !== '/api/login') return next()
      if (req.method !== 'POST') {
        res.statusCode = 405
        res.setHeader('Content-Type', 'application/json')
        return res.end(JSON.stringify({ error: 'Method not allowed' }))
      }

      res.setHeader('Content-Type', 'application/json')
      res.setHeader('Cache-Control', 'no-store')

      let body = ''
      req.on('data', (d) => { body += d })
      req.on('end', () => {
        try {
          const { username = '', password = '' } = JSON.parse(body || '{}')

          const validUser = env.ADMIN_USERNAME || 'admin'
          const validPass = env.ADMIN_PASSWORD || 'changeme'
          const secret    = env.JWT_SECRET    || 'dev-only-secret-change-in-production'

          if (!username || !password) {
            res.statusCode = 400
            return res.end(JSON.stringify({ error: 'Credenziali mancanti' }))
          }

          if (!safeEqual(username, validUser) || !safeEqual(password, validPass)) {
            res.statusCode = 401
            return res.end(JSON.stringify({ error: 'Credenziali non valide' }))
          }

          const token = signJWT(
            { sub: username, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30 },
            secret,
          )
          res.statusCode = 200
          res.end(JSON.stringify({ token }))
        } catch {
          res.statusCode = 500
          res.end(JSON.stringify({ error: 'Server error' }))
        }
      })
    })
  },
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load ALL env vars (no VITE_ prefix filter) for server-side use only
  const env = loadEnv(mode, process.cwd(), '')

  return {
    logLevel: 'error',
    resolve: {
      alias: { '@': path.resolve(__dirname, 'src') },
    },
    plugins: [
      react(),
      devApiPlugin(env),
    ],
  }
})