import test from 'node:test'
import assert from 'node:assert/strict'
import { generateTransaction, startGenerator } from '../generator.js'
import { transactionSchema } from '../validation/transaction.js'

test('generator creates schema-valid transactions without the local training CSV', () => {
  const transaction = generateTransaction()
  assert.doesNotThrow(() => transactionSchema.parse({ ...transaction, demoGenerated: true }))
})

test('generator produces normal and suspicious feature profiles with in-range amounts', () => {
  const normal = generateTransaction({ suspicious: false })
  const suspicious = generateTransaction({ suspicious: true })
  assert.ok(normal.amount >= 100 && normal.amount < 4100)
  assert.ok(suspicious.amount >= 10000 && suspicious.amount < 25000)
  assert.ok(suspicious.mlFeatures.V14 < -2)
  assert.ok(suspicious.mlFeatures.V4 > 1)
  assert.doesNotThrow(() => transactionSchema.parse({ ...suspicious, demoGenerated: true }))
})

test('generator delivers each event and completes after its configured limit', async () => {
  let delivered = 0
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Generator did not complete')), 4000)
    startGenerator({
      maxTransactions: 1,
      deliverTransaction: async (transaction) => transaction,
      onTransaction: () => { delivered += 1 },
      onComplete: () => {
        clearTimeout(timeout)
        resolve()
      },
    })
  })
  assert.equal(delivered, 1)
})
