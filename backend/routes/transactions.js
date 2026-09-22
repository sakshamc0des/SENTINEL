import express from 'express'
import Transaction from '../models/Transaction.js'
import { calculateRuleScore, combineRiskScore } from '../rules/rules.js'
import { getMlProbability } from '../services/mlService.js'
import { getIO } from '../socket.js'

const router = express.Router()

// GET /transactions
router.get('/', async (req, res, next) => {
  try {
    const transactions = await Transaction.find().sort({ timestamp: -1 })
    res.json(transactions)
  } catch (err) {
    next(err)
  }
})

// POST /transactions
router.post('/', async (req, res, next) => {
  try {
    const { userId, amount, location, lat, lon, deviceId, merchant } = req.body

    if (!userId || !amount || !location || !lat || !lon || !deviceId || !merchant) {
      return res.status(400).json({ error: 'userId, amount, location, lat, lon, deviceId and merchant are required' })
    }

    // Get this user's real transaction history
    const userHistory = await Transaction.find({ userId }).sort({ timestamp: -1 })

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

    // ML features still placeholder for now (Kaggle-shaped model, discussed on Day 17)
    const mlFeatures = {
      Time: 0.0, V1: 0, V2: 0, V3: 0, V4: 0, V5: 0, V6: 0, V7: 0, V8: 0, V9: 0,
      V10: 0, V11: 0, V12: 0, V13: 0, V14: 0, V15: 0, V16: 0, V17: 0, V18: 0,
      V19: 0, V20: 0, V21: 0, V22: 0, V23: 0, V24: 0, V25: 0, V26: 0, V27: 0,
      V28: 0, Amount: amount,
    }

    const mlProbability = await getMlProbability(mlFeatures)
    const finalRiskScore = combineRiskScore(mlProbability, ruleScore)

       const newTxn = await Transaction.create({
      userId, amount, location, lat, lon, deviceId, merchant,
      riskScore: finalRiskScore,
      status: finalRiskScore > 0.5 ? 'high' : finalRiskScore > 0.25 ? 'med' : 'ok',
       fraudReasons: reasons,
    })

    // Broadcast this new transaction to every connected dashboard
    const txnWithReasons = { ...newTxn.toObject(), fraudReasons: reasons }
    getIO().emit('new-transaction', txnWithReasons)

    res.status(201).json(txnWithReasons)
  } catch (err) {
    next(err)
  }
})

export default router