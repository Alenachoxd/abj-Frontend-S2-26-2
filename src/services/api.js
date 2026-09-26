// Punto único de acceso a la API. Hoy responde con el servidor simulado; en las
// siguientes entregas cada función hará el fetch real al endpoint indicado,
// sin cambiar los componentes que la usan.

import tablero from '../data/mockTablero.json'
import usuarios from '../data/mockUsuarios.json'
import * as servidor from './servidorSimulado.js'

// Jugador autenticado en la partida (en el backend real sale del JWT)
let jugadorId = null

// Error con la misma forma que una respuesta 4xx/5xx: { status, error, message }
export class ErrorApi extends Error {
  constructor(status, body) {
    super(body.message)
    this.status = status
    this.error = body.error
  }
}

// Devuelve una promesa, como lo hará fetch con el backend real, y convierte los
// errores del servidor en ErrorApi
const llamar = fn => new Promise((resolve, reject) => {
  try {
    resolve(fn())
  } catch (e) {
    if (e instanceof servidor.ErrorProtocolo) reject(new ErrorApi(e.status, e.body))
    else reject(new ErrorApi(500, { error: 'ERROR_INTERNO', message: 'Error inesperado del servidor.' }))
  }
})

// GET /api/tablero
export const obtenerTablero = () => llamar(() => tablero)

// POST /api/salas/{id}/iniciar (la sala de prueba tiene a todos los usuarios mock;
// los rivales se muestran con nombres genéricos: Jugador 1, Jugador 2, ...)
export const iniciarPartidaSimulada = () => llamar(() => {
  const [yo, ...rivales] = usuarios
  const sala = [yo, ...rivales.map((u, i) => ({ ...u, nombre_usuario: `Jugador ${i + 1}` }))]
  const respuesta = servidor.iniciarPartida(sala)
  jugadorId = respuesta.estado.privado.jugador_id
  return respuesta
})

// GET /api/partidas/{id}/estado
export const obtenerEstado = () => llamar(() => servidor.obtenerEstado(jugadorId))

// POST /api/partidas/{id}/acciones/...
export const robarCartas = body => llamar(() => servidor.robarCartas(jugadorId, body))
export const construirRuta = body => llamar(() => servidor.construirRuta(jugadorId, body))
export const construirPuente = body => llamar(() => servidor.construirPuente(jugadorId, body))
export const confirmarPuente = body => llamar(() => servidor.confirmarPuente(jugadorId, body))
export const comprarPermiso = body => llamar(() => servidor.comprarPermiso(jugadorId, body))

// POST /api/partidas/{id}/abandonar
export const abandonarPartida = () => llamar(() => servidor.abandonarPartida(jugadorId))

// Herramientas de la simulación (no existen en el backend real)
export const simularConstruccionRival = () => llamar(() => servidor.simularConstruccionRival())
