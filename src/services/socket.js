// Cliente Socket.io para recibir actualizaciones en tiempo real de salas y partidas.
import { io } from 'socket.io-client';
import { obtenerToken } from './sesion.js';

const URL_API = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const URL_SERVIDOR = URL_API.replace(/\/api\/?$/, '');

let socket = null;

// Devuelve el socket de la sesión, creándolo si hace falta. Sin sesión se conecta como
// anónimo, lo que solo sirve para el listado de salas (canal lobby). Si la sesión cambia,
// se reconecta con el token nuevo.
// Se llama cada vez que una vista se suscribe a un canal, así que no debe abrir una
// conexión nueva si ya hay una conectándose: volver a llamar connect() en ese momento
// manda un segundo CONNECT al servidor, que corta el transporte y se pierden eventos.
export function conectarSocket() {
  const token = obtenerToken();

  if (socket && (socket.auth?.token ?? null) !== token) {
    socket.disconnect();
    socket = null;
  }

  if (!socket) {
    socket = io(URL_SERVIDOR, { auth: token ? { token } : {} });
  } else if (!socket.active) {
    socket.connect();
  }

  return socket;
}

export function desconectarSocket() {
  if (!socket) return;
  socket.disconnect();
  socket = null;
}
