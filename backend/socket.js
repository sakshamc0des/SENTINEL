import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'

let ioInstance = null

function initSocket(server) {
  const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',').map((origin) => origin.trim())
  ioInstance = new Server(server, { cors: { origin: allowedOrigins, credentials: true } })

  ioInstance.on('connection', (socket) => {
    const cookieHeader = socket.handshake.headers.cookie || ''
    const match = cookieHeader.match(/(?:^|;\s*)sentinel_session=([^;]+)/)
    let organization = 'Sentinel Demo'
    if (match) {
      try {
        const decoded = jwt.verify(decodeURIComponent(match[1]), process.env.JWT_SECRET)
        organization = decoded.organization || 'Sentinel Demo'
      } catch {}
    }
    socket.join(`org:${organization}`)
    console.log('Dashboard connected:', socket.id)
    socket.on('disconnect', () => {
      console.log('Dashboard disconnected:', socket.id)
    })
  })

  return ioInstance
}

function getIO() {
  if (!ioInstance) throw new Error('Socket.IO not initialized yet')
  return ioInstance
}

export { initSocket, getIO }