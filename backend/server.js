import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import { rateLimit } from 'express-rate-limit'
import { createServer } from 'http'
import path from 'node:path'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import transactionRoutes from './routes/transactions.js'
import authRoutes from './routes/auth.js'
import caseRoutes from './routes/cases.js'
import aiRoutes from './routes/ai.js'
import workspaceRoutes from './routes/workspaces.js'
import Transaction from './models/Transaction.js'
import { pruneOldTransactions } from './services/transactionRetention.js'
import errorHandler from './middleware/errorHandler.js'
import { initSocket } from './socket.js'

dotenv.config()

function openApiDocument() {
  return {
    openapi: '3.0.3',
    info: { title: 'Sentinel Fraud Risk API', version: '1.0.0' },
    servers: [{ url: process.env.PUBLIC_API_URL || `http://localhost:${process.env.PORT || 4000}` }],
    paths: {
      '/health': { get: { responses: { 200: { description: 'Service healthy' } } } },
      '/ready': { get: { responses: { 200: { description: 'Dependencies ready' }, 503: { description: 'Not ready' } } } },
      '/transactions': {
        get: { parameters: [{ name: 'page', in: 'query', schema: { type: 'integer' } }, { name: 'limit', in: 'query', schema: { type: 'integer' } }], responses: { 200: { description: 'Transactions' } } },
        post: { security: [{ ingestionApiKey: [] }], responses: { 201: { description: 'Transaction scored' }, 400: { description: 'Invalid payload' } } },
      },
    },
    components: { securitySchemes: { ingestionApiKey: { type: 'apiKey', in: 'header', name: 'x-api-key' } } },
  }
}

const app = express()
const PORT = Number(process.env.PORT || 4000)
const frontendDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../Frontend/dist')
const frontendIndex = path.join(frontendDist, 'index.html')

if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required')
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be at least 32 characters')

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',').map((origin) => origin.trim())
app.set('trust proxy', 1)
const contentSecurityPolicy = helmet.contentSecurityPolicy.getDefaultDirectives()
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      ...contentSecurityPolicy,
      'style-src': [...contentSecurityPolicy['style-src'], 'https://fonts.googleapis.com'],
      'font-src': [...contentSecurityPolicy['font-src'], 'https://fonts.gstatic.com'],
    },
  },
}))
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
    callback(new Error('Origin not allowed by CORS'))
  },
  credentials: true,
}))
app.use(cookieParser())
app.use(express.json({ limit: '100kb' }))

const apiLimiter = rateLimit({ windowMs: 60_000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false })
const ingestionLimiter = rateLimit({ windowMs: 60_000, limit: 100, standardHeaders: 'draft-7', legacyHeaders: false })
app.use('/api', apiLimiter)
app.use('/transactions', ingestionLimiter)

app.get('/', (req, res) => {
  if (existsSync(frontendIndex)) return res.sendFile(frontendIndex)
  res.send('Fraud detection API is running.')
})

app.get('/health', (_req, res) => res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() }))
app.get('/ready', (_req, res) => {
  res.status(mongoose.connection.readyState === 1 ? 200 : 503).json({
    status: mongoose.connection.readyState === 1 ? 'ready' : 'not-ready',
    mongodb: mongoose.connection.readyState === 1,
  })
})
app.get('/live', (_req, res) => res.json({ status: 'alive' }))
app.get('/openapi.json', (_req, res) => res.json(openApiDocument()))
app.use('/transactions', transactionRoutes)
app.use('/auth', authRoutes)
app.use('/cases', caseRoutes)
app.use('/ai', aiRoutes)
app.use('/workspaces', workspaceRoutes)

if (existsSync(frontendIndex)) {
  app.use(express.static(frontendDist))
  app.get(/.*/, (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next()
    if (/^\/(transactions|auth|cases|ai|workspaces|health|ready|live|openapi\.json)(\/|$)/.test(req.path)) return next()
    res.sendFile(frontendIndex)
  })
}

app.use(errorHandler)

const httpServer = createServer(app)
initSocket(httpServer)

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('MongoDB connected')
    const retentionDays = Math.max(1, Number(process.env.TRANSACTION_RETENTION_DAYS || 90))
    const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000)
    const expired = await Transaction.deleteMany({ timestamp: { $lt: cutoff } })
    const organizations = await Transaction.distinct('organization')
    let prunedCount = 0
    for (const organization of organizations) {
      prunedCount += await pruneOldTransactions(Transaction, organization)
    }
    const deletedCount = expired.deletedCount + prunedCount
    if (deletedCount > 0) console.log(`Retention: deleted ${deletedCount} expired or excess transactions`)
  })
  .catch((err) => console.error('MongoDB connection error:', err))

export { app, httpServer }

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  httpServer.listen(PORT, () => {
    console.log(`Fraud API listening on ${process.env.PUBLIC_API_URL || `http://localhost:${PORT}`}`)
  })
}