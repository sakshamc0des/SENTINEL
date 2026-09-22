import {
  checkImpossibleTravel,
  checkUnusualAmount,
  checkRapidTransactions,
  checkNewDevice,
  calculateRuleScore,
} from './rules.js'

// --- Individual rule tests (already verified, kept for reference) ---
const previousTxn = {
  lat: 28.6139, lon: 77.2090,
  timestamp: '2026-09-14T10:30:00Z',
}
const currentTxn = {
  lat: 40.7128, lon: -74.0060,
  timestamp: '2026-09-14T10:35:00Z',
}
console.log('Impossible travel test:', checkImpossibleTravel(currentTxn, previousTxn))
console.log('Unusual amount test:', checkUnusualAmount(90000, 2000, 500))

// --- Combined rule score: Test 1 — a suspicious transaction ---
const suspiciousTxn = {
  lat: 40.7128, lon: -74.0060,
  timestamp: '2026-09-14T10:35:00Z',
  amount: 90000,
  deviceId: 'device_999',
}
const suspiciousContext = {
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
console.log('\n--- Test 1: Suspicious transaction (expect high score) ---')
console.log(calculateRuleScore(suspiciousTxn, suspiciousContext))

// --- Combined rule score: Test 2 — a normal transaction ---
const normalTxn = {
  lat: 28.5355, lon: 77.3910,
  timestamp: '2026-09-14T11:00:00Z',
  amount: 2200,
  deviceId: 'device_1',
}
const normalContext = {
  previousTxn: { lat: 28.6139, lon: 77.2090, timestamp: '2026-09-14T10:30:00Z' },
  userAverage: 2000,
  userStdDev: 500,
  recentTransactions: [
    { timestamp: '2026-09-14T09:00:00Z' },
    { timestamp: '2026-09-14T11:00:00Z' },
  ],
  knownDeviceIds: ['device_1', 'device_2'],
}
console.log('\n--- Test 2: Normal transaction (expect score 0) ---')
console.log(calculateRuleScore(normalTxn, normalContext))