export default function errorHandler(err, req, res, next) {
  if (err?.name === 'ZodError') {
    return res.status(400).json({ error: 'Invalid request', details: err.issues })
  }
  if (err?.code === 11000) {
    return res.status(409).json({ error: 'Resource already exists' })
  }
  console.error(err?.stack || err)
  res.status(err?.status || 500).json({ error: err?.message || 'Something went wrong on the server' })
}