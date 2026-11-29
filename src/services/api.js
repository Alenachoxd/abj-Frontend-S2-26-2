// Punto único de acceso a la API de Koa. Todo lo que muestra el juego (usuarios, salas,
// tablero, partidas y jugadas) se pide por HTTP al backend, que lo guarda en PostgreSQL.

import { obtenerToken, borrarSesion } from './sesion.js';

const URL_API = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/+$/, '');

// Qué hacer cuando el servidor rechaza el token guardado: venció, la cuenta ya no existe
// o fue sancionada (en ese caso recibe el mensaje con el motivo). App.jsx lo registra
// para cerrar la sesión en la interfaz.
let alVencerSesion = () => {};
export const registrarAlVencerSesion = (funcion) => { alVencerSesion = funcion; };

// Error con la misma forma que una respuesta 4xx/5xx: { status, error, message }
export class ErrorApi extends Error {
  constructor(status, body) {
    super(body.message);
    this.status = status;
    this.error = body.error;
  }
}

// Hace la petición al backend con el JWT de la sesión (cabecera Authorization) y
// convierte las respuestas de error en ErrorApi
const pedir = async (metodo, ruta, body) => {
  const headers = { 'Content-Type': 'application/json' };
  const token = obtenerToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await fetch(URL_API + ruta, {
      method: metodo,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ErrorApi(0, { error: 'SIN_CONEXION', message: 'No pudimos conectar con el servidor. Intenta de nuevo más tarde.' });
  }

  const datos = await respuesta.json().catch(() => null);
  if (respuesta.status === 401 && token) {
    borrarSesion();
    alVencerSesion();
  }
  if (respuesta.status === 403 && datos?.error === 'CUENTA_SANCIONADA' && token) {
    borrarSesion();
    alVencerSesion(datos.message);
  }
  if (!respuesta.ok) {
    throw new ErrorApi(respuesta.status, datos || { error: 'ERROR_INTERNO', message: 'Error inesperado del servidor.' });
  }
  return datos;
};

const segmento = (texto) => encodeURIComponent(texto);

// --- Usuarios ---

// POST /api/auth/registro. Devuelve { usuario, token }.
export const registrarUsuario = (datos) => pedir('POST', '/auth/registro', datos);

// POST /api/auth/login. Devuelve { usuario, token }.
export const iniciarSesion = (identificador, password) => pedir('POST', '/auth/login', { identificador, password });

// GET /api/usuarios/{usuario}/sala (en qué sala o partida está el jugador, o null)
export const obtenerSalaDelUsuario = async (nombreUsuario) => (await pedir('GET', `/usuarios/${segmento(nombreUsuario)}/sala`)).sala;

// --- Tablero ---

// GET /api/tablero: ciudades, rutas (con su trazado) y puntos por longitud
export const obtenerTablero = () => pedir('GET', '/tablero');

// --- Salas ---

// GET /api/salas (las salas públicas que esperan jugadores o están en juego)
export const obtenerSalasPublicas = () => pedir('GET', '/salas');

// GET /api/salas?codigo={codigo} (para entrar a una sala privada). Devuelve la sala o null.
export const buscarSalaPorCodigo = async (codigo) => (await pedir('GET', `/salas?codigo=${segmento(codigo.trim())}`))[0] ?? null;

// GET /api/salas/{id}
export const obtenerSala = (salaId) => pedir('GET', `/salas/${salaId}`);

// POST /api/salas
export const crearSala = (datos) => pedir('POST', '/salas', datos);

// DELETE /api/salas/{id} (solo el dueño puede eliminarla)
export const eliminarSala = (salaId) => pedir('DELETE', `/salas/${salaId}`);

// POST /api/salas/{id}/participantes (las salas privadas exigen el código de invitación)
export const unirseASala = (salaId, codigo) => pedir('POST', `/salas/${salaId}/participantes`, codigo ? { codigo } : {});

// PATCH /api/salas/{id}/participantes/{usuario}
export const marcarListo = (salaId, nombreUsuario, listo) => pedir('PATCH', `/salas/${salaId}/participantes/${segmento(nombreUsuario)}`, { listo });

// DELETE /api/salas/{id}/participantes/{usuario} (salir de la sala o, si eres el dueño, expulsar)
export const salirDeSala = (salaId, nombreUsuario) => pedir('DELETE', `/salas/${salaId}/participantes/${segmento(nombreUsuario)}`);

// POST /api/salas/{id}/partidas (solo el dueño; hacen falta al menos 2 jugadores y que
// todos estén listos). Devuelve el estado inicial de la partida creada.
export const iniciarPartida = (salaId) => pedir('POST', `/salas/${salaId}/partidas`);

// --- Partidas ---

// GET /api/partidas/{id}: EstadoPartida, con los datos privados del jugador que pregunta
export const obtenerPartida = (partidaId) => pedir('GET', `/partidas/${partidaId}`);

// POST /api/partidas/{id}/jugadas. Cada jugada lleva su tipo y sus datos; el servidor la
// valida y responde { resultado, estado }.
const jugar = (partidaId, tipo, datos) => pedir('POST', `/partidas/${partidaId}/jugadas`, { tipo, ...datos });

export const robarCartas = (partidaId, datos) => jugar(partidaId, 'robar_cartas', datos);
export const construirRuta = (partidaId, datos) => jugar(partidaId, 'construir_ruta', datos);
export const construirPuente = (partidaId, datos) => jugar(partidaId, 'construir_puente', datos);
export const confirmarPuente = (partidaId, datos) => jugar(partidaId, 'confirmar_puente', datos);
export const comprarPermiso = (partidaId, datos) => jugar(partidaId, 'comprar_permiso', datos);

// PATCH /api/partidas/{id}/jugadores/{jugador_id} con { estado: "abandonado" }
export const abandonarPartida = (partidaId, jugadorId) => pedir('PATCH', `/partidas/${partidaId}/jugadores/${jugadorId}`, { estado: 'abandonado' });

// --- Perfil ---

// GET /api/usuarios/{id}/historial: partidas jugadas del usuario y su resumen
export const obtenerHistorial = (usuarioId) => pedir('GET', `/usuarios/${usuarioId}/historial`);

// GET /api/usuarios/{id}/bitacora: últimas acciones del usuario y sus totales
export const obtenerBitacora = (usuarioId) => pedir('GET', `/usuarios/${usuarioId}/bitacora`);

// --- Estadísticas globales ---

// GET /api/estadisticas/global: métricas de la comunidad, leaderboard Top 10 y distribución
export const obtenerEstadisticasGlobales = () => pedir('GET', '/estadisticas/global');

// --- Administración y moderación ---

// GET /api/admin/resumen: cifras del sistema (solo moderadores y administradores)
export const obtenerResumenAdmin = () => pedir('GET', '/admin/resumen');

// GET /api/admin/usuarios: cuentas registradas con su rol y su sanción vigente
export const listarUsuariosAdmin = () => pedir('GET', '/admin/usuarios');

// GET /api/admin/partidas: partidas del sistema, en curso y terminadas
export const listarPartidasAdmin = () => pedir('GET', '/admin/partidas');

// GET /api/admin/moderacion: últimas acciones registradas por la moderación
export const listarAccionesModeracion = () => pedir('GET', '/admin/moderacion');

// POST /api/admin/usuarios/{id}/sancion con { tipo: "suspension" | "baneo", horas?, motivo }
export const sancionarUsuario = (usuarioId, datos) => pedir('POST', `/admin/usuarios/${usuarioId}/sancion`, datos);

// DELETE /api/admin/usuarios/{id}/sancion con { motivo }
export const levantarSancionUsuario = (usuarioId, motivo) => pedir('DELETE', `/admin/usuarios/${usuarioId}/sancion`, { motivo });

// PATCH /api/admin/usuarios/{id}/rol con { rol, motivo } (solo administradores)
export const cambiarRolUsuario = (usuarioId, rol, motivo) => pedir('PATCH', `/admin/usuarios/${usuarioId}/rol`, { rol, motivo });

// DELETE /api/admin/usuarios/{id} con { motivo } (solo administradores)
export const darDeBajaUsuario = (usuarioId, motivo) => pedir('DELETE', `/admin/usuarios/${usuarioId}`, { motivo });

// PATCH /api/admin/partidas/{id} con { estado: "cancelada", motivo }
export const cancelarPartidaAdmin = (partidaId, motivo) => pedir('PATCH', `/admin/partidas/${partidaId}`, { estado: 'cancelada', motivo });
