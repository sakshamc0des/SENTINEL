import express from 'express'
import { z } from 'zod'
import Transaction from '../models/Transaction.js'
import AuditLog from '../models/AuditLog.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = express.Router()
router.use(requireAuth)

router.patch('/:id/status', requireRole('admin', 'analyst'), async (req, res, next) => {
  try {
    const schema = z.object({
      status: z.enum(['ok', 'med', 'high', 'blocked', 'safe']),
      note: z.string().trim().max(1000).optional(),
    })
    const input = schema.parse(req.body)
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      organization: req.user.organization || 'Sentinel Demo',
    })
    if (!transaction) return res.status(404).json({ error: 'Transaction not found' })

    const before = { status: transaction.status, analystNote: transaction.analystNote || null }
    transaction.status = input.status
    transaction.groundTruth = input.status === 'blocked' ? 'fraud' : input.status === 'safe' ? 'legitimate' : null
    transaction.analystNote = input.note || transaction.analystNote
    transaction.reviewedBy = req.user.sub
    transaction.reviewedAt = new Date()
    await transaction.save()

    await AuditLog.create({
      actorId: req.user.sub,
      actorEmail: req.user.email,
      action: 'transaction.status_changed',
      entityType: 'Transaction',
      entityId: transaction._id,
      before,
      after: { status: transaction.status, analystNote: transaction.analystNote },
      metadata: { riskScore: transaction.riskScore },
    })

    res.json(transaction)
  } catch (error) {
    next(error)
  }
})

router.get('/:id/audit', requireRole('admin', 'analyst', 'viewer'), async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      organization: req.user.organization || 'Sentinel Demo',
    }).select('_id')
    if (!transaction) return res.status(404).json({ error: 'Transaction not found' })
    const logs = await AuditLog.find({ entityId: req.params.id }).sort({ createdAt: -1 })
    res.json(logs)
  } catch (error) {
    next(error)
  }
})

export default router
