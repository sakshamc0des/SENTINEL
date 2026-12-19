import test from 'node:test'
import assert from 'node:assert/strict'
import { generateTransaction } from '../generator.js'
import { transactionSchema } from '../validation/transaction.js'

test('generator creates schema-valid transactions without the local training CSV', () => {
  const transaction = generateTransaction()
  assert.doesNotThrow(() => transactionSchema.parse({ ...transaction, demoGenerated: true }))
})
