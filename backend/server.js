import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import { createServer } from 'http'

import transactionRoutes from './routes/transactions.js'
import errorHandler from './middleware/errorHandler.js'
import { initSocket } from './socket.js'

dotenv.config()

const app = express()
const PORT = 4000

app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.send('Fraud detection API is running.')
})

app.use('/transactions', transactionRoutes)

app.use(errorHandler)

const httpServer = createServer(app)
initSocket(httpServer)

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection error:', err))

httpServer.listen(PORT, () => {
  console.log(`Fraud API listening on http://localhost:${PORT}`)
})