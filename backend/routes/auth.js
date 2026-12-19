import express from 'express'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import User from '../models/User.js'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

function setSession(res, user) {
  const token = jwt.sign(
    { sub: user._id.toString(), email: user.email, role: user.role, organization: user.organization },
    process.env.JWT_SECRET,
    { expiresIn: '8h', issuer: 'sentinel' },
  )
  res.cookie('sentinel_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000,
  })
}

router.post('/bootstrap', async (req, res, next) => {
  try {
    const count = await User.countDocuments()
    if (count > 0) return res.status(409).json({ error: 'Admin bootstrap is already complete' })

    const schema = z.object({
      name: z.string().trim().min(2).max(80),
      email: z.string().email().toLowerCase(),
      password: z.string().min(12).max(128),
    })
    const input = schema.parse(req.body)
    const user = await User.create({
      name: input.name,
      email: input.email,
      passwordHash: await User.hashPassword(input.password),
      role: 'admin',
    })
    setSession(res, user)
    res.status(201).json({ user: { id: user._id, name: user.name, email: user.email, role: user.role } })
  } catch (error) {
    next(error)
  }
})

router.post('/signup', async (req, res, next) => {
  try {
    const schema = z.object({
      company: z.string().trim().min(2).max(100),
      email: z.string().email().toLowerCase(),
      password: z.string().min(12).max(128),
    })
    const input = schema.parse(req.body)

    const blockedDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com']
    const domain = input.email.split('@')[1]
    if (blockedDomains.includes(domain)) {
      return res.status(400).json({ error: 'Use a company or institution email address' })
    }

    const existing = await User.findOne({ email: input.email })
    if (existing) return res.status(409).json({ error: 'An account already exists for this email' })

    const user = await User.create({
      name: input.company,
      email: input.email,
      passwordHash: await User.hashPassword(input.password),
      role: 'admin',
      organization: input.company,
    })
    setSession(res, user)
    res.status(201).json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, organization: user.organization } })
  } catch (error) {
    next(error)
  }
})

router.post('/login', async (req, res, next) => {
  try {
    const schema = z.object({
      company: z.string().trim().min(2).max(100).optional(),
      email: z.string().email().toLowerCase(),
      password: z.string().min(1),
    })
    const input = schema.parse(req.body)
    const user = await User.findOne({ email: input.email, active: true }).select('+passwordHash')
    if (!user || !(await user.verifyPassword(input.password))) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }
    if (input.company) {
      user.organization = input.company
      await user.save()
    }
    setSession(res, user)
    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, organization: user.organization } })
  } catch (error) {
    next(error)
  }
})

router.post('/logout', requireAuth, (_req, res) => {
  res.clearCookie('sentinel_session')
  res.status(204).send()
})

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.sub)
    if (!user || !user.active) return res.status(401).json({ error: 'Session user is unavailable' })
    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, organization: user.organization } })
  } catch (error) {
    next(error)
  }
})

export default router
