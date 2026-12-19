export const MAX_TRANSACTIONS_PER_ORGANIZATION = 200

export async function pruneOldTransactions(TransactionModel, organization) {
  const excessTransactions = await TransactionModel.find({ organization })
    .sort({ timestamp: -1, _id: -1 })
    .skip(MAX_TRANSACTIONS_PER_ORGANIZATION)
    .select('_id')
    .lean()

  if (excessTransactions.length === 0) return 0

  const result = await TransactionModel.deleteMany({
    organization,
    _id: { $in: excessTransactions.map(({ _id }) => _id) },
  })
  return result.deletedCount
}
