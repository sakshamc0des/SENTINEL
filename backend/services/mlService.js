async function getMlProbability(transactionFeatures) {
  const response = await fetch('http://localhost:8000/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(transactionFeatures),
  })

  if (!response.ok) {
    throw new Error(`ML service returned status ${response.status}`)
  }

  const data = await response.json()
  return data.fraud_probability
}

export { getMlProbability }