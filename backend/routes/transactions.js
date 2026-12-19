import express from 'express'
import Transaction from '../models/Transaction.js'
import { calculateRuleScore, combineRiskScore, RISK_POLICY } from '../rules/rules.js'
import { getMlProbability } from '../services/mlService.js'
import { getIO } from '../socket.js'
import { requireAuth } from '../middleware/auth.js'
import { requireIngestionKey } from '../middleware/ingestion.js'
import { transactionSchema } from '../validation/transaction.js'

const router = express.Router()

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

router.post('/demo-data', requireAuth, async (req, res, next) => {
  try {
    const organization = req.user.organization || 'Sentinel Demo'
    const existingDemoCount = await Transaction.countDocuments({ organization, demoGenerated: true })
    if (existingDemoCount > 0) {
      return res.json({ created: 0, total: existingDemoCount, alreadyGenerated: true })
    }

    const locations = [
      { name: 'Mumbai', lat: 19.076, lon: 72.8777 },
      { name: 'Bengaluru', lat: 12.9716, lon: 77.5946 },
      { name: 'Delhi', lat: 28.6139, lon: 77.209 },
      { name: 'Hyderabad', lat: 17.385, lon: 78.4867 },
      { name: 'Pune', lat: 18.5204, lon: 73.8567 },
    ]
    const now = Date.now()
    const demoTransactions = Array.from({ length: 48 }, (_, index) => {
      const location = locations[index % locations.length]
      const isHigh = index % 12 === 0
      const isMedium = !isHigh && index % 4 === 0
      const status = isHigh ? 'high' : isMedium ? 'med' : 'ok'
      const riskScore = isHigh ? 0.72 + (index % 3) * 0.06 : isMedium ? 0.3 + (index % 3) * 0.04 : 0.04 + (index % 4) * 0.03

      return {
        userId: `demo-user-${(index % 16) + 1}`,
        amount: 350 + ((index * 719) % 24500),
        location: location.name,
        lat: location.lat,
        lon: location.lon,
        deviceId: `demo-device-${(index % 11) + 1}`,
        merchant: ['Northstar Market', 'Cedar Travel', 'Orbit Digital', 'Common Ground'][index % 4],
        timestamp: new Date(now - (47 - index) * 30 * 60 * 1000),
        riskScore,
        status,
        fraudReasons: isHigh ? ['Unrecognized device', 'Unusual transaction amount'] : isMedium ? ['Transaction pattern needs review'] : [],
        ruleScore: isHigh ? 0.8 : isMedium ? 0.4 : 0.1,
        organization,
        demoGenerated: true,
        modelVersion: 'synthetic-demo',
        policyVersion: 'synthetic-demo-v1',
      }
    })

    await Transaction.insertMany(demoTransactions)
    res.status(201).json({ created: demoTransactions.length, total: demoTransactions.length, synthetic: true })
  } catch (err) {
    next(err)
  }
})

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
    const { userId, amount, location, lat, lon, deviceId, merchant, mlFeatures } = input
    const organization = process.env.INGESTION_ORGANIZATION || 'Sentinel Demo'

    // Get this user's organization-scoped transaction history
    const userHistory = await Transaction.find({ userId, organization }).sort({ timestamp: -1 })

    const previousTxn = userHistory[0] || null

    const amounts = userHistory.map((t) => t.amount)
    const userAverage = amounts.length
      ? amounts.reduce((a, b) => a + b, 0) / amounts.length
      : amount // if no history, treat this transaction as the baseline
    const variance = amounts.length
      ? amounts.reduce((sum, a) => sum + (a - userAverage) ** 2, 0) / amounts.length
      : 0
    const userStdDev = Math.sqrt(variance)

    const recentTransactions = userHistory.slice(0, 10).reverse() // oldest-to-newest, last 10
    const knownDeviceIds = [...new Set(userHistory.map((t) => t.deviceId))]

    const context = { previousTxn, userAverage, userStdDev, recentTransactions, knownDeviceIds }
    const currentTxn = { amount, lat, lon, deviceId, timestamp: new Date().toISOString() }

    const { score: ruleScore, reasons } = calculateRuleScore(currentTxn, context)

    const liveMlFeatures = { ...mlFeatures, Amount: amount }

    const mlProbability = await getMlProbability(liveMlFeatures)
    const finalRiskScore = combineRiskScore(mlProbability, ruleScore)

       const newTxn = await Transaction.create({
      userId, amount, location, lat, lon, deviceId, merchant,
      riskScore: finalRiskScore,
      mlProbability,
      ruleScore,
      mlFeatures: liveMlFeatures,
      status: finalRiskScore > RISK_POLICY.blockThreshold ? 'high' : finalRiskScore > RISK_POLICY.manualReviewThreshold ? 'med' : 'ok',
      fraudReasons: reasons,
      organization,
      modelVersion: process.env.MODEL_VERSION || 'v1-random-forest',
      policyVersion: 'risk-policy-v1',
    })


    // Broadcast this new transaction to every connected dashboard
    const txnWithReasons = { ...newTxn.toObject(), fraudReasons: reasons }
    getIO().to(`org:${organization}`).emit('new-transaction', txnWithReasons)

    res.status(201).json(txnWithReasons)
  } catch (err) {
    next(err)
  }
})

export default router