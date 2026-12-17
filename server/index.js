import 'dotenv/config'
import { randomBytes } from 'node:crypto'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import bcrypt from 'bcryptjs'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import mongoose from 'mongoose'
import Admin from './models/Admin.js'
import Post from './models/Post.js'
import authRoutes from './routes/auth.js'
import postRoutes from './routes/posts.js'
import uploadRoutes from './routes/uploads.js'
import { rootDirectory, uploadsDirectory } from './config.js'

const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173'
const port = Number(process.env.PORT) || 3001
const app = express()

if (process.env.NODE_ENV === 'production' && !process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI must be configured in production.')
}
if (process.env.NODE_ENV === 'production' && (!process.env.CLIENT_ORIGIN || !process.env.SITE_URL)) {
  throw new Error('CLIENT_ORIGIN and SITE_URL must be configured in production.')
}
if (process.env.NODE_ENV === 'production' && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) {
  throw new Error('JWT_SECRET must be at least 32 characters in production.')
}
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = randomBytes(48).toString('hex')
  console.warn('JWT_SECRET is unset; sessions will reset when the server restarts. Set a stable secret in .env.')
}

app.disable('x-powered-by')
app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : false)
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: { directives: { imgSrc: ["'self'", 'data:', 'https:'] } },
}))
app.use(cors({ origin: clientOrigin, credentials: true, methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type'] }))
app.use(express.json({ limit: '1mb' }))
app.use((request, _response, next) => {
  request.cookies = Object.fromEntries((request.headers.cookie || '').split(';').filter(Boolean).map((cookie) => {
    const separator = cookie.indexOf('=')
    const name = cookie.slice(0, separator).trim()
    const value = cookie.slice(separator + 1).trim()
    try { return [name, decodeURIComponent(value)] } catch { return [name, ''] }
  }))
  next()
})
app.use((request, response, next) => {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method) && request.headers.origin && request.headers.origin !== clientOrigin) {
    return response.status(403).json({ error: 'Request origin is not allowed.' })
  }
  next()
})

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' })
})
app.get('/api/ready', (_request, response) => {
  const connected = mongoose.connection.readyState === 1
  response.status(connected ? 200 : 503).json({ status: connected ? 'ready' : 'not-ready', database: connected ? 'connected' : 'disconnected' })
})
app.post('/api/auth/logout', (_request, response) => {
  response.clearCookie('portfolio_session', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/' })
  response.status(204).end()
})
const requireDatabase = (_request, response, next) => {
  if (mongoose.connection.readyState !== 1) return response.status(503).json({ error: 'The database is not connected. Set MONGODB_URI and restart the API.' })
  next()
}
app.use('/api/auth', requireDatabase, authRoutes)
app.use('/api/posts', requireDatabase, postRoutes)
app.use('/api/uploads', requireDatabase, uploadRoutes)
app.use('/api', (_request, response) => response.status(404).json({ error: 'API endpoint not found.' }))
app.get('/sitemap.xml', async (_request, response, next) => {
  try {
    const siteUrl = (process.env.SITE_URL || clientOrigin).replace(/\/$/, '')
    const posts = mongoose.connection.readyState === 1
      ? await mongoose.model('Post').find({ status: 'published' }).select('slug updatedAt').lean()
      : []
    const fixedPaths = ['/', '/about', '/projects', '/blog', '/contact']
    const entries = [
      ...fixedPaths.map((route) => `<url><loc>${siteUrl}${route}</loc></url>`),
      ...posts.map((post) => `<url><loc>${siteUrl}/blog/${encodeURIComponent(post.slug)}</loc><lastmod>${post.updatedAt.toISOString()}</lastmod></url>`),
    ]
    response.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join('')}</urlset>`)
  } catch (error) { next(error) }
})
app.get('/robots.txt', (_request, response) => {
  const sitemap = process.env.SITE_URL ? `Sitemap: ${process.env.SITE_URL.replace(/\/$/, '')}/sitemap.xml\n` : ''
  response.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\n${sitemap}`)
})
app.use('/uploads', express.static(uploadsDirectory, { dotfiles: 'deny', index: false, maxAge: '7d' }))

const distributionDirectory = path.join(rootDirectory, 'dist')
app.use(express.static(distributionDirectory, { index: false }))
app.get(/^(?!\/api\/|\/uploads\/).*/, (_request, response, next) => {
  response.sendFile(path.join(distributionDirectory, 'index.html'), (error) => {
    if (error) next()
  })
})

app.use((error, _request, response, next) => {
  void next
  if (error.type === 'entity.too.large') return response.status(413).json({ error: 'Request body is too large.' })
  if (error instanceof SyntaxError && 'body' in error) return response.status(400).json({ error: 'Request body must be valid JSON.' })
  if (error.code === 11000) return response.status(409).json({ error: 'That article slug is already in use.' })
  if (error.name === 'ValidationError') return response.status(400).json({ error: error.message })
  if (error.name === 'CastError') return response.status(400).json({ error: 'Invalid record identifier.' })
  if (error.name?.startsWith('Mongo') || error.name === 'MongooseError' || mongoose.connection.readyState !== 1) {
    return response.status(503).json({ error: 'The database is temporarily unavailable.' })
  }
  if (error.name === 'MulterError') return response.status(400).json({ error: error.code === 'LIMIT_FILE_SIZE' ? 'Images must be 5 MB or smaller.' : error.message })
  if (error.message?.startsWith('Use a JPG')) return response.status(400).json({ error: error.message })
  console.error(error)
  response.status(500).json({ error: 'The server could not complete that request.' })
})

async function initializeAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD
  const existingCount = await Admin.countDocuments()
  if (!email || !password) {
    if (process.env.NODE_ENV === 'production' && existingCount === 0) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD once to create the first administrator.')
    console.warn('ADMIN_EMAIL and ADMIN_PASSWORD are unset; no admin account was created.')
    return
  }
  if (password.length < 14) throw new Error('ADMIN_PASSWORD must be at least 14 characters long.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('ADMIN_EMAIL must be a valid email address.')
  const existing = await Admin.findOne({ email })
  if (!existing) await Admin.create({ email, passwordHash: await bcrypt.hash(password, 12) })
}

async function start() {
  await mkdir(uploadsDirectory, { recursive: true })
  if (process.env.MONGODB_URI) {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000, connectTimeoutMS: 10000, maxPoolSize: 10 })
    await Promise.all([Admin.init(), Post.init()])
    await initializeAdmin()
    console.info('Connected to MongoDB.')
  } else {
    console.warn('MONGODB_URI is unset; the API will start in disconnected mode.')
  }
  const server = app.listen(port, () => console.info(`Portfolio server listening on http://localhost:${port}`))
  let shuttingDown = false
  const shutdown = () => {
    if (shuttingDown) return
    shuttingDown = true
    server.close(async () => {
      await mongoose.disconnect()
      process.exit(0)
    })
  }
  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected; API data routes will return 503 until it reconnects.'))
mongoose.connection.on('error', (error) => console.error('MongoDB connection error:', error.message))

start().catch((error) => {
  console.error('Could not start the portfolio server:', error.message)
  process.exit(1)
})
