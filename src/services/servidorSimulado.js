// Servidor simulado de Conecta Europa.
// Implementa en memoria las reglas de la propuesta (Entrega 1, sección 2) y responde
// con los mismos contratos JSON del protocolo del README. Mantiene un estado interno
// (mazo, descarte, manos de todos los jugadores) que nunca se envía completo al cliente:
// cada respuesta usa vistaEstado(), que arma el EstadoPartida desde la perspectiva
// del jugador, igual que lo haría el backend real.

import tablero from '../data/mockTablero.json'
import desafiosDisponibles from '../data/mockDesafios.json'
import coloresJugador from '../data/coloresJugador.json'

export const COLORES_CARTA = ['morado', 'azul', 'naranja', 'blanco', 'verde', 'amarillo', 'negro', 'rojo']
const CARTAS_POR_COLOR = 12
const COMODINES = 14
const CARRETERAS_INICIALES = 45
const CARTAS_INICIALES = 4
const PERMISOS_MAXIMOS = 3
const PUNTOS_POR_PERMISO = 4
const BONO_RUTA_MAS_LARGA = 10
const UMBRAL_RONDA_FINAL = 2
const ENTRADAS_BITACORA = 40
const CARTAS_DESCARTE_VISIBLES = 6

// Colores de jugador; cada uno tiene su pila de fichas en el diseño
const COLORES_JUGADOR = coloresJugador.map(c => c.hex)

// --- Errores con el formato del protocolo ---
export class ErrorProtocolo extends Error {
  constructor(status, error, message) {
    super(message)
    this.status = status
    this.body = { error, message }
  }
}
const fallar = (status, error, message) => { throw new ErrorProtocolo(status, error, message) }

// --- Utilidades ---
const barajar = cartas => {
  const a = [...cartas]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const manoVacia = () => Object.fromEntries([...COLORES_CARTA, 'comodin'].map(c => [c, 0]))
const sumar = pago => Object.values(pago).reduce((s, n) => s + n, 0)
const ciudad = id => tablero.ciudades.find(c => c.id === id)
const nombreRuta = r => `${ciudad(r.ciudad_a_id).nombre} – ${ciudad(r.ciudad_b_id).nombre}`
const puntosDeRuta = r => tablero.puntos_por_longitud[r.longitud] ?? 0

// Estado interno de la única partida simulada
let p = null

export const hayPartidaActiva = () => p !== null

const jugador = id => p.jugadores.find(j => j.jugador_id === id)
const registrar = (jugadorId, tipo_accion, descripcion) => {
  p.bitacora.push({ numero_turno: p.turno.numero, jugador_id: jugadorId, tipo_accion, descripcion })
}

// Saca una carta del mazo; si se acaba, baraja el descarte (regla 2.3)
const sacarDelMazo = () => {
  if (p.mazo.length === 0 && p.descarte.length > 0) {
    p.mazo = barajar(p.descarte)
    p.descarte = []
  }
  return p.mazo.pop() ?? null
}

// Repone las cartas visibles hasta 5 (o las que queden en mazo y descarte)
const reponerVisibles = () => {
  while (p.visibles.length < 5) {
    const c = sacarDelMazo()
    if (c === null) break
    p.visibles.push(c)
  }
}

// --- Grafo de rutas: desafíos y ruta más larga ---
const rutasDeJugador = (jugadorId, incluirPermisos) => {
  const ids = p.rutas_reclamadas.filter(r => r.jugador_id === jugadorId).map(r => r.ruta_id)
  if (incluirPermisos) ids.push(...p.permisos_circulacion.filter(x => x.jugador_id === jugadorId).map(x => x.ruta_id))
  return ids.map(id => tablero.rutas.find(r => r.id === id))
}

const estanConectadas = (rutas, a, b) => {
  const visitadas = new Set([a])
  const pila = [a]
  while (pila.length) {
    const u = pila.pop()
    if (u === b) return true
    for (const r of rutas) {
      const v = r.ciudad_a_id === u ? r.ciudad_b_id : r.ciudad_b_id === u ? r.ciudad_a_id : null
      if (v !== null && !visitadas.has(v)) { visitadas.add(v); pila.push(v) }
    }
  }
  return false
}

// Camino continuo más largo sin repetir rutas (los permisos no cuentan, regla 2.7)
const rutaMasLarga = jugadorId => {
  const rutas = rutasDeJugador(jugadorId, false)
  let mejor = 0
  const dfs = (u, usadas, largo) => {
    mejor = Math.max(mejor, largo)
    rutas.forEach((r, i) => {
      if (usadas.has(i)) return
      const v = r.ciudad_a_id === u ? r.ciudad_b_id : r.ciudad_b_id === u ? r.ciudad_a_id : null
      if (v === null) return
      usadas.add(i)
      dfs(v, usadas, largo + r.longitud)
      usadas.delete(i)
    })
  }
  const ciudades = new Set(rutas.flatMap(r => [r.ciudad_a_id, r.ciudad_b_id]))
  for (const c of ciudades) dfs(c, new Set(), 0)
  return mejor
}

// Recalcula los desafíos del jugador; devuelve los que se completaron recién
const actualizarDesafios = jugadorId => {
  const j = jugador(jugadorId)
  const rutas = rutasDeJugador(jugadorId, true)
  const nuevos = []
  for (const d of j.desafios) {
    if (!d.completado && estanConectadas(rutas, d.ciudad_a_id, d.ciudad_b_id)) {
      d.completado = true
      nuevos.push(d.desafio_id)
      if (d.tipo === 'largo' && !j.tiene_mejora_desafio_largo) {
        j.tiene_mejora_desafio_largo = true
        registrar(jugadorId, 'mejora_desafio_largo', `${j.nombre_usuario} completó su desafío largo: ahora roba 3 cartas del mazo`)
      }
    }
  }
  return nuevos
}

// --- Validaciones comunes ---
const validarTurno = jugadorId => {
  if (!p) fallar(404, 'RECURSO_NO_ENCONTRADO', 'No hay una partida en curso.')
  if (p.estado !== 'en_curso') fallar(409, 'PARTIDA_FINALIZADA', 'La partida ya terminó.')
  if (p.turno.jugador_id !== jugadorId) fallar(403, 'NO_ES_TU_TURNO', 'No es tu turno.')
}

const validarSinPendiente = () => {
  if (p.accion_pendiente) fallar(409, 'ACCION_PENDIENTE', 'Primero confirma o rechaza el sobrecosto del puente.')
}

const validarPago = (pago, colorPermitido, longitud) => {
  if (!pago || typeof pago !== 'object') fallar(400, 'VALIDACION_FALLIDA', 'Falta el campo cartas_a_pagar.')
  for (const [color, n] of Object.entries(pago)) {
    if (!Number.isInteger(n) || n < 0) fallar(400, 'VALIDACION_FALLIDA', 'Las cantidades a pagar deben ser enteros positivos.')
    if (n > 0 && color !== 'comodin' && color !== colorPermitido) {
      fallar(422, 'PAGO_INVALIDO', `Solo puedes pagar con cartas ${colorPermitido} y comodines.`)
    }
  }
  if (sumar(pago) !== longitud) fallar(422, 'PAGO_INVALIDO', `Debes pagar exactamente ${longitud} cartas.`)
}

// Color único de un pago en ruta o puente gris (null si son solo comodines)
const colorDelPago = pago => {
  const colores = Object.entries(pago).filter(([c, n]) => n > 0 && c !== 'comodin').map(([c]) => c)
  if (colores.length > 1) fallar(422, 'PAGO_INVALIDO', 'Todas las cartas deben ser del mismo color (más comodines).')
  return colores[0] ?? null
}

const tieneCartas = (j, pago) => Object.entries(pago).every(([c, n]) => (j.mano[c] ?? 0) >= n)

const cobrar = (j, pago) => {
  for (const [c, n] of Object.entries(pago)) {
    j.mano[c] -= n
    for (let i = 0; i < n; i++) p.descarte.push(c)
  }
}

const validarRutaLibre = (ruta_id, j) => {
  const ruta = tablero.rutas.find(r => r.id === ruta_id)
  if (!ruta) fallar(404, 'RECURSO_NO_ENCONTRADO', 'La ruta no existe.')
  if (p.rutas_reclamadas.some(r => r.ruta_id === ruta_id)) fallar(409, 'RUTA_OCUPADA', 'Esa ruta ya fue construida.')
  if (j.carreteras_restantes < ruta.longitud) {
    fallar(422, 'CARRETERAS_INSUFICIENTES', `Necesitas ${ruta.longitud} carreteras y te quedan ${j.carreteras_restantes}.`)
  }
  return ruta
}

const reclamarRuta = (j, ruta) => {
  p.rutas_reclamadas.push({ ruta_id: ruta.id, jugador_id: j.jugador_id })
  j.carreteras_restantes -= ruta.longitud
  const puntos = puntosDeRuta(ruta)
  j.puntaje += puntos
  return puntos
}

// --- Fin de turno, ronda final y fin de partida ---
const nuevoTurno = () => {
  p.turno = {
    numero: p.turno.numero + 1,
    jugador_id: p.jugador_local_id,
    // La partida de prueba no tiene límite de tiempo por turno
    expira_en: null
  }
}

const terminarTurno = jugadorId => {
  const j = jugador(jugadorId)
  if (p.es_ronda_final) {
    finalizarPartida()
    return
  }
  if (j.carreteras_restantes <= UMBRAL_RONDA_FINAL) {
    p.es_ronda_final = true
    registrar(jugadorId, 'inicio_ronda_final', `${j.nombre_usuario} quedó con ${j.carreteras_restantes} carreteras: comienza la ronda final`)
  }
  nuevoTurno()
}

const finalizarPartida = () => {
  const largos = Object.fromEntries(p.jugadores.map(j => [j.jugador_id, rutaMasLarga(j.jugador_id)]))
  const maximo = Math.max(...Object.values(largos))
  for (const j of p.jugadores) {
    const completados = j.desafios.filter(d => d.completado)
    const fallidos = j.desafios.filter(d => !d.completado)
    const desglose = {
      rutas: j.puntaje,
      desafios_completados: completados.reduce((s, d) => s + d.puntos, 0),
      desafios_fallidos: -fallidos.reduce((s, d) => s + d.puntos, 0),
      ruta_mas_larga: maximo > 0 && largos[j.jugador_id] === maximo ? BONO_RUTA_MAS_LARGA : 0,
      permisos_no_usados: (PERMISOS_MAXIMOS - j.permisos_usados) * PUNTOS_POR_PERMISO
    }
    desglose.total = Object.values(desglose).reduce((s, n) => s + n, 0)
    j.desglose = desglose
    j.longitud_ruta_mas_larga = largos[j.jugador_id]
  }
  // Desempate: más desafíos completados, menos permisos usados, menos cartas en mano (regla 2.10)
  const cartas = j => sumar(j.mano)
  const ranking = [...p.jugadores].sort((a, b) =>
    b.desglose.total - a.desglose.total ||
    b.desafios.filter(d => d.completado).length - a.desafios.filter(d => d.completado).length ||
    a.permisos_usados - b.permisos_usados ||
    cartas(a) - cartas(b)
  )
  ranking.forEach((j, i) => { j.posicion = i + 1 })
  p.estado = 'finalizada'
  p.ganador_jugador_id = ranking[0].jugador_id
  p.accion_pendiente = null
  registrar(ranking[0].jugador_id, 'partida_finalizada', `Fin de la partida. Ganó ${ranking[0].nombre_usuario} con ${ranking[0].desglose.total} puntos`)
}

// --- Vista del estado según el protocolo (README, sección 3) ---
const vistaEstado = jugadorId => {
  const finalizada = p.estado === 'finalizada'
  const yo = jugador(jugadorId) ?? p.jugadores[0]
  const manoPrivada = Object.fromEntries(Object.entries(yo.mano).filter(([, n]) => n > 0))
  const desafioPublico = ({ desafio_id, tipo, ciudad_a, ciudad_b, puntos, completado }) =>
    ({ desafio_id, tipo, ciudad_a, ciudad_b, puntos, completado })

  return {
    partida_id: p.partida_id,
    estado: p.estado,
    es_ronda_final: p.es_ronda_final,
    turno: { ...p.turno },
    cartas_visibles: [...p.visibles],
    cartas_en_mazo: p.mazo.length,
    cartas_en_descarte: p.descarte.length,
    descarte_superior: p.descarte.slice(-CARTAS_DESCARTE_VISIBLES),
    jugadores: p.jugadores.map(j => ({
      jugador_id: j.jugador_id,
      nombre_usuario: j.nombre_usuario,
      color_jugador: j.color_jugador,
      orden_turno: j.orden_turno,
      carreteras_restantes: j.carreteras_restantes,
      cantidad_cartas_mano: sumar(j.mano),
      permisos_usados: j.permisos_usados,
      tiene_mejora_desafio_largo: j.tiene_mejora_desafio_largo,
      ...(finalizada && j.desglose && {
        puntaje: j.puntaje,
        posicion: j.posicion,
        desglose: { ...j.desglose },
        longitud_ruta_mas_larga: j.longitud_ruta_mas_larga,
        desafios: j.desafios.map(desafioPublico)
      })
    })),
    rutas_reclamadas: p.rutas_reclamadas.map(r => ({ ...r })),
    permisos_circulacion: p.permisos_circulacion.map(x => ({ ...x })),
    bitacora: p.bitacora.slice(-ENTRADAS_BITACORA).map(b => ({ ...b })),
    ganador_jugador_id: p.ganador_jugador_id,
    privado: {
      jugador_id: yo.jugador_id,
      puntaje: yo.puntaje,
      mano: manoPrivada,
      desafios: yo.desafios.map(desafioPublico),
      accion_pendiente: p.accion_pendiente ? structuredClone(p.accion_pendiente) : null
    }
  }
}

const respuesta = (jugadorId, resultado) => ({ resultado, estado: vistaEstado(jugadorId) })

// =====================================================================
// Endpoints simulados. Reciben el jugador autenticado (lo que en el backend
// viene del JWT) y el cuerpo del request tal como lo define el protocolo.
// =====================================================================

// POST /api/salas/:id/iniciar — reparte cartas y desafíos y abre el primer turno
export function iniciarPartida(usuarios, partidaIdForzado = null) {
  const mazo = barajar([
    ...COLORES_CARTA.flatMap(c => Array(CARTAS_POR_COLOR).fill(c)),
    ...Array(COMODINES).fill('comodin')
  ])
  const largos = barajar(desafiosDisponibles.filter(d => d.tipo === 'largo'))
  const cortos = barajar(desafiosDisponibles.filter(d => d.tipo === 'corto'))

  p = {
    partida_id: partidaIdForzado ? Number(partidaIdForzado) : Math.floor(Math.random() * 900) + 100,
    estado: 'en_curso',
    es_ronda_final: false,
    mazo,
    descarte: [],
    visibles: [],
    jugadores: usuarios.map((u, i) => ({
      jugador_id: 40 + i + 1,
      usuario_id: u.id ?? (i + 1),
      nombre_usuario: u.nombre_usuario,
      color_jugador: COLORES_JUGADOR[i % COLORES_JUGADOR.length],
      orden_turno: i + 1,
      carreteras_restantes: CARRETERAS_INICIALES,
      mano: manoVacia(),
      permisos_usados: 0,
      tiene_mejora_desafio_largo: false,
      puntaje: 0,
      desafios: [largos.pop(), cortos.pop(), cortos.pop(), cortos.pop()].map(d => ({ ...d, completado: false }))
    })),
    rutas_reclamadas: [],
    permisos_circulacion: [],
    bitacora: [],
    accion_pendiente: null,
    ganador_jugador_id: null,
    turno: { numero: 0, jugador_id: null, expira_en: null }
  }
  p.jugador_local_id = p.jugadores[0].jugador_id

  for (const j of p.jugadores) {
    for (let i = 0; i < CARTAS_INICIALES; i++) j.mano[sacarDelMazo()] += 1
  }
  nuevoTurno()
  registrar(p.jugador_local_id, 'inicio_partida', `Comienza la partida con ${p.jugadores.length} jugadores`)
  reponerVisibles()

  return { partida_id: p.partida_id, estado: vistaEstado(p.jugador_local_id) }
}

// GET /api/partidas/:id
export function obtenerEstado(jugadorId, partidaId = null) {
  if (!p) fallar(404, 'RECURSO_NO_ENCONTRADO', 'No hay una partida en curso.')
  if (partidaId != null && Number.isFinite(Number(partidaId))) {
    p.partida_id = Number(partidaId)
  }
  return vistaEstado(jugadorId ?? p.jugador_local_id)
}

// POST /api/partidas/:id/acciones/robar-cartas
export function robarCartas(jugadorId, body) {
  validarTurno(jugadorId)
  validarSinPendiente()
  const j = jugador(jugadorId)
  const obtenidas = []

  if (body?.origen === 'mazo') {
    if (body.indices != null) fallar(422, 'SELECCION_CARTAS_INVALIDA', 'Al robar del mazo no se indican cartas visibles.')
    const cantidad = j.tiene_mejora_desafio_largo ? 3 : 2
    for (let i = 0; i < cantidad; i++) {
      const c = sacarDelMazo()
      if (c === null) break
      obtenidas.push(c)
    }
    if (obtenidas.length === 0) fallar(422, 'MAZO_AGOTADO', 'No quedan cartas en el mazo ni en el descarte. Elige otra acción.')
    registrar(jugadorId, 'robar_cartas', `${j.nombre_usuario} robó ${obtenidas.length} cartas del mazo`)
  } else if (body?.origen === 'visible') {
    const indices = body.indices
    if (!Array.isArray(indices) || indices.length === 0) fallar(400, 'VALIDACION_FALLIDA', 'Indica las cartas visibles que quieres tomar.')
    if (new Set(indices).size !== indices.length || indices.some(i => !Number.isInteger(i) || i < 0 || i >= p.visibles.length)) {
      fallar(422, 'SELECCION_CARTAS_INVALIDA', 'Las posiciones de las cartas no son válidas.')
    }
    const elegidas = indices.map(i => p.visibles[i])
    const hayComodin = elegidas.includes('comodin')
    const normalesDisponibles = p.visibles.filter(c => c !== 'comodin').length
    if (hayComodin && indices.length !== 1) {
      fallar(422, 'SELECCION_CARTAS_INVALIDA', 'Si tomas un comodín visible, es la única carta que puedes robar este turno.')
    }
    if (!hayComodin && indices.length !== Math.min(2, normalesDisponibles)) {
      fallar(422, 'SELECCION_CARTAS_INVALIDA', 'Debes tomar 2 cartas visibles que no sean comodín, o 1 comodín.')
    }
    p.visibles = p.visibles.filter((_, i) => !indices.includes(i))
    obtenidas.push(...elegidas)
    registrar(jugadorId, 'robar_cartas', `${j.nombre_usuario} tomó de las visibles: ${elegidas.join(', ')}`)
  } else {
    fallar(400, 'VALIDACION_FALLIDA', 'El origen debe ser "mazo" o "visible".')
  }

  for (const c of obtenidas) j.mano[c] += 1
  reponerVisibles()
  terminarTurno(jugadorId)
  return respuesta(jugadorId, { cartas_obtenidas: obtenidas })
}

// POST /api/partidas/:id/acciones/construir-ruta
export function construirRuta(jugadorId, body) {
  validarTurno(jugadorId)
  validarSinPendiente()
  const j = jugador(jugadorId)
  const ruta = validarRutaLibre(body?.ruta_id, j)
  if (ruta.es_puente) fallar(422, 'RUTA_ES_PUENTE', 'Esta ruta es un puente: usa la acción de construir puente.')

  const pago = body.cartas_a_pagar
  const color = ruta.color === 'gris' ? colorDelPago(pago ?? {}) : ruta.color
  validarPago(pago, color, ruta.longitud)
  if (!tieneCartas(j, pago)) fallar(422, 'CARTAS_INSUFICIENTES', 'No tienes suficientes cartas para pagar esta ruta.')

  cobrar(j, pago)
  const puntos = reclamarRuta(j, ruta)
  const nuevos = actualizarDesafios(jugadorId)
  registrar(jugadorId, 'construir_ruta', `${j.nombre_usuario} construyó ${nombreRuta(ruta)}`)
  terminarTurno(jugadorId)
  return respuesta(jugadorId, {
    ruta_id: ruta.id,
    puntos_obtenidos: puntos,
    carreteras_restantes: j.carreteras_restantes,
    desafios_completados_nuevos: nuevos
  })
}

// POST /api/partidas/:id/acciones/construir-puente (paso 1)
export function construirPuente(jugadorId, body) {
  validarTurno(jugadorId)
  validarSinPendiente()
  const j = jugador(jugadorId)
  const ruta = validarRutaLibre(body?.ruta_id, j)
  if (!ruta.es_puente) fallar(422, 'RUTA_NO_ES_PUENTE', 'Esta ruta no es un puente: usa la acción de construir ruta.')

  const color = body.color_declarado
  if (!COLORES_CARTA.includes(color) || (ruta.color !== 'gris' && color !== ruta.color)) {
    fallar(422, 'PAGO_INVALIDO', ruta.color === 'gris' ? 'Declara un color válido para el puente.' : `Este puente se construye con cartas ${ruta.color}.`)
  }
  const pago = body.cartas_a_pagar
  validarPago(pago, color, ruta.longitud)
  if (!tieneCartas(j, pago)) fallar(422, 'CARTAS_INSUFICIENTES', 'No tienes suficientes cartas para el pago base del puente.')

  // Se revelan hasta 3 cartas del mazo; cada coincidencia agrega una carta al costo
  const reveladas = []
  for (let i = 0; i < 3; i++) {
    const c = sacarDelMazo()
    if (c === null) break
    reveladas.push(c)
  }
  p.descarte.push(...reveladas)
  const costoAdicional = reveladas.filter(c => c === color || c === 'comodin').length

  if (costoAdicional === 0) {
    cobrar(j, pago)
    const puntos = reclamarRuta(j, ruta)
    const nuevos = actualizarDesafios(jugadorId)
    registrar(jugadorId, 'construir_puente', `${j.nombre_usuario} construyó el puente ${nombreRuta(ruta)} sin sobrecosto`)
    terminarTurno(jugadorId)
    return respuesta(jugadorId, {
      ruta_id: ruta.id, cartas_reveladas: reveladas, costo_adicional: 0,
      estado_construccion: 'completada', puntos_obtenidos: puntos, desafios_completados_nuevos: nuevos
    })
  }

  // ¿Puede cubrir el sobrecosto con cartas del color declarado o comodines, además del pago base?
  const disponibles = (j.mano[color] - (pago[color] ?? 0)) + (j.mano.comodin - (pago.comodin ?? 0))
  if (disponibles < costoAdicional) {
    registrar(jugadorId, 'puente_fallido', `${j.nombre_usuario} no pudo pagar el sobrecosto del puente ${nombreRuta(ruta)} y perdió el turno`)
    terminarTurno(jugadorId)
    return respuesta(jugadorId, {
      ruta_id: ruta.id, cartas_reveladas: reveladas, costo_adicional: costoAdicional, estado_construccion: 'fallida'
    })
  }

  p.accion_pendiente = {
    tipo: 'confirmar_puente',
    ruta_id: ruta.id,
    color_declarado: color,
    cartas_a_pagar: { ...pago },
    cartas_reveladas: reveladas,
    costo_adicional: costoAdicional
  }
  return respuesta(jugadorId, {
    ruta_id: ruta.id, cartas_reveladas: reveladas, costo_adicional: costoAdicional, estado_construccion: 'pendiente_confirmacion'
  })
}

// POST /api/partidas/:id/acciones/confirmar-puente (paso 2)
export function confirmarPuente(jugadorId, body) {
  validarTurno(jugadorId)
  const pendiente = p.accion_pendiente
  if (!pendiente || pendiente.ruta_id !== body?.ruta_id) fallar(409, 'NO_HAY_PUENTE_PENDIENTE', 'No hay un puente esperando confirmación.')
  const j = jugador(jugadorId)
  const ruta = tablero.rutas.find(r => r.id === pendiente.ruta_id)

  if (!body.aceptar) {
    p.accion_pendiente = null
    registrar(jugadorId, 'puente_fallido', `${j.nombre_usuario} rechazó el sobrecosto del puente ${nombreRuta(ruta)} y perdió el turno`)
    terminarTurno(jugadorId)
    return respuesta(jugadorId, { ruta_id: ruta.id, estado_construccion: 'rechazada' })
  }

  const extra = body.cartas_adicionales
  validarPago(extra, pendiente.color_declarado, pendiente.costo_adicional)
  const total = { ...pendiente.cartas_a_pagar }
  for (const [c, n] of Object.entries(extra)) total[c] = (total[c] ?? 0) + n
  if (!tieneCartas(j, total)) fallar(422, 'CARTAS_INSUFICIENTES', 'No tienes cartas suficientes para el pago base más el sobrecosto.')

  p.accion_pendiente = null
  cobrar(j, total)
  const puntos = reclamarRuta(j, ruta)
  const nuevos = actualizarDesafios(jugadorId)
  registrar(jugadorId, 'construir_puente', `${j.nombre_usuario} construyó el puente ${nombreRuta(ruta)} pagando ${pendiente.costo_adicional} cartas extra`)
  terminarTurno(jugadorId)
  return respuesta(jugadorId, {
    ruta_id: ruta.id, estado_construccion: 'completada', puntos_obtenidos: puntos, desafios_completados_nuevos: nuevos
  })
}

// POST /api/partidas/:id/acciones/comprar-permiso
export function comprarPermiso(jugadorId, body) {
  validarTurno(jugadorId)
  validarSinPendiente()
  const j = jugador(jugadorId)
  const ruta = tablero.rutas.find(r => r.id === body?.ruta_id)
  if (!ruta) fallar(404, 'RECURSO_NO_ENCONTRADO', 'La ruta no existe.')
  if (j.permisos_usados >= PERMISOS_MAXIMOS) fallar(422, 'PERMISOS_AGOTADOS', 'Ya usaste tus 3 permisos de circulación.')
  const reclamada = p.rutas_reclamadas.find(r => r.ruta_id === ruta.id)
  if (!reclamada) fallar(422, 'RUTA_NO_RECLAMADA', 'Solo puedes comprar permisos sobre rutas construidas por otro jugador.')
  if (reclamada.jugador_id === jugadorId) fallar(422, 'RUTA_PROPIA', 'Esta ruta ya es tuya.')
  if (p.permisos_circulacion.some(x => x.ruta_id === ruta.id && x.jugador_id === jugadorId)) {
    fallar(409, 'PERMISO_DUPLICADO', 'Ya tienes un permiso sobre esta ruta.')
  }
  const costo = j.permisos_usados + 1
  const pago = body.cartas_a_pagar ?? {}
  if (Object.entries(pago).some(([c, n]) => c !== 'comodin' && n > 0) || (pago.comodin ?? 0) !== costo) {
    fallar(422, 'PAGO_INVALIDO', `Este permiso cuesta exactamente ${costo} comodín${costo > 1 ? 'es' : ''}.`)
  }
  if (!tieneCartas(j, pago)) fallar(422, 'CARTAS_INSUFICIENTES', `Necesitas ${costo} comodín${costo > 1 ? 'es' : ''}.`)

  cobrar(j, pago)
  j.permisos_usados += 1
  p.permisos_circulacion.push({ ruta_id: ruta.id, jugador_id: jugadorId })
  const nuevos = actualizarDesafios(jugadorId)
  const dueno = jugador(reclamada.jugador_id)
  registrar(jugadorId, 'comprar_permiso', `${j.nombre_usuario} compró un permiso sobre ${nombreRuta(ruta)} de ${dueno.nombre_usuario} (${costo} comodín${costo > 1 ? 'es' : ''})`)
  terminarTurno(jugadorId)
  return respuesta(jugadorId, {
    ruta_id: ruta.id,
    permisos_restantes: PERMISOS_MAXIMOS - j.permisos_usados,
    desafios_completados_nuevos: nuevos
  })
}

// POST /api/partidas/:id/turno/finalizar
export function finalizarTurno(jugadorId) {
  validarTurno(jugadorId)
  validarSinPendiente()
  const j = jugador(jugadorId)
  registrar(jugadorId, 'finalizar_turno', `${j.nombre_usuario} finalizó su turno`)
  terminarTurno(jugadorId)
  return respuesta(jugadorId, { turno_finalizado: true })
}

// POST /api/partidas/:id/abandonar
export function abandonarPartida(jugadorId) {
  if (!p || p.estado !== 'en_curso') fallar(409, 'PARTIDA_FINALIZADA', 'La partida ya terminó.')
  const j = jugador(jugadorId) ?? p.jugadores[0]
  registrar(j.jugador_id, 'jugador_abandona', `${j.nombre_usuario} abandonó la partida`)
  p.estado = 'abandonada'
  p.abandonada = true
  p.accion_pendiente = null
  return respuesta(j.jugador_id, { abandono: true })
}

// =====================================================================
// Herramientas de la simulación (no forman parte del protocolo): reemplazan
// lo que en una partida real harían los rivales.
// =====================================================================

// Un rival construye una ruta libre al azar, para poder probar permisos y rutas ocupadas
export function simularConstruccionRival() {
  if (!p || p.estado !== 'en_curso') fallar(409, 'PARTIDA_FINALIZADA', 'La partida ya terminó.')
  const rivales = p.jugadores.filter(j => j.jugador_id !== p.jugador_local_id)
  const rival = rivales[Math.floor(Math.random() * rivales.length)]
  const ocupadas = new Set(p.rutas_reclamadas.map(r => r.ruta_id))
  const pendiente = p.accion_pendiente?.ruta_id
  const libres = tablero.rutas.filter(r => !ocupadas.has(r.id) && r.id !== pendiente && r.longitud <= rival.carreteras_restantes)
  if (libres.length === 0) fallar(409, 'RUTA_OCUPADA', 'No quedan rutas libres para el rival.')
  const ruta = libres[Math.floor(Math.random() * libres.length)]
  reclamarRuta(rival, ruta)
  actualizarDesafios(rival.jugador_id)
  registrar(rival.jugador_id, 'construir_ruta', `${rival.nombre_usuario} construyó ${nombreRuta(ruta)}`)
  return vistaEstado(p.jugador_local_id)
}
