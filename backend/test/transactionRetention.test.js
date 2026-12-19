import test from 'node:test'
import assert from 'node:assert/strict'
import { MAX_TRANSACTIONS_PER_ORGANIZATION, pruneOldTransactions } from '../services/transactionRetention.js'

test('prunes only transactions beyond the newest 200 for the organization', async () => {
  let query
  let deletion
  const TransactionModel = {
    find(filter) {
      query = { filter }
      return {
        sort(sortOrder) {
          query.sort = sortOrder
          return this
        },
        skip(count) {
          query.skip = count
          return this
        },
        select(fields) {
          query.fields = fields
          return this
        },
        async lean() {
          return [{ _id: 'older-1' }, { _id: 'older-2' }]
        },
      }
    },
    async deleteMany(filter) {
      deletion = filter
      return { deletedCount: 2 }
    },
  }

  const deletedCount = await pruneOldTransactions(TransactionModel, 'Sentinel Demo')

  assert.equal(MAX_TRANSACTIONS_PER_ORGANIZATION, 200)
  assert.deepEqual(query, {
    filter: { organization: 'Sentinel Demo' },
    sort: { timestamp: -1, _id: -1 },
    skip: 200,
    fields: '_id',
  })
  assert.deepEqual(deletion, {
    organization: 'Sentinel Demo',
    _id: { $in: ['older-1', 'older-2'] },
  })
  assert.equal(deletedCount, 2)
})

test('does not delete when an organization has at most 200 transactions', async () => {
  let deleteCalled = false
  const TransactionModel = {
    find() {
      return {
        sort() { return this },
        skip() { return this },
        select() { return this },
        async lean() { return [] },
      }
    },
    async deleteMany() {
      deleteCalled = true
      return { deletedCount: 0 }
    },
  }

  assert.equal(await pruneOldTransactions(TransactionModel, 'Sentinel Demo'), 0)
  assert.equal(deleteCalled, false)
})
