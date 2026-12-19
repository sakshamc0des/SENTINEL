import express from 'express'
import { z } from 'zod'
import Workspace from '../models/Workspace.js'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()
router.use(requireAuth)

router.get('/', async (req, res, next) => {
  try {
    const organization = req.user.organization || 'Sentinel Demo'
    const workspace = await Workspace.findOne({ organization })
    res.json(workspace || null)
  } catch (error) {
    next(error)
  }
})

router.put('/', async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().trim().min(2).max(100),
      region: z.string().trim().min(2).max(100),
      source: z.enum(['Demo transaction stream', 'REST API', 'Event webhook']),
      riskPolicy: z.object({
        manualReview: z.number().finite().min(0).max(100),
        blockRecommendation: z.number().finite().min(0).max(100),
        mlWeight: z.number().finite().min(0).max(100),
      }),
    })
    const input = schema.parse(req.body)
    const organization = req.user.organization || 'Sentinel Demo'
    const workspace = await Workspace.findOneAndUpdate(
      { organization },
      { ...input, organization, updatedBy: req.user.sub },
      { upsert: true, new: true, runValidators: true },
    )
    res.json(workspace)
  } catch (error) {
    next(error)
  }
})

export default router
