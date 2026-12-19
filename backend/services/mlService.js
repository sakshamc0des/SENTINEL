async function getMlProbability(transactionFeatures) {
  try {
    const mlUrl = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000'
    const response = await fetch(`${mlUrl}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-ml-secret': process.env.ML_SERVICE_SECRET || '',
      },
      body: JSON.stringify(transactionFeatures),
      signal: AbortSignal.timeout(Number(process.env.ML_SERVICE_TIMEOUT_MS || 8000)),
    })

    if (!response.ok) {
      throw new Error(`ML service returned status ${response.status}`)
    }

    const data = await response.json()
    const probability = Number(data.fraud_probability)
    if (!Number.isFinite(probability) || probability < 0 || probability > 1) {
      throw new Error('ML service returned an invalid probability')
    }
    return probability
  } catch (error) {
    console.warn('ML service unavailable; using rule-based scoring:', error.message)
    return null
  }
}

export { getMlProbability }