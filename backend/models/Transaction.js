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
})

export default mongoose.model('Transaction', transactionSchema)