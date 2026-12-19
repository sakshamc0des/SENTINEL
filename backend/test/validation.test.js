import test from 'node:test'
import assert from 'node:assert/strict'
import { transactionSchema } from '../validation/transaction.js'

const valid = {
  userId: 'u-1', amount: 1000, location: 'Delhi', lat: 28.6, lon: 77.2,
  deviceId: 'device-1', merchant: 'Merchant',
  mlFeatures: { Time: 1, Amount: 1000, ...Object.fromEntries(Array.from({ length: 28 }, (_, i) => [`V${i + 1}`, 0])) },
}

test('accepts a complete valid transaction', () => {
  assert.doesNotThrow(() => transactionSchema.parse(valid))
})

test('rejects negative amounts', () => {
  assert.throws(() => transactionSchema.parse({ ...valid, amount: -1 }))
})

test('rejects out-of-range coordinates', () => {
  assert.throws(() => transactionSchema.parse({ ...valid, lat: 91 }))
  assert.throws(() => transactionSchema.parse({ ...valid, lon: -181 }))
})

test('rejects missing PCA features', () => {
  assert.throws(() => transactionSchema.parse({ ...valid, mlFeatures: { Time: 1, Amount: 1000 } }))
})

test('rejects malformed identifiers', () => {
  assert.throws(() => transactionSchema.parse({ ...valid, merchant: '   ' }))
})
