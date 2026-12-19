import mongoose from 'mongoose'

const transactionSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  amount: { type: Number, required: true },
  location: { type: String, required: true },
  lat: { type: Number, required: true },
  lon: { type: Number, required: true },
  deviceId: { type: String, required: true },
  merchant: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  riskScore: { type: Number, default: 0 },
  status: { type: String, default: 'ok' },
  fraudReasons: { type: [String], default: [] },
  mlProbability: { type: Number, default: null },
  ruleScore: { type: Number, default: null },
  analystNote: { type: String, default: null },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  reviewedAt: { type: Date, default: null },
  mlFeatures: { type: mongoose.Schema.Types.Mixed, default: null },
  groundTruth: { type: String, enum: ['fraud', 'legitimate', null], default: null },
  organization: { type: String, default: null, index: true },
  demoGenerated: { type: Boolean, default: false },
  modelVersion: { type: String, default: 'v1-random-forest' },
  policyVersion: { type: String, default: 'risk-policy-v1' },
})

transactionSchema.index({ organization: 1, timestamp: -1 })
transactionSchema.index({ organization: 1, status: 1, timestamp: -1 })
transactionSchema.index({ organization: 1, userId: 1, timestamp: -1 })

export default mongoose.model('Transaction', transactionSchema)