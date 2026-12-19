import { io } from 'socket.io-client'
import { SOCKET_URL } from './config.js'

const socket = io(SOCKET_URL, { withCredentials: true })

export default socket