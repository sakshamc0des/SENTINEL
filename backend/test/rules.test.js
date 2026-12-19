import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateRuleScore, combineRiskScore, RISK_POLICY } from '../rules/rules.js'

test('combines ML and rule scores consistently', () => {
  assert.equal(combineRiskScore(1, 115), 1)
  assert.equal(combineRiskScore(0, 0), 0)
})

test('uses the rule score when the ML probability is unavailable', () => {
  assert.equal(combineRiskScore(null, 57.5), 0.5)
  assert.equal(RISK_POLICY.manualReviewThreshold, 0.25)
  assert.equal(RISK_POLICY.blockThreshold, 0.5)
})

test('flags a new device and rapid transactions', () => {
  const now = new Date()
  const recent = Array.from({ length: 4 }, (_, index) => ({ timestamp: new Date(now.getTime() - index * 60000).toISOString() }))
  const result = calculateRuleScore(
    { amount: 100, lat: 28.6139, lon: 77.209, deviceId: 'new-device', timestamp: now.toISOString() },
    { previousTxn: null, userAverage: 100, userStdDev: 10, recentTransactions: recent, knownDeviceIds: ['old-device'] },
  )
  assert.ok(result.score >= 40)
  assert.ok(result.reasons.some((reason) => reason.includes('device')))
  assert.ok(result.reasons.some((reason) => reason.includes('transactions')))
})
