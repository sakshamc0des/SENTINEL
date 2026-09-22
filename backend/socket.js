import { Server } from 'socket.io'

let ioInstance = null

function initSocket(server) {
  ioInstance = new Server(server, { cors: { origin: '*' } })

  ioInstance.on('connection', (socket) => {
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