// Punto único de acceso a la API. Hoy responde con el servidor simulado; en las
// siguientes entregas cada función hará el fetch real al endpoint indicado,
// sin cambiar los componentes que la usan.

import tablero from '../data/mockTablero.json'
import usuarios from '../data/mockUsuarios.json'
import salas from '../data/mockSalas.json'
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

// Mientras no exista el backend las salas viven en memoria: se parte de las del mock
// y las que se crean o se eliminan se van agregando y sacando de esta lista.
const listaSalas = salas.map(sala => ({ ...sala, jugadores: [...sala.jugadores] }))
let ultimoId = 100

// Busca la sala o lanza el 404 del protocolo
const buscarSala = salaId => {
  const sala = listaSalas.find(s => s.sala_id === Number(salaId))
  if (!sala) throw new servidor.ErrorProtocolo(404, { error: 'RECURSO_NO_ENCONTRADO', message: 'La sala no existe.' })
  return sala
}

// GET /api/salas (solo las salas públicas que están esperando jugadores)
export const obtenerSalasPublicas = () => llamar(() => listaSalas.filter(s => !s.es_privada))

// GET /api/salas/{id}
export const obtenerSala = salaId => llamar(() => buscarSala(salaId))

// Un jugador no puede estar en dos salas a la vez
const salaDelJugador = nombreUsuario =>
  listaSalas.find(s => s.jugadores.some(j => j.nombre_usuario === nombreUsuario)) || null

// GET /api/usuarios/{usuario}/sala (en qué sala o partida está el jugador, o null)
export const obtenerSalaDelUsuario = nombreUsuario => llamar(() => salaDelJugador(nombreUsuario))

// POST /api/salas (mientras no exista el backend, la sala se arma en el cliente)
export const crearSala = datos => llamar(() => {
  if (salaDelJugador(datos.dueno)) {
    throw new servidor.ErrorProtocolo(409, { error: 'YA_ESTA_EN_UNA_SALA', message: 'Ya estás en otra sala.' })
  }

  ultimoId = ultimoId + 1
  const sala = {
    sala_id: ultimoId,
    nombre: datos.nombre,
    dueno: datos.dueno,
    es_privada: datos.es_privada,
    codigo_invitacion: datos.es_privada ? 'EU-7K2P' : null,
    max_jugadores: datos.max_jugadores,
    estado: 'en_espera',
    jugadores: [{ nombre_usuario: datos.dueno, listo: true }]
  }
  listaSalas.push(sala)
  return sala
})

// POST /api/salas/{id}/iniciar (hacen falta al menos 2 jugadores y que todos estén listos)
export const iniciarSala = salaId => llamar(() => {
  const sala = buscarSala(salaId)

  if (sala.jugadores.length < 2) {
    throw new servidor.ErrorProtocolo(409, { error: 'JUGADORES_INSUFICIENTES', message: 'No hay suficientes jugadores: se necesitan al menos 2 para empezar.' })
  }

  const faltan = sala.jugadores.filter(j => !j.listo)
  if (faltan.length > 0) {
    const nombres = faltan.map(j => '@' + j.nombre_usuario).join(', ')
    throw new servidor.ErrorProtocolo(409, { error: 'JUGADORES_NO_LISTOS', message: 'Todavía no están listos: ' + nombres + '.' })
  }

  sala.estado = 'en_curso'
  return sala
})

// DELETE /api/salas/{id} (solo el dueño puede eliminarla)
export const eliminarSala = salaId => llamar(() => {
  const sala = buscarSala(salaId)
  listaSalas.splice(listaSalas.indexOf(sala), 1)
  return { mensaje: 'La sala fue eliminada.' }
})

// POST /api/salas/{id}/unirse
export const unirseASala = (salaId, nombreUsuario) => llamar(() => {
  const sala = buscarSala(salaId)
  const yaEsta = sala.jugadores.some(j => j.nombre_usuario === nombreUsuario)

  if (!yaEsta) {
    if (salaDelJugador(nombreUsuario)) {
      throw new servidor.ErrorProtocolo(409, { error: 'YA_ESTA_EN_UNA_SALA', message: 'Ya estás en otra sala.' })
    }
    if (sala.jugadores.length >= sala.max_jugadores) {
      throw new servidor.ErrorProtocolo(409, { error: 'SALA_LLENA', message: 'La sala ya está completa.' })
    }
    sala.jugadores.push({ nombre_usuario: nombreUsuario, listo: false })
  }
  return sala
})

// POST /api/salas/{id}/listo
export const marcarListo = (salaId, nombreUsuario, listo) => llamar(() => {
  const sala = buscarSala(salaId)
  const jugador = sala.jugadores.find(j => j.nombre_usuario === nombreUsuario)
  if (jugador) jugador.listo = listo
  return sala
})

// DELETE /api/salas/{id}/jugadores/{usuario}
export const salirDeSala = (salaId, nombreUsuario) => llamar(() => {
  const sala = buscarSala(salaId)
  sala.jugadores = sala.jugadores.filter(j => j.nombre_usuario !== nombreUsuario)
  return sala
})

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
