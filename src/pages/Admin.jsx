import { useState, useEffect, useCallback } from 'react';
import {
  obtenerResumenAdmin,
  listarUsuariosAdmin,
  listarPartidasAdmin,
  listarAccionesModeracion,
  sancionarUsuario,
  levantarSancionUsuario,
  cambiarRolUsuario,
  darDeBajaUsuario,
  cancelarPartidaAdmin,
} from '../services/api.js';
import './Admin.css';

const ETIQUETA_ESTADO_PARTIDA = {
  en_curso: 'En curso',
  finalizada: 'Finalizada',
  abandonada: 'Abandonada',
  cancelada: 'Cancelada',
};

const ETIQUETA_SANCION = {
  suspension: 'Suspendida',
  baneo: 'Baneada',
  baja: 'Dada de baja',
};

// Igual que la jerarquía del backend: nadie modera una cuenta de su mismo nivel o superior
const NIVEL = { jugador: 1, moderador: 2, administrador: 3 };

const TITULO_ACCION = {
  suspension: 'Suspender cuenta',
  baneo: 'Banear cuenta',
  levantar: 'Levantar la sanción',
  quitar_ban: 'Quitar el ban',
  rol: 'Cambiar el rol',
  baja: 'Dar de baja la cuenta',
  cancelar: 'Cancelar la partida',
};

const MOTIVO_MIN = 5;
const SEGUNDOS_AVISO = 4;

function fecha(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleDateString('es-CL');
}

function fechaYHora(valor) {
  if (!valor) return '—';
  const d = new Date(valor);
  return `${d.toLocaleDateString('es-CL')} ${d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}`;
}

function estadoDeCuenta(sancion) {
  if (!sancion) return { texto: 'Activa', clase: 'activa' };
  return { texto: ETIQUETA_SANCION[sancion.tipo] || 'Sancionada', clase: sancion.tipo };
}

function Admin({ usuario, modo = 'administracion' }) {
  const esPanelAdmin = modo === 'administracion';
  const titulo = esPanelAdmin ? 'Panel de administración' : 'Panel de moderación';

  const [resumen, setResumen] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const [partidas, setPartidas] = useState([]);
  const [acciones, setAcciones] = useState([]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  // Acción en curso: qué se va a hacer y sobre qué fila
  const [accion, setAccion] = useState(null);
  const [motivo, setMotivo] = useState('');
  const [horas, setHoras] = useState(24);
  const [rolNuevo, setRolNuevo] = useState('moderador');
  const [enviando, setEnviando] = useState(false);
  const [errorAccion, setErrorAccion] = useState('');
  const [aviso, setAviso] = useState('');

  const cargar = useCallback(async () => {
    const [r, u, p, a] = await Promise.all([
      obtenerResumenAdmin(),
      listarUsuariosAdmin(),
      listarPartidasAdmin(),
      listarAccionesModeracion(),
    ]);
    setResumen(r);
    setUsuarios(u.usuarios);
    setPartidas(p.partidas);
    setAcciones(a.acciones);
  }, []);

  useEffect(() => {
    let vigente = true;

    async function primeraCarga() {
      try {
        await cargar();
      } catch (e) {
        if (vigente) setError(e.message);
      } finally {
        if (vigente) setCargando(false);
      }
    }

    primeraCarga();
    return () => { vigente = false; };
  }, [cargar]);

  // El aviso del resultado se borra solo a los pocos segundos
  useEffect(() => {
    if (!aviso) return undefined;
    const espera = setTimeout(() => setAviso(''), SEGUNDOS_AVISO * 1000);
    return () => clearTimeout(espera);
  }, [aviso]);

  // Mientras la ventana está abierta se puede cerrar con Escape
  useEffect(() => {
    if (!accion) return undefined;

    function alPresionar(evento) {
      if (evento.key === 'Escape') setAccion(null);
    }

    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, [accion]);

  function abrir(tipo, objetivo) {
    setAccion({ tipo, objetivo });
    setMotivo('');
    setHoras(24);
    setRolNuevo(objetivo.rol === 'moderador' ? 'jugador' : 'moderador');
    setErrorAccion('');
    setAviso('');
  }

  function cerrar() {
    setAccion(null);
    setErrorAccion('');
  }

  async function confirmar(evento) {
    evento.preventDefault();
    const texto = motivo.trim();
    if (texto.length < MOTIVO_MIN) {
      setErrorAccion(`El motivo debe tener al menos ${MOTIVO_MIN} caracteres.`);
      return;
    }

    const { tipo, objetivo } = accion;
    setEnviando(true);
    setErrorAccion('');
    try {
      let respuesta;
      if (tipo === 'suspension') {
        respuesta = await sancionarUsuario(objetivo.id, { tipo: 'suspension', horas: Number(horas), motivo: texto });
      } else if (tipo === 'baneo') {
        respuesta = await sancionarUsuario(objetivo.id, { tipo: 'baneo', motivo: texto });
      } else if (tipo === 'levantar' || tipo === 'quitar_ban') {
        respuesta = await levantarSancionUsuario(objetivo.id, texto);
      } else if (tipo === 'rol') {
        respuesta = await cambiarRolUsuario(objetivo.id, rolNuevo, texto);
      } else if (tipo === 'baja') {
        respuesta = await darDeBajaUsuario(objetivo.id, texto);
      } else {
        respuesta = await cancelarPartidaAdmin(objetivo.partida_id, texto);
      }
      await cargar();
      setAviso(respuesta.mensaje || 'Acción realizada.');
      setAccion(null);
    } catch (e) {
      setErrorAccion(e.message);
    } finally {
      setEnviando(false);
    }
  }

  // Sobre qué cuentas puede actuar quien está mirando el panel
  function puedeModerar(cuenta) {
    if (cuenta.id === usuario.id) return false;
    if (cuenta.sancion && cuenta.sancion.tipo === 'baja') return false;
    return NIVEL[cuenta.rol] < NIVEL[usuario.rol];
  }

  if (cargando) {
    return <div className="admin"><p>Cargando el panel...</p></div>;
  }

  if (error) {
    return (
      <div className="admin">
        <h1>{titulo}</h1>
        <p className="aviso">{error}</p>
      </div>
    );
  }

  return (
    <div className="admin">
      <h1>{titulo}</h1>

      {aviso && <p className="admin__aviso admin__aviso--exito">{aviso}</p>}

      {accion && (
        <div
          className="admin__fondo"
          role="presentation"
          onClick={(e) => { if (e.target === e.currentTarget) cerrar(); }}
        >
          <form className="admin__confirmacion" onSubmit={confirmar}>
            <h2 className="admin__confirmacion-titulo">
              {TITULO_ACCION[accion.tipo]}
              {accion.objetivo.nombre_usuario
                ? ` · ${accion.objetivo.nombre_usuario}`
                : ` · partida ${accion.objetivo.partida_id}`}
            </h2>

            {accion.tipo === 'baja' && (
            <p className="admin__advertencia">
              Dar de baja cierra la cuenta de forma definitiva y no se puede deshacer.
            </p>
            )}

            {accion.tipo === 'suspension' && (
            <label className="admin__campo">
              Horas de suspensión
              <input
                type="number"
                min="1"
                max="720"
                value={horas}
                onChange={(e) => setHoras(e.target.value)}
              />
            </label>
            )}

            {accion.tipo === 'rol' && (
            <label className="admin__campo">
              Nuevo rol
              <select value={rolNuevo} onChange={(e) => setRolNuevo(e.target.value)}>
                <option value="jugador">jugador</option>
                <option value="moderador">moderador</option>
                <option value="administrador">administrador</option>
              </select>
            </label>
            )}

            <label className="admin__campo">
              Motivo
              <textarea
                rows="2"
                value={motivo}
                maxLength="500"
                placeholder="Queda registrado en la bitácora de moderación"
                onChange={(e) => setMotivo(e.target.value)}
              />
            </label>

            {errorAccion && <p className="admin__aviso admin__aviso--error">{errorAccion}</p>}

            <div className="admin__botones">
              <button
                type="submit"
                className={accion.tipo === 'baja' ? 'boton boton-rojo' : 'boton boton-naranja'}
                disabled={enviando}
              >
                {enviando ? 'Aplicando...' : 'Confirmar'}
              </button>
              <button type="button" className="boton boton-contorno" onClick={cerrar} disabled={enviando}>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <section aria-label="Cifras del sistema">
        <ul className="admin__cifras">
          <li>
            <strong>{resumen.usuarios}</strong>
            <span>Usuarios</span>
          </li>
          <li>
            <strong>{resumen.moderadores}</strong>
            <span>Moderadores</span>
          </li>
          <li>
            <strong>{resumen.administradores}</strong>
            <span>Administradores</span>
          </li>
          <li>
            <strong>{resumen.usuarios_sancionados}</strong>
            <span>Sancionados</span>
          </li>
          <li>
            <strong>{resumen.salas}</strong>
            <span>Salas</span>
          </li>
          <li>
            <strong>{resumen.partidas_en_curso}</strong>
            <span>En curso</span>
          </li>
          <li>
            <strong>{resumen.partidas_finalizadas}</strong>
            <span>Finalizadas</span>
          </li>
          <li>
            <strong>{resumen.partidas_canceladas}</strong>
            <span>Canceladas</span>
          </li>
        </ul>
      </section>

      <section aria-label="Usuarios registrados">
        <h2>Usuarios registrados</h2>
        <div className="admin__caja">
          <table className="tabla-admin">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Registrado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => {
                const estado = estadoDeCuenta(u.sancion);
                return (
                  <tr key={u.id}>
                    <td>{u.nombre_usuario}</td>
                    <td>{u.email}</td>
                    <td><span className={`etiqueta-rol etiqueta-rol--${u.rol}`}>{u.rol}</span></td>
                    <td><span className={`etiqueta-estado etiqueta-estado--${estado.clase}`}>{estado.texto}</span></td>
                    <td>{fecha(u.registrado_en)}</td>
                    <td>
                      {puedeModerar(u) ? (
                        <div className="admin__acciones-fila">
                          {u.sancion ? (
                            <button
                              type="button"
                              className="boton-mini"
                              onClick={() => abrir(u.sancion.tipo === 'baneo' ? 'quitar_ban' : 'levantar', u)}
                            >
                              {u.sancion.tipo === 'baneo' ? 'Quitar ban' : 'Levantar'}
                            </button>
                          ) : (
                            <>
                              <button type="button" className="boton-mini" onClick={() => abrir('suspension', u)}>
                                Suspender
                              </button>
                              <button type="button" className="boton-mini boton-mini--rojo" onClick={() => abrir('baneo', u)}>
                                Banear
                              </button>
                            </>
                          )}
                          {esPanelAdmin && (
                            <>
                              <button type="button" className="boton-mini" onClick={() => abrir('rol', u)}>
                                Rol
                              </button>
                              <button type="button" className="boton-mini boton-mini--peligro" onClick={() => abrir('baja', u)}>
                                Dar de baja
                              </button>
                            </>
                          )}
                        </div>
                      ) : (
                        <span className="admin__sin-acciones">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-label="Partidas del sistema">
        <h2>Partidas</h2>
        {partidas.length === 0 ? (
          <p className="admin__vacio">Todavía no hay partidas registradas.</p>
        ) : (
          <div className="admin__caja">
            <table className="tabla-admin">
              <thead>
                <tr>
                  <th>Partida</th>
                  <th>Estado</th>
                  <th>Turno</th>
                  <th>Jugadores</th>
                  <th>Creada</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {partidas.map((p) => (
                  <tr key={p.partida_id}>
                    <td>
                      Partida
                      {p.partida_id}
                      {p.nombre_sala ? ` (${p.nombre_sala})` : ''}
                    </td>
                    <td>
                      <span className={`etiqueta-estado etiqueta-estado--${p.estado}`}>
                        {ETIQUETA_ESTADO_PARTIDA[p.estado] || p.estado}
                      </span>
                    </td>
                    <td>{p.numero_turno}</td>
                    <td>{p.jugadores.map((j) => j.nombre_usuario).join(', ')}</td>
                    <td>{fecha(p.creada_en)}</td>
                    <td>
                      {p.estado === 'en_curso' ? (
                        <button type="button" className="boton-mini boton-mini--rojo" onClick={() => abrir('cancelar', p)}>
                          Cancelar
                        </button>
                      ) : (
                        <span className="admin__sin-acciones">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-label="Bitácora de moderación">
        <h2>Bitácora de moderación</h2>
        {acciones.length === 0 ? (
          <p className="admin__vacio">Aún no se registran acciones de moderación.</p>
        ) : (
          <ol className="admin__acciones">
            {acciones.map((a) => (
              <li key={a.accion_id} className="admin__accion">
                <span className="admin__fecha">{fechaYHora(a.creada_en)}</span>
                <span className="admin__tipo">{a.tipo}</span>
                <span className="admin__texto">
                  {a.moderador || 'sistema'}
                  {' '}
                  →
                  {a.usuario || `partida ${a.partida_id}`}
                  {a.motivo ? `: ${a.motivo}` : ''}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

export default Admin;
