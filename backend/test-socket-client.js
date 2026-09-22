import { io } from 'socket.io-client'

const socket = io('http://localhost:4000')

socket.on('connect', () => {
  console.log('Connected to server! Socket ID:', socket.id)
})

socket.on('connect_error', (err) => {
  console.log('Connection error:', err.message)
})

socket.on('disconnect', () => {
  console.log('Disconnected from server.')
})

setTimeout(() => {
  console.log('Test finished, exiting.')
  process.exit(0)
}, 3000)