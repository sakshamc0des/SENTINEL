import { calculateRuleScore, combineRiskScore } from './rules.js'
import { getMlProbability } from '../services/mlService.js'

async function run() {
  const suspiciousTxn = {
    lat: 40.7128, lon: -74.0060,
    timestamp: '2026-09-14T10:35:00Z',
    amount: 90000,
    deviceId: 'device_999',
  }
  const context = {
    previousTxn: { lat: 28.6139, lon: 77.2090, timestamp: '2026-09-14T10:30:00Z' },
    userAverage: 2000,
    userStdDev: 500,
    recentTransactions: [
      { timestamp: '2026-09-14T10:32:00Z' },
      { timestamp: '2026-09-14T10:33:00Z' },
      { timestamp: '2026-09-14T10:34:00Z' },
      { timestamp: '2026-09-14T10:35:00Z' },
    ],
    knownDeviceIds: ['device_1', 'device_2'],
  }

  const { score: ruleScore, reasons } = calculateRuleScore(suspiciousTxn, context)
  console.log('Rule score:', ruleScore, 'Reasons:', reasons)

  // Your FastAPI service needs the actual 30 features it expects (Time, V1-V28, Amount)
  const mlFeatures = {
    Time: 0.0, V1: -8.5, V2: 6.2, V3: -9.1, V4: 5.8, V5: -6.3, V6: 3.1, V7: -7.9,
    V8: 4.5, V9: -5.2, V10: -9.8, V11: 6.7, V12: -8.4, V13: 2.1, V14: -10.2,
    V15: 1.3, V16: -6.8, V17: -9.5, V18: -4.7, V19: 3.9, V20: 2.8, V21: 3.5,
    V22: -1.2, V23: -0.8, V24: 0.3, V25: -0.5, V26: 0.2, V27: 1.8, V28: 0.9,
    Amount: 90000,
  }

  const mlProbability = await getMlProbability(mlFeatures)
  console.log('ML probability:', mlProbability)

  const finalRisk = combineRiskScore(mlProbability, ruleScore)
  console.log('FINAL RISK SCORE:', finalRisk)
}

run()