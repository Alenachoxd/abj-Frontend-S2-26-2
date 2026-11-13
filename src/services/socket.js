// Cliente Socket.io para recibir actualizaciones en tiempo real de salas y partidas.
import { io } from 'socket.io-client'
import { obtenerTokenSesion } from './api.js'

const URL_API = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
const URL_SERVIDOR = URL_API.replace(/\/api\/?$/, '')

let socket = null

export function conectarSocket() {
  const token = obtenerTokenSesion()
  if (!token) return null

  if (socket && socket.auth?.token !== token) {
    socket.disconnect()
    socket = null
  }

  if (!socket) {
    socket = io(URL_SERVIDOR, { auth: { token } })
  } else if (!socket.connected) {
    socket.auth = { token }
    socket.connect()
  }

  return socket
}

export function desconectarSocket() {
  if (!socket) return
  socket.disconnect()
  socket = null
}
