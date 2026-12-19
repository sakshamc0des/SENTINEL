import test from 'node:test'
import assert from 'node:assert/strict'
import { getMlProbability } from '../services/mlService.js'

test('returns the probability produced by the ML service', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => new Response(JSON.stringify({ fraud_probability: 0.73 }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })

  try {
    assert.equal(await getMlProbability({ Amount: 100 }), 0.73)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('returns unavailable instead of inventing a zero probability during an outage', async () => {
  const originalFetch = globalThis.fetch
  const originalWarn = console.warn
  globalThis.fetch = async () => { throw new Error('test ML outage') }
  console.warn = () => {}

  try {
    assert.equal(await getMlProbability({ Amount: 100 }), null)
  } finally {
    globalThis.fetch = originalFetch
    console.warn = originalWarn
  }
})
