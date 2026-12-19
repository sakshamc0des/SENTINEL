export function requireIngestionKey(req, res, next) {
  const configuredKey = process.env.INGESTION_API_KEY
  if (!configuredKey) return res.status(503).json({ error: 'Transaction ingestion is not configured' })

  const provided = req.get('x-api-key')
  if (!provided || provided !== configuredKey) {
    return res.status(401).json({ error: 'Valid ingestion API key required' })
  }
  next()
}
