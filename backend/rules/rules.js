// Haversine formula: calculates distance (in km) between two lat/long points
function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371 // Earth's radius in km
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function toRad(degrees) {
  return degrees * (Math.PI / 180)
}

// Rule 1: Impossible travel
function checkImpossibleTravel(currentTxn, previousTxn) {
  if (!previousTxn) return { flagged: false, reason: null }

  const distanceKm = getDistanceKm(
    previousTxn.lat, previousTxn.lon,
    currentTxn.lat, currentTxn.lon
  )

  const timeDiffMs = new Date(currentTxn.timestamp) - new Date(previousTxn.timestamp)
  const timeDiffHours = timeDiffMs / (1000 * 60 * 60)

  if (timeDiffHours <= 0) return { flagged: false, reason: null }

  const impliedSpeedKmh = distanceKm / timeDiffHours
  const MAX_PLAUSIBLE_SPEED = 900 // roughly commercial flight speed

  if (impliedSpeedKmh > MAX_PLAUSIBLE_SPEED) {
    return {
      flagged: true,
      reason: `${Math.round(distanceKm)}km travel in ${(timeDiffHours * 60).toFixed(1)} minutes (implied speed ${Math.round(impliedSpeedKmh)} km/h)`,
    }
  }

  return { flagged: false, reason: null }
}

// Rule 2: Unusual amount, using z-score
function calculateZScore(amount, userAverage, userStdDev) {
  if (userStdDev === 0) return 0
  return (amount - userAverage) / userStdDev
}

function checkUnusualAmount(amount, userAverage, userStdDev) {
  const zScore = calculateZScore(amount, userAverage, userStdDev)
  const Z_THRESHOLD = 3 // 3 standard deviations = statistically rare

  if (zScore > Z_THRESHOLD) {
    return {
      flagged: true,
      reason: `Amount is ${zScore.toFixed(1)} standard deviations above user's average (₹${amount} vs avg ₹${userAverage})`,
    }
  }

  return { flagged: false, reason: null }
}
// Rule 3: Rapid transactions
function checkRapidTransactions(recentTransactions, windowMinutes = 5, maxCount = 3) {
  if (recentTransactions.length === 0) return { flagged: false, reason: null }

  const latest = recentTransactions[recentTransactions.length - 1]
  const now = new Date(latest.timestamp)
  const windowStart = new Date(now - windowMinutes * 60 * 1000)

  const countInWindow = recentTransactions.filter(
    (txn) => new Date(txn.timestamp) >= windowStart
  ).length

  if (countInWindow > maxCount) {
    return {
      flagged: true,
      reason: `${countInWindow} transactions within ${windowMinutes} minutes`,
    }
  }

  return { flagged: false, reason: null }
}

// Rule 4: New device
function checkNewDevice(currentDeviceId, knownDeviceIds) {
  if (!knownDeviceIds.includes(currentDeviceId)) {
    return {
      flagged: true,
      reason: `Transaction from a device not previously used by this user`,
    }
  }

  return { flagged: false, reason: null }
}
// Rule weights (from your project doc, section 6)
const RISK_POLICY = Object.freeze({
  manualReviewThreshold: Number(process.env.MANUAL_REVIEW_THRESHOLD || 0.25),
  blockThreshold: Number(process.env.BLOCK_THRESHOLD || 0.50),
  mlWeight: Number(process.env.ML_WEIGHT || 0.70),
  ruleWeight: Number(process.env.RULE_WEIGHT || 0.30),
  modelVersion: process.env.MODEL_VERSION || 'v1-random-forest',
  policyVersion: 'risk-policy-v1',
})

const RULE_WEIGHTS = {
  impossibleTravel: 50,
  unusualAmount: 25,
  newDevice: 20,
  rapidTransactions: 20,
}

function calculateRuleScore(currentTxn, context) {
  const { previousTxn, userAverage, userStdDev, recentTransactions, knownDeviceIds } = context

  let score = 0
  const reasons = []

  const travelCheck = checkImpossibleTravel(currentTxn, previousTxn)
  if (travelCheck.flagged) {
    score += RULE_WEIGHTS.impossibleTravel
    reasons.push(travelCheck.reason)
  }

  const amountCheck = checkUnusualAmount(currentTxn.amount, userAverage, userStdDev)
  if (amountCheck.flagged) {
    score += RULE_WEIGHTS.unusualAmount
    reasons.push(amountCheck.reason)
  }

  const deviceCheck = checkNewDevice(currentTxn.deviceId, knownDeviceIds)
  if (deviceCheck.flagged) {
    score += RULE_WEIGHTS.newDevice
    reasons.push(deviceCheck.reason)
  }

  const rapidCheck = checkRapidTransactions(recentTransactions)
  if (rapidCheck.flagged) {
    score += RULE_WEIGHTS.rapidTransactions
    reasons.push(rapidCheck.reason)
  }

  return { score, reasons }
}
function combineRiskScore(mlProbability, ruleScore, maxRuleScore = 115) {
  const normalizedRuleScore = ruleScore / maxRuleScore
  if (mlProbability == null) return Math.round(normalizedRuleScore * 100) / 100
  const finalRisk = RISK_POLICY.mlWeight * mlProbability + RISK_POLICY.ruleWeight * normalizedRuleScore
  return Math.round(finalRisk * 100) / 100
}
export { getDistanceKm, checkImpossibleTravel, checkUnusualAmount, checkRapidTransactions, checkNewDevice, calculateRuleScore, combineRiskScore, RISK_POLICY }