import mongoose from 'mongoose'

const workspaceSchema = new mongoose.Schema({
  organization: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  region: { type: String, required: true, maxlength: 100 },
  source: { type: String, enum: ['Demo transaction stream', 'REST API', 'Event webhook'], default: 'Demo transaction stream' },
  riskPolicy: {
    manualReview: { type: Number, default: 25, min: 0, max: 100 },
    blockRecommendation: { type: Number, default: 50, min: 0, max: 100 },
    mlWeight: { type: Number, default: 70, min: 0, max: 100 },
  },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true })

export default mongoose.model('Workspace', workspaceSchema)
