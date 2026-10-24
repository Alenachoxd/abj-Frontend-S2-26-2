// Punto único de acceso a la API. Respeta la separación arquitectónica estricta
// entre la entidad Sala (/api/salas) y la entidad Partida (/api/partidas).
// Si VITE_API_URL está definida realiza fetch al backend real; de lo contrario,
// ejecuta el servidor simulado manteniendo idénticos contratos JSON.

import tablero from '../data/mockTablero.json'
import usuarios from '../data/mockUsuarios.json'
import salas from '../data/mockSalas.json'
import * as servidor from './servidorSimulado.js'

const BASE_URL = import.meta.env.VITE_API_URL || ''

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

// Cliente HTTP unificado: usa fetch hacia BASE_URL si está configurado o el simulador local
const peticion = async (metodo, ruta, body, respaldoSimulado) => {
  if (!BASE_URL) {
    return llamar(respaldoSimulado)
  }

  const opciones = {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    ...(body !== undefined && { body: JSON.stringify(body) })
  }

  const respuesta = await fetch(`${BASE_URL}${ruta}`, opciones)
  const datos = await respuesta.json().catch(() => ({}))

  if (!respuesta.ok) {
    throw new ErrorApi(respuesta.status, {
      error: datos.error || 'ERROR_HTTP',
      message: datos.message || 'Error en la comunicación con el servidor.'
    })
  }

  return datos
}

// Normaliza llamadas a acciones de partida como (partidaId, body) o (body)
const resolverArgumentosAccion = (partidaIdOBody, bodyOpcional) => {
  if (bodyOpcional !== undefined) {
    return { partidaId: partidaIdOBody, body: bodyOpcional }
  }
  if (partidaIdOBody && typeof partidaIdOBody === 'object') {
    return { partidaId: 'actual', body: partidaIdOBody }
  }
  return { partidaId: partidaIdOBody ?? 'actual', body: {} }
}

// GET /api/tablero
export const obtenerTablero = () =>
  peticion('GET', '/api/tablero', undefined, () => tablero)

// ============================================================================
// 1. ENTIDAD SALA (Lobby / Sala de Espera) — /api/salas
// ============================================================================

// Mientras no exista el backend las salas viven en memoria: se parte de las del mock
// y las que se crean o se eliminan se van agregando y sacando de esta lista.
const listaSalas = salas.map(sala => ({
  ...sala,
  partida_id: sala.estado === 'en_curso' ? (sala.partida_id ?? 17) : null,
  jugadores: [...sala.jugadores]
}))
let ultimoId = 100

// Busca la sala o lanza el 404 del protocolo
const buscarSala = salaId => {
  const sala = listaSalas.find(s => s.sala_id === Number(salaId))
  if (!sala) throw new servidor.ErrorProtocolo(404, 'RECURSO_NO_ENCONTRADO', 'La sala no existe.')
  return sala
}

// Un jugador no puede estar en dos salas activas a la vez
const salaDelJugador = nombreUsuario =>
  listaSalas.find(
    s => s.estado !== 'cerrada' && s.jugadores.some(j => j.nombre_usuario === nombreUsuario)
  ) || null

// GET /api/salas (listar salas disponibles en el lobby)
export const obtenerSalasPublicas = () =>
  peticion('GET', '/api/salas', undefined, () =>
    listaSalas.filter(s => !s.es_privada && s.estado !== 'cerrada')
  )

export const obtenerSalas = obtenerSalasPublicas

// GET /api/salas/:id
export const obtenerSala = salaId =>
  peticion('GET', `/api/salas/${salaId}`, undefined, () => buscarSala(salaId))

// GET /api/usuarios/:usuario/sala (en qué sala o partida está el jugador, o null)
export const obtenerSalaDelUsuario = nombreUsuario =>
  peticion('GET', `/api/usuarios/${nombreUsuario}/sala`, undefined, () =>
    salaDelJugador(nombreUsuario)
  )

// POST /api/salas (crear nueva sala de espera)
export const crearSala = datos =>
  peticion('POST', '/api/salas', datos, () => {
    if (salaDelJugador(datos.dueno)) {
      throw new servidor.ErrorProtocolo(409, 'YA_ESTA_EN_UNA_SALA', 'Ya estás en otra sala.')
    }

    ultimoId = ultimoId + 1
    const sala = {
      sala_id: ultimoId,
      nombre: datos.nombre,
      dueno: datos.dueno,
      es_privada: Boolean(datos.es_privada),
      codigo_invitacion: datos.es_privada ? 'EU-7K2P' : null,
      max_jugadores: Number(datos.max_jugadores),
      estado: 'en_espera',
      partida_id: null,
      jugadores: [{ nombre_usuario: datos.dueno, listo: true }]
    }
    listaSalas.push(sala)
    return sala
  })

// POST /api/salas/:id/unirse (unirse a una sala de espera)
export const unirseASala = (salaId, nombreUsuario) =>
  peticion('POST', `/api/salas/${salaId}/unirse`, { nombre_usuario: nombreUsuario }, () => {
    const sala = buscarSala(salaId)
    const yaEsta = sala.jugadores.some(j => j.nombre_usuario === nombreUsuario)

    if (!yaEsta) {
      if (salaDelJugador(nombreUsuario)) {
        throw new servidor.ErrorProtocolo(409, 'YA_ESTA_EN_UNA_SALA', 'Ya estás en otra sala.')
      }
      if (sala.jugadores.length >= sala.max_jugadores) {
        throw new servidor.ErrorProtocolo(409, 'SALA_LLENA', 'La sala ya está completa.')
      }
      sala.jugadores.push({ nombre_usuario: nombreUsuario, listo: false })
    }
    return sala
  })

// POST /api/salas/:id/listo
export const marcarListo = (salaId, nombreUsuario, listo) =>
  peticion('POST', `/api/salas/${salaId}/listo`, { nombre_usuario: nombreUsuario, listo }, () => {
    const sala = buscarSala(salaId)
    const jugador = sala.jugadores.find(j => j.nombre_usuario === nombreUsuario)
    if (jugador) jugador.listo = listo
    return sala
  })

// DELETE /api/salas/:id/jugadores/:usuario
export const salirDeSala = (salaId, nombreUsuario) =>
  peticion('DELETE', `/api/salas/${salaId}/jugadores/${nombreUsuario}`, undefined, () => {
    const sala = buscarSala(salaId)
    sala.jugadores = sala.jugadores.filter(j => j.nombre_usuario !== nombreUsuario)
    return sala
  })

// DELETE /api/salas/:id (solo el dueño puede eliminarla)
export const eliminarSala = salaId =>
  peticion('DELETE', `/api/salas/${salaId}`, undefined, () => {
    const sala = buscarSala(salaId)
    listaSalas.splice(listaSalas.indexOf(sala), 1)
    return { mensaje: 'La sala fue eliminada.' }
  })

// POST /api/salas/:id/iniciar (inicia la partida desde la sala y retorna el partida_id generado)
export const iniciarSala = salaId =>
  peticion('POST', `/api/salas/${salaId}/iniciar`, {}, () => {
    const sala = buscarSala(salaId)

    if (sala.jugadores.length < 2) {
      throw new servidor.ErrorProtocolo(
        409,
        'JUGADORES_INSUFICIENTES',
        'No hay suficientes jugadores: se necesitan al menos 2 para empezar.'
      )
    }

    const faltan = sala.jugadores.filter(j => !j.listo)
    if (faltan.length > 0) {
      const nombres = faltan.map(j => '@' + j.nombre_usuario).join(', ')
      throw new servidor.ErrorProtocolo(
        409,
        'JUGADORES_NO_LISTOS',
        'Todavía no están listos: ' + nombres + '.'
      )
    }

    const participantes = sala.jugadores.map((j, i) => ({
      id: i + 1,
      nombre_usuario: j.nombre_usuario
    }))

    const partida = servidor.iniciarPartida(participantes)
    jugadorId = partida.estado.privado.jugador_id
    sala.estado = 'en_curso'
    sala.partida_id = partida.partida_id

    return {
      partida_id: partida.partida_id,
      sala_id: sala.sala_id,
      estado: partida.estado
    }
  })

// Inicializador de respaldo para la vista de prueba rápida (/juego sin sala previa)
export const iniciarPartidaSimulada = (partidaIdForzado = null) =>
  llamar(() => {
    const [yo, ...rivales] = usuarios
    const participantes = [yo, ...rivales.map((u, i) => ({ ...u, nombre_usuario: `Jugador ${i + 1}` }))]
    const respuesta = servidor.iniciarPartida(participantes, partidaIdForzado)
    jugadorId = respuesta.estado.privado.jugador_id
    return respuesta
  })

// ============================================================================
// 2. ENTIDAD PARTIDA (Juego Activo en Tablero) — /api/partidas
// ============================================================================

// GET /api/partidas/:id (consultar estado del juego activo)
export const obtenerEstado = (partidaId = 'actual') =>
  peticion('GET', `/api/partidas/${partidaId}`, undefined, () => {
    if (!servidor.hayPartidaActiva()) {
      const [yo, ...rivales] = usuarios
      const participantes = [yo, ...rivales.map((u, i) => ({ ...u, nombre_usuario: `Jugador ${i + 1}` }))]
      const idInicial = partidaId !== 'actual' ? partidaId : null
      const inicio = servidor.iniciarPartida(participantes, idInicial)
      jugadorId = inicio.estado.privado.jugador_id
      return inicio.estado
    }
    return servidor.obtenerEstado(jugadorId, partidaId !== 'actual' ? partidaId : null)
  })

export const obtenerPartida = obtenerEstado

// POST /api/partidas/:id/acciones/robar-cartas
export const robarCartas = (partidaIdOBody, bodyOpcional) => {
  const { partidaId, body } = resolverArgumentosAccion(partidaIdOBody, bodyOpcional)
  return peticion('POST', `/api/partidas/${partidaId}/acciones/robar-cartas`, body, () =>
    servidor.robarCartas(jugadorId, body)
  )
}

// POST /api/partidas/:id/acciones/construir-ruta
export const construirRuta = (partidaIdOBody, bodyOpcional) => {
  const { partidaId, body } = resolverArgumentosAccion(partidaIdOBody, bodyOpcional)
  return peticion('POST', `/api/partidas/${partidaId}/acciones/construir-ruta`, body, () =>
    servidor.construirRuta(jugadorId, body)
  )
}

// POST /api/partidas/:id/acciones/construir-puente
export const construirPuente = (partidaIdOBody, bodyOpcional) => {
  const { partidaId, body } = resolverArgumentosAccion(partidaIdOBody, bodyOpcional)
  return peticion('POST', `/api/partidas/${partidaId}/acciones/construir-puente`, body, () =>
    servidor.construirPuente(jugadorId, body)
  )
}

// POST /api/partidas/:id/acciones/confirmar-puente
export const confirmarPuente = (partidaIdOBody, bodyOpcional) => {
  const { partidaId, body } = resolverArgumentosAccion(partidaIdOBody, bodyOpcional)
  return peticion('POST', `/api/partidas/${partidaId}/acciones/confirmar-puente`, body, () =>
    servidor.confirmarPuente(jugadorId, body)
  )
}

// POST /api/partidas/:id/acciones/comprar-permiso
export const comprarPermiso = (partidaIdOBody, bodyOpcional) => {
  const { partidaId, body } = resolverArgumentosAccion(partidaIdOBody, bodyOpcional)
  return peticion('POST', `/api/partidas/${partidaId}/acciones/comprar-permiso`, body, () =>
    servidor.comprarPermiso(jugadorId, body)
  )
}

// POST /api/partidas/:id/turno/finalizar
export const finalizarTurno = (partidaId = 'actual') =>
  peticion('POST', `/api/partidas/${partidaId}/turno/finalizar`, {}, () =>
    servidor.finalizarTurno(jugadorId)
  )

// POST /api/partidas/:id/abandonar (retorna el EstadoPartida actualizado)
export const abandonarPartida = (partidaId = 'actual') =>
  peticion('POST', `/api/partidas/${partidaId}/abandonar`, {}, () => {
    const respuesta = servidor.abandonarPartida(jugadorId)
    const idBuscado = Number(partidaId) || respuesta.estado?.partida_id
    const salaAsociada = listaSalas.find(
      s => s.partida_id === idBuscado || s.estado === 'en_curso'
    )
    if (salaAsociada) {
      salaAsociada.estado = 'cerrada'
    }
    return respuesta
  })

// Herramientas de la simulación (no existen en el backend real)
export const simularConstruccionRival = () =>
  llamar(() => servidor.simularConstruccionRival())
