import express from 'express'
import Transaction from '../models/Transaction.js'
import jwt from 'jsonwebtoken'

const router = express.Router()

router.post('/guest', async (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.toLowerCase() : ''

  if (message.includes('setup') || message.includes('step') || message.includes('getting started') || message.includes('start')) {
    return res.json({ reply: 'Setup: 1) Create a company account. 2) Open Workspace setup, enter the workspace name and region, and choose Demo, REST API, or webhook source. 3) POST transactions to /transactions with x-api-key. 4) Send userId, positive amount, location, valid lat/lon, deviceId, merchant, and mlFeatures containing Time, Amount, and V1–V28. 5) Sentinel validates the payload, combines ML probability and explainable rules, stores the transaction in MongoDB Atlas, and broadcasts it over Socket.IO. 6) Review Alerts and choose Mark Safe or Block. The dashboard date filters return the selected period and do not interpret the 200-record response limit as a daily transaction count.' })
  }
  if (message.includes('integration') || message.includes('integrate')) {
    return res.json({ reply: 'Integration starts with signup and workspace setup. A company sends transaction events through the REST API or webhook. Sentinel adds user history, amount, location, device and merchant context, runs ML plus rules, stores the result in MongoDB Atlas, broadcasts it over Socket.IO, and returns approve, review, or block guidance.' })
  }
  if (message.includes('accuracy') || message.includes('model')) {
    return res.json({ reply: 'The benchmark Random Forest model reports 96% precision, 80% recall, 87% F1, 96.2% ROC-AUC, and 87.7% PR-AUC on the test split. The current live transaction feed uses synthetic demo features, so its scores are demonstrations rather than confirmed customer fraud.' })
  }
  if (message.includes('company') || message.includes('why')) {
    return res.json({ reply: 'Your company benefits from four capabilities: 1) Rank every transaction in a configurable risk queue. 2) Explain risk through impossible travel, unusual amount, new device, and rapid-transaction evidence. 3) Keep organization-scoped MongoDB data and organization-only Socket.IO alerts. 4) Provide Mark Safe and Block decisions with audit trails. This reduces manual-review noise while retaining human confirmation.' })
  }

  return res.json({ reply: 'Sentinel is a real-time fraud-risk operations platform built with React/Vite, Node/Express, MongoDB Atlas, Socket.IO, Python/FastAPI, a Random Forest benchmark model, and explainable rules. Sign in to explore live risk data, alerts, graphs, customer cases, and AI assistance.' })
})

router.post('/chat', async (req, res, next) => {
  try {
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : ''
    const agent = ['data-analyst', 'sentinel-ai', 'rule-assistant', 'case-analyst'].includes(req.body?.agent)
      ? req.body.agent
      : 'sentinel-ai'
    if (!message) return res.status(400).json({ error: 'message is required' })

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return res.status(503).json({ error: 'GEMINI_API_KEY is not configured', fallback: true })
    }

    let signedInUser = null
    const token = req.cookies?.sentinel_session
    if (token) {
      try {
        signedInUser = jwt.verify(token, process.env.JWT_SECRET)
      } catch {
        signedInUser = null
      }
    }

    const latest = signedInUser
      ? await Transaction.find({ organization: signedInUser.organization || 'Sentinel Demo' }).sort({ timestamp: -1, _id: -1 }).limit(200).lean()
      : []
    const high = latest.filter((transaction) => transaction.status === 'high').length
    const medium = latest.filter((transaction) => transaction.status === 'med').length
    const normal = latest.filter((transaction) => transaction.status === 'ok').length
    const amountAtRisk = latest.filter((transaction) => ['med', 'high', 'blocked'].includes(transaction.status)).reduce((sum, transaction) => sum + (transaction.amount || 0), 0)
    const locations = [...new Set(latest.map((transaction) => transaction.location).filter(Boolean))].slice(0, 10)
    const recentEvents = latest.slice(0, 12).map((transaction) => ({
      id: transaction._id,
      userId: transaction.userId,
      amount: transaction.amount,
      location: transaction.location,
      merchant: transaction.merchant,
      status: transaction.status,
      riskScore: transaction.riskScore,
      mlProbability: transaction.mlProbability,
      ruleScore: transaction.ruleScore,
      reasons: transaction.fraudReasons,
      timestamp: transaction.timestamp,
    }))

    const agentInstructions = {
      'data-analyst': 'Respond as a Data Analyst in natural, concise human language. Explain totals, trends, locations, and amount exposure. Use short paragraphs or simple bullets. Do not use raw Markdown tables or internal implementation jargon.',
      'sentinel-ai': 'Respond as Sentinel AI in natural, concise human language. Explain the current queue and the strongest evidence in plain language. Avoid benchmark tables, architecture lists, formulas, code symbols, and overly technical detail unless explicitly asked.',
      'rule-assistant': 'Respond as a Rule Assistant in natural, plain language. Explain one relevant rule at a time, its purpose, a likely false positive, and what an analyst should verify. Do not claim a policy change is deployed unless it is in configuration.',
      'case-analyst': 'Respond as a Case Analyst in natural, concise human language. Structure the answer as what is known, what is missing, likely impact, and the recommended next review step. Keep the final decision with a human analyst.',
    }

    const apiBase = process.env.GEMINI_API_URL || 'https://generativelanguage.googleapis.com/v1beta/models'
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash'

    const response = await fetch(`${apiBase}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: `${agentInstructions[agent]} You are Sentinel, an AI fraud-risk operations assistant for this exact product. Write as a calm human analyst, not a report generator: use short paragraphs and simple bullets, keep answers under 220 words, show every part of the answer without excessive headings, and never include raw HTML, Markdown tables, LaTeX, or internal architecture unless the user explicitly asks. Use ₹ for Indian demo amounts and $ for US dollar amounts; do not use $ for rupee values. Use the live context below; never invent missing fields. Sentinel architecture: React/Vite dashboard, Node/Express API, MongoDB Atlas transaction history for the signed-in organization, Socket.IO live feed, Python/FastAPI ML service, Random Forest benchmark model, and rule engine. Rules: impossible travel (50), unusual amount (25), new device (20), rapid transactions (20). Final risk = 0.7 * ML probability + 0.3 * normalized rule score. Status: high above 0.50, medium above 0.25, otherwise normal. Current benchmark metrics: precision 0.96, recall 0.80, F1 0.87, ROC-AUC 0.962, PR-AUC 0.877. Live synthetic transaction features are separate from the benchmark model; do not call synthetic scores confirmed fraud. Explain evidence and recommend review before blocking. Live Atlas summary: total ${latest.length}, high ${high}, medium ${medium}, normal ${normal}, amount at risk ${amountAtRisk}, locations ${locations.join(', ')}. Recent events: ${JSON.stringify(recentEvents)}.` }],
        },
        contents: [{ role: 'user', parts: [{ text: message }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 700 },
      }),
    })

    const data = await response.json()
    if (!response.ok) {
      const providerMessage = data?.error?.message || data?.message || 'Grok API request failed'
      return res.status(response.status).json({
        error: providerMessage,
        providerCode: data?.error?.code || data?.code || null,
        providerType: data?.error?.type || data?.type || null,
      })
    }

    const reply = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('') || 'I could not generate a response.'
    return res.json({
      reply,
      authenticated: Boolean(signedInUser),
      summary: signedInUser ? {
        total: latest.length,
        high,
        medium,
        normal,
        amountAtRisk,
        locations,
      } : null,
      chart: signedInUser ? latest.slice(0, 12).reverse().map((transaction) => ({
        timestamp: transaction.timestamp,
        risk: Math.round((transaction.riskScore || 0) * 100),
        status: transaction.status,
      })) : null,
    })
  } catch (error) {
    next(error)
  }
})

export default router
