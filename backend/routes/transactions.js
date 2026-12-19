import express from 'express'
import Transaction from '../models/Transaction.js'
import { calculateRuleScore, combineRiskScore, RISK_POLICY } from '../rules/rules.js'
import { getMlProbability } from '../services/mlService.js'
import { getIO } from '../socket.js'
import { requireAuth } from '../middleware/auth.js'
import { requireIngestionKey } from '../middleware/ingestion.js'
import { transactionSchema } from '../validation/transaction.js'
import { generateTransaction } from '../generator.js'

const router = express.Router()
const demoStreams = new Map()

async function processTransaction(input, organization) {
  const { userId, amount, location, lat, lon, deviceId, merchant, mlFeatures } = input
  const userHistory = await Transaction.find({ userId, organization }).sort({ timestamp: -1 })
  const previousTxn = userHistory[0] || null
  const amounts = userHistory.map((transaction) => transaction.amount)
  const userAverage = amounts.length ? amounts.reduce((sum, value) => sum + value, 0) / amounts.length : amount
  const variance = amounts.length
    ? amounts.reduce((sum, value) => sum + (value - userAverage) ** 2, 0) / amounts.length
    : 0
  const recentTransactions = userHistory.slice(0, 10).reverse()
  const knownDeviceIds = [...new Set(userHistory.map((transaction) => transaction.deviceId))]
  const context = { previousTxn, userAverage, userStdDev: Math.sqrt(variance), recentTransactions, knownDeviceIds }
  const currentTxn = { amount, lat, lon, deviceId, timestamp: new Date().toISOString() }
  const { score: ruleScore, reasons } = calculateRuleScore(currentTxn, context)
  const liveMlFeatures = { ...mlFeatures, Amount: amount }
  const mlProbability = await getMlProbability(liveMlFeatures)
  const finalRiskScore = combineRiskScore(mlProbability, ruleScore)
  const transaction = await Transaction.create({
    userId, amount, location, lat, lon, deviceId, merchant,
    riskScore: finalRiskScore,
    mlProbability,
    ruleScore,
    mlFeatures: liveMlFeatures,
    status: finalRiskScore > RISK_POLICY.blockThreshold ? 'high' : finalRiskScore > RISK_POLICY.manualReviewThreshold ? 'med' : 'ok',
    fraudReasons: reasons,
    organization,
    demoGenerated: Boolean(input.demoGenerated),
    modelVersion: process.env.MODEL_VERSION || 'v1-random-forest',
    policyVersion: 'risk-policy-v1',
  })
  const transactionWithReasons = { ...transaction.toObject(), fraudReasons: reasons }
  getIO().to(`org:${organization}`).emit('new-transaction', transactionWithReasons)
  return transactionWithReasons
}

// GET /transactions
router.get('/summary', requireAuth, async (req, res, next) => {
  try {
    const allowedDays = new Set([1, 7, 30])
    const days = allowedDays.has(Number(req.query.days)) ? Number(req.query.days) : 30
    const start = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    const organization = req.user.organization || 'Sentinel Demo'
    const filter = { organization, timestamp: { $gte: start } }
    const [total, ok, medium, high, blocked, amountResult] = await Promise.all([
      Transaction.countDocuments(filter),
      Transaction.countDocuments({ ...filter, status: 'ok' }),
      Transaction.countDocuments({ ...filter, status: 'med' }),
      Transaction.countDocuments({ ...filter, status: 'high' }),
      Transaction.countDocuments({ ...filter, status: 'blocked' }),
      Transaction.aggregate([
        { $match: { ...filter, status: { $in: ['med', 'high', 'blocked'] } } },
        { $group: { _id: null, amount: { $sum: '$amount' } } },
      ]),
    ])
    res.json({
      days,
      total,
      normal: ok,
      medium,
      high,
      blocked,
      flagged: medium + high + blocked,
      amountAtRisk: amountResult[0]?.amount || 0,
      start: start.toISOString(),
      end: new Date().toISOString(),
    })
  } catch (err) {
    next(err)
  }
})

router.post('/demo-stream/start', requireAuth, (req, res) => {
  const organization = req.user.organization || 'Sentinel Demo'
  const activeStream = demoStreams.get(organization)
  if (activeStream) return res.json({ running: true })

  const stream = { stop: null }
  stream.stop = generateDemoStream(organization, () => demoStreams.delete(organization))
  demoStreams.set(organization, stream)
  res.status(202).json({ running: true, maxTransactions: 60 })
})

router.post('/demo-stream/stop', requireAuth, (req, res) => {
  const organization = req.user.organization || 'Sentinel Demo'
  const stream = demoStreams.get(organization)
  if (stream) {
    stream.stop()
    demoStreams.delete(organization)
  }
  res.json({ running: false })
})

function generateDemoStream(organization, onComplete) {
  let stopped = false
  let timeout
  let sent = 0

  const schedule = () => {
    if (stopped) return
    if (sent >= 60) {
      getIO().to(`org:${organization}`).emit('demo-stream-complete')
      onComplete()
      return
    }
    timeout = setTimeout(async () => {
      try {
        const input = transactionSchema.parse({ ...generateTransaction(), demoGenerated: true })
        await processTransaction(input, organization)
        sent += 1
      } catch (error) {
        console.error('Demo transaction generator stopped:', error)
        stopped = true
        getIO().to(`org:${organization}`).emit('demo-stream-complete')
        onComplete()
        return
      }
      schedule()
    }, Math.floor(Math.random() * 2000) + 1000)
  }

  schedule()
  return () => {
    stopped = true
    clearTimeout(timeout)
  }
}

router.get('/demo-preview', async (_req, res, next) => {
  try {
    const transactions = await Transaction.find({ organization: 'Sentinel Demo' })
      .sort({ timestamp: -1, _id: -1 }).limit(12)
    res.json({ transactions, page: 1, limit: 12, total: transactions.length, pages: 1, demo: true })
  } catch (err) {
    next(err)
  }
})

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1))
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 50)))
    const allowedDays = new Set([1, 7, 30])
    const days = allowedDays.has(Number(req.query.days)) ? Number(req.query.days) : 30
    const start = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    const organization = req.user.organization || 'Sentinel Demo'
    const filter = { organization, timestamp: { $gte: start } }
    const [transactions, total] = await Promise.all([
      Transaction.find(filter).sort({ timestamp: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
      Transaction.countDocuments(filter),
    ])
    res.json({ transactions, page, limit, total, pages: Math.ceil(total / limit) })
  } catch (err) {
    next(err)
  }
})

// POST /transactions
router.post('/', requireIngestionKey, async (req, res, next) => {
  try {
    const input = transactionSchema.parse(req.body)
    const organization = input.organization || process.env.INGESTION_ORGANIZATION || 'Sentinel Demo'
    const transaction = await processTransaction(input, organization)
    res.status(201).json(transaction)
  } catch (err) {
    next(err)
  }
})

export default router