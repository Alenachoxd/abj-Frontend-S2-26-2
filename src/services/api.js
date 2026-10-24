// Punto único de acceso a la API. Usuarios, salas, partidas y tablero se piden por HTTP
// al backend de Koa; las jugadas todavía las resuelve el servidor simulado, hasta que el
// backend implemente las reglas del juego.

import disenoTablero from '../data/disenoTablero.json'
import * as servidor from './servidorSimulado.js'

const URL_API = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

// Usuario con sesión iniciada. Mientras no exista JWT (Entrega 4), su id viaja en el
// header X-Usuario-Id para que el servidor sepa quién hace cada acción.
let usuarioSesion = null
export const fijarSesion = usuario => { usuarioSesion = usuario }

// Jugador autenticado en la partida simulada
let jugadorId = null

// Error con la misma forma que una respuesta 4xx/5xx: { status, error, message }
export class ErrorApi extends Error {
  constructor(status, body) {
    super(body.message)
    this.status = status
    this.error = body.error
  }
}

// Hace la petición al backend y convierte las respuestas de error en ErrorApi
const pedir = async (metodo, ruta, body) => {
  const headers = { 'Content-Type': 'application/json' }
  if (usuarioSesion) headers['X-Usuario-Id'] = String(usuarioSesion.id)

  let respuesta
  try {
    respuesta = await fetch(URL_API + ruta, {
      method: metodo,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body)
    })
  } catch {
    throw new ErrorApi(0, { error: 'SIN_CONEXION', message: 'No pudimos conectar con el servidor. Intenta de nuevo más tarde.' })
  }

  const datos = await respuesta.json().catch(() => null)
  if (!respuesta.ok) {
    throw new ErrorApi(respuesta.status, datos || { error: 'ERROR_INTERNO', message: 'Error inesperado del servidor.' })
  }
  return datos
}

// --- Usuarios ---

// POST /api/auth/registro
export const registrarUsuario = async datos => (await pedir('POST', '/auth/registro', datos)).usuario

// POST /api/auth/login
export const iniciarSesion = async (identificador, password) =>
  (await pedir('POST', '/auth/login', { identificador, password })).usuario

// GET /api/usuarios/{usuario}/sala (en qué sala o partida está el jugador, o null)
export const obtenerSalaDelUsuario = async nombreUsuario =>
  (await pedir('GET', `/usuarios/${encodeURIComponent(nombreUsuario)}/sala`)).sala

// --- Tablero ---

// GET /api/tablero. El servidor entrega las ciudades y rutas del juego; acá se les suma
// cómo se dibujan (código, posición de la etiqueta y trazado), que es solo visual.
export const obtenerTablero = async () => {
  const tablero = await pedir('GET', '/tablero')
  const diseno = (lista, id) => lista.find(d => d.id === id)
  return {
    ...tablero,
    ciudades: tablero.ciudades.map(c => ({ ...c, ...diseno(disenoTablero.ciudades, c.id) })),
    rutas: tablero.rutas.map(r => ({ ...r, ...diseno(disenoTablero.rutas, r.id) }))
  }
}

// --- Salas ---

// GET /api/salas (las salas públicas que esperan jugadores o están en juego)
export const obtenerSalasPublicas = () => pedir('GET', '/salas')

// GET /api/salas/{id}
export const obtenerSala = salaId => pedir('GET', `/salas/${salaId}`)

// GET /api/salas/codigo/{codigo} (para entrar a una sala privada)
export const obtenerSalaPorCodigo = codigo => pedir('GET', `/salas/codigo/${encodeURIComponent(codigo.trim())}`)

// POST /api/salas
export const crearSala = datos => pedir('POST', '/salas', datos)

// POST /api/salas/{id}/iniciar (hacen falta al menos 2 jugadores y que todos estén listos).
// Crea la partida: la sala devuelta trae su partida_id.
export const iniciarSala = salaId => pedir('POST', `/salas/${salaId}/iniciar`)

// DELETE /api/salas/{id} (solo el dueño puede eliminarla)
export const eliminarSala = salaId => pedir('DELETE', `/salas/${salaId}`)

// POST /api/salas/{id}/unirse (las salas privadas exigen el código de invitación)
export const unirseASala = (salaId, codigo) => pedir('POST', `/salas/${salaId}/unirse`, codigo ? { codigo } : {})

// PATCH /api/salas/{id}/listo
export const marcarListo = (salaId, listo) => pedir('PATCH', `/salas/${salaId}/listo`, { listo })

// DELETE /api/salas/{id}/jugadores/{usuario} (salir de la sala o, si eres el dueño, expulsar)
export const salirDeSala = (salaId, nombreUsuario) =>
  pedir('DELETE', `/salas/${salaId}/jugadores/${encodeURIComponent(nombreUsuario)}`)

// --- Partidas ---

// POST /api/partidas/{id}/abandonar
export const abandonarPartida = partidaId => pedir('POST', `/partidas/${partidaId}/abandonar`)

// --- Juego (simulado) ---

// Devuelve una promesa, como lo hará fetch con el backend real, y convierte los
// errores del servidor simulado en ErrorApi
const llamar = fn => new Promise((resolve, reject) => {
  try {
    resolve(fn())
  } catch (e) {
    if (e instanceof servidor.ErrorProtocolo) reject(new ErrorApi(e.status, e.body))
    else reject(new ErrorApi(500, { error: 'ERROR_INTERNO', message: 'Error inesperado del servidor.' }))
  }
})

// La partida de prueba es el jugador con sesión iniciada contra 4 rivales genéricos
// (Jugador 1, Jugador 2, ...)
export const iniciarPartidaSimulada = () => llamar(() => {
  const yo = usuarioSesion || { id: 0, nombre_usuario: 'Tú' }
  const rivales = [1, 2, 3, 4].map(i => ({ id: -i, nombre_usuario: `Jugador ${i}` }))
  const respuesta = servidor.iniciarPartida([yo, ...rivales])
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

// Abandono dentro de la simulación (el abandono real es abandonarPartida)
export const abandonarPartidaSimulada = () => llamar(() => servidor.abandonarPartida(jugadorId))

// Herramientas de la simulación (no existen en el backend real)
export const simularConstruccionRival = () => llamar(() => servidor.simularConstruccionRival())
