import {
  useCallback, useEffect, useRef, useState,
} from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import * as api from '../../services/api.js';
import Tablero from '../../components/Tablero/Tablero.jsx';
import PanelRival from '../../components/PanelRival/PanelRival.jsx';
import MesaCartas from '../../components/MesaCartas/MesaCartas.jsx';
import ManoJugador from '../../components/ManoJugador/ManoJugador.jsx';
import DesafiosJugador from '../../components/DesafiosJugador/DesafiosJugador.jsx';
import PilaCarreteras from '../../components/PilaCarreteras/PilaCarreteras.jsx';
import PanelControl from '../../components/PanelControl/PanelControl.jsx';
import PanelRuta from '../../components/PanelRuta/PanelRuta.jsx';
import Bitacora from '../../components/Bitacora/Bitacora.jsx';
import ResultadosPartida from '../../components/ResultadosPartida/ResultadosPartida.jsx';
import PartidaCancelada from '../../components/PartidaCancelada/PartidaCancelada.jsx';
import RelojPartida from '../../components/RelojPartida/RelojPartida.jsx';
import AvisoPlanificacion from '../../components/AvisoPlanificacion/AvisoPlanificacion.jsx';
import { useMomentoAlcanzado } from '../../hooks/useReloj.js';
import { conectarSocket } from '../../services/socket.js';
import './Juego.css';

// Lugar de cada rival alrededor del tablero según cuántos son. El jugador local va abajo y
// los demás siguen en sentido horario: izquierda, arriba y derecha.
const LUGARES = {
  1: ['arribaIzq'],
  2: ['arribaIzq', 'arribaDer'],
  3: ['izq', 'arribaIzq', 'der'],
  4: ['izq', 'arribaIzq', 'arribaDer', 'der'],
};

const lista = (colores) => colores.join(', ');

function Juego({ salaActual, buscandoSala, onSalir }) {
  const navigate = useNavigate();
  const partidaId = salaActual?.partidaId;
  const [tablero, setTablero] = useState(null);
  const [estado, setEstado] = useState(null);
  const [rutaSeleccionadaId, setRutaSeleccionadaId] = useState(null);
  const [seleccionVisibles, setSeleccionVisibles] = useState([]);
  const [desafioResaltadoId, setDesafioResaltadoId] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [errorCarga, setErrorCarga] = useState(null);
  const [avisoPlanificacionVisto, setAvisoPlanificacionVisto] = useState(false);
  // Evita que una actualización por evento pise el estado que devuelve una jugada en
  // curso; el evento queda pendiente y se atiende cuando la jugada termina
  const jugadaEnCurso = useRef(false);
  const actualizacionPendiente = useRef(false);

  useEffect(() => {
    if (!partidaId) return undefined;
    let vigente = true;
    Promise.all([api.obtenerTablero(), api.obtenerPartida(partidaId)])
      .then(([config, partida]) => {
        if (!vigente) return;
        setTablero(config);
        setEstado(partida);
      })
      .catch((e) => { if (vigente) setErrorCarga(e.message); });
    return () => { vigente = false; };
  }, [partidaId]);

  const enCurso = estado?.estado === 'en_curso';
  // La planificación termina a la hora que fijó el servidor; el reloj local solo avisa cuándo
  const planificacionTerminada = useMomentoAlcanzado(estado?.planificacion_termina_en);

  // Pide el estado de la partida al servidor
  const actualizarPartida = useCallback(async () => {
    if (jugadaEnCurso.current) {
      actualizacionPendiente.current = true;
      return;
    }
    try {
      const actual = await api.obtenerPartida(partidaId);
      if (!jugadaEnCurso.current) setEstado(actual);
    } catch {
      // Si falla, se reintenta con el próximo evento o al reconectar el socket
    }
  }, [partidaId]);

  // Mientras la partida sigue, el servidor avisa por WebSocket cada jugada de los demás,
  // cada turno que vence y el fin de la partida, y el tablero se actualiza al instante
  useEffect(() => {
    if (!partidaId || !enCurso) return undefined;

    const socket = conectarSocket();

    // Cada vez que el servidor confirma la suscripción (al entrar y tras una reconexión)
    // se pide el estado, por si hubo cambios mientras el socket no escuchaba
    const unirseAlCanal = () => socket.emit('partida:unirse', partidaId, actualizarPartida);

    unirseAlCanal();
    socket.on('connect', unirseAlCanal);
    socket.on('partida:actualizada', actualizarPartida);

    return () => {
      socket.off('connect', unirseAlCanal);
      socket.off('partida:actualizada', actualizarPartida);
      socket.emit('partida:salir', partidaId);
    };
  }, [partidaId, enCurso, actualizarPartida]);

  const volverAlInicio = useCallback(() => {
    onSalir();
    navigate('/');
  }, [onSalir, navigate]);

  // Al recargar la página, la partida del usuario se conoce recién cuando App la consulta
  if (!partidaId) {
    return buscandoSala
      ? <section className="juego-cargando"><p>Cargando la partida…</p></section>
      : <Navigate to="/" replace />;
  }

  if (errorCarga) {
    return (
      <section className="juego-cargando">
        <p>{errorCarga}</p>
        <button type="button" className="boton" onClick={volverAlInicio}>Volver al inicio</button>
      </section>
    );
  }

  if (!estado || !tablero) {
    return <section className="juego-cargando"><p>Cargando la partida…</p></section>;
  }

  if (!estado.privado) {
    return (
      <section className="juego-cargando">
        <p>No participas en esta partida.</p>
        <Link to="/" className="boton">Volver al inicio</Link>
      </section>
    );
  }

  const yo = estado.jugadores.find((j) => j.jugador_id === estado.privado.jugador_id);
  const n = estado.jugadores.length;
  const rivales = estado.jugadores
    .filter((j) => j.jugador_id !== yo.jugador_id)
    .sort((a, b) => (
      ((a.orden_turno - yo.orden_turno + n) % n) - ((b.orden_turno - yo.orden_turno + n) % n)
    ));
  const lugar = Object.fromEntries((LUGARES[rivales.length] ?? []).map((l, i) => [l, rivales[i]]));

  const pendiente = estado.privado.accion_pendiente;
  const jugadorEnTurno = estado.jugadores.find((j) => j.jugador_id === estado.turno.jugador_id);
  const enPlanificacion = enCurso && estado.fase === 'planificacion' && !planificacionTerminada;
  const esMiTurno = enCurso && yo.estado === 'activo' && jugadorEnTurno?.jugador_id === yo.jugador_id;
  const habilitado = esMiTurno && !enviando && !enPlanificacion;
  const nombreCiudad = (id) => tablero.ciudades.find((c) => c.id === id).nombre;
  const nombreRuta = (ruta) => `${nombreCiudad(ruta.ciudad_a_id)} – ${nombreCiudad(ruta.ciudad_b_id)}`;
  const desafiosNuevos = (ids) => {
    if (!ids?.length) return '';
    const nombres = estado.privado.desafios
      .filter((d) => ids.includes(d.desafio_id))
      .map((d) => `${d.ciudad_a} – ${d.ciudad_b}`);
    return ` ¡Completaste ${ids.length === 1 ? 'el desafío' : 'los desafíos'} ${lista(nombres)}!`;
  };

  const rutaActivaId = pendiente ? pendiente.ruta_id : rutaSeleccionadaId;
  const rutaActiva = tablero.rutas.find((r) => r.id === rutaActivaId);
  const reclamo = rutaActiva && estado.rutas_reclamadas.find((r) => r.ruta_id === rutaActiva.id);
  const dueno = reclamo && estado.jugadores.find((j) => j.jugador_id === reclamo.jugador_id);

  const desafioResaltado = estado.privado.desafios.find(
    (d) => d.desafio_id === desafioResaltadoId,
  );
  const ciudadesResaltadas = desafioResaltado
    ? [desafioResaltado.ciudad_a_id, desafioResaltado.ciudad_b_id]
    : [];

  const mostrarError = (e) => setAviso({ tipo: 'error', texto: e.message, codigo: `${e.status} ${e.error}` });

  const ejecutar = async (peticion, describir) => {
    setEnviando(true);
    jugadaEnCurso.current = true;
    try {
      const respuesta = await peticion();
      setEstado(respuesta.estado);
      setSeleccionVisibles([]);
      const texto = describir(respuesta.resultado);
      setAviso(respuesta.estado.estado === 'en_curso'
        ? { tipo: 'exito', texto }
        : { tipo: 'info', texto: `${texto} Esa fue la última jugada: la partida terminó.` });
      return respuesta;
    } catch (e) {
      mostrarError(e);
      return null;
    } finally {
      jugadaEnCurso.current = false;
      setEnviando(false);
      if (actualizacionPendiente.current) {
        actualizacionPendiente.current = false;
        actualizarPartida();
      }
    }
  };

  const robarMazo = () => ejecutar(
    () => api.robarCartas(partidaId, { origen: 'mazo' }),
    (r) => `Robaste del mazo: ${lista(r.cartas_obtenidas)}.`,
  );

  const alternarVisible = (indice) => {
    const color = estado.cartas_visibles[indice];
    if (seleccionVisibles.includes(indice)) {
      setSeleccionVisibles(seleccionVisibles.filter((i) => i !== indice));
      return;
    }
    const elegidas = seleccionVisibles.map((i) => estado.cartas_visibles[i]);
    if (color === 'comodin' && seleccionVisibles.length > 0) {
      setAviso({ tipo: 'error', texto: 'Un comodín visible solo se puede tomar solo: quita la otra carta primero.' });
      return;
    }
    if (elegidas.includes('comodin')) {
      setAviso({ tipo: 'error', texto: 'Ya elegiste un comodín: es la única carta que puedes tomar este turno.' });
      return;
    }
    if (seleccionVisibles.length >= 2) return;
    setSeleccionVisibles([...seleccionVisibles, indice]);
  };

  const tomarVisibles = () => ejecutar(
    () => api.robarCartas(partidaId, { origen: 'visible', indices: seleccionVisibles }),
    (r) => `Tomaste: ${lista(r.cartas_obtenidas)}.`,
  );

  const construir = async (body) => {
    const ruta = tablero.rutas.find((r) => r.id === body.ruta_id);
    if (ruta.es_puente) {
      const resp = await ejecutar(() => api.construirPuente(partidaId, body), (r) => {
        const reveladas = lista(r.cartas_reveladas) || 'ninguna (no quedan cartas)';
        if (r.estado_construccion === 'completada') return `Puente ${nombreRuta(ruta)} construido sin sobrecosto (reveladas: ${reveladas}). +${r.puntos_obtenidos} puntos.${desafiosNuevos(r.desafios_completados_nuevos)}`;
        if (r.estado_construccion === 'fallida') return `Reveladas: ${reveladas}. No te alcanzan las cartas para el sobrecosto de ${r.costo_adicional}: pierdes el turno y conservas tus cartas.`;
        return `Reveladas: ${reveladas}. Sobrecosto de ${r.costo_adicional} ${r.costo_adicional === 1 ? 'carta' : 'cartas'}: confírmalo o recházalo.`;
      });
      if (resp && resp.resultado.estado_construccion !== 'pendiente_confirmacion') setRutaSeleccionadaId(null);
    } else {
      const resp = await ejecutar(
        () => api.construirRuta(partidaId, body),
        (r) => `Construiste ${nombreRuta(ruta)}: +${r.puntos_obtenidos} puntos.${desafiosNuevos(r.desafios_completados_nuevos)}`,
      );
      if (resp) setRutaSeleccionadaId(null);
    }
  };

  const confirmarPuente = async (body) => {
    const ruta = tablero.rutas.find((r) => r.id === body.ruta_id);
    const resp = await ejecutar(() => api.confirmarPuente(partidaId, body), (r) => (r.estado_construccion === 'completada'
      ? `Puente ${nombreRuta(ruta)} construido: +${r.puntos_obtenidos} puntos.${desafiosNuevos(r.desafios_completados_nuevos)}`
      : 'Rechazaste el sobrecosto: pierdes el turno y conservas tus cartas.'));
    if (resp) setRutaSeleccionadaId(null);
  };

  const comprarPermiso = async (body) => {
    const ruta = tablero.rutas.find((r) => r.id === body.ruta_id);
    const resp = await ejecutar(
      () => api.comprarPermiso(partidaId, body),
      (r) => `Compraste un permiso sobre ${nombreRuta(ruta)}. Te quedan ${r.permisos_restantes}.${desafiosNuevos(r.desafios_completados_nuevos)}`,
    );
    if (resp) setRutaSeleccionadaId(null);
  };

  const abandonar = async () => {
    setEnviando(true);
    try {
      await api.abandonarPartida(partidaId, yo.jugador_id);
      volverAlInicio();
    } catch (e) {
      mostrarError(e);
      setEnviando(false);
    }
  };

  const panelRival = (clave, orientacion) => lugar[clave] && (
    <PanelRival
      jugador={lugar[clave]}
      orientacion={orientacion}
      enTurno={enCurso && lugar[clave].jugador_id === estado.turno.jugador_id}
    />
  );

  return (
    <section className="juego" aria-label={`Partida ${estado.nombre_sala}`}>
      {enPlanificacion && !avisoPlanificacionVisto && (
        <AvisoPlanificacion
          terminaEn={estado.planificacion_termina_en}
          primerJugador={jugadorEnTurno?.nombre_usuario}
          soyPrimero={esMiTurno}
          onAceptar={() => setAvisoPlanificacionVisto(true)}
        />
      )}

      <header className="juego__cabecera">
        <div>
          <p className="etiqueta">{estado.nombre_sala}</p>
          <h1>Conecta Europa</h1>
        </div>
        {enCurso && (
          <RelojPartida
            enPlanificacion={enPlanificacion}
            planificacionTerminaEn={estado.planificacion_termina_en}
            expiraEn={estado.turno.expira_en}
            jugadorEnTurno={jugadorEnTurno}
            esMiTurno={esMiTurno}
          />
        )}
        {aviso && (
          <p className={`juego__aviso juego__aviso--${aviso.tipo}`} role="status">
            {aviso.texto}
            {aviso.codigo && <code>{aviso.codigo}</code>}
          </p>
        )}
      </header>

      {!enCurso && yo.desglose && (
        <ResultadosPartida estado={estado} onVolver={volverAlInicio} />
      )}
      {estado.estado === 'cancelada' && (
        <PartidaCancelada bitacora={estado.bitacora} onVolver={volverAlInicio} />
      )}

      <div className="juego__contenido">
        <div className="juego__mesa">
          <div className="juego__fila-superior">
            {panelRival('arribaIzq')}
            <MesaCartas
              cartasVisibles={estado.cartas_visibles}
              cartasEnMazo={estado.cartas_en_mazo}
              cartasEnDescarte={estado.cartas_en_descarte}
              descarteSuperior={estado.descarte_superior}
              cartasPorRobo={yo.tiene_mejora_desafio_largo ? 3 : 2}
              seleccion={seleccionVisibles}
              habilitado={habilitado && !pendiente}
              onRobarMazo={robarMazo}
              onAlternarVisible={alternarVisible}
              onTomarVisibles={tomarVisibles}
            />
            {panelRival('arribaDer')}
          </div>

          {lugar.izq && <div className="juego__lado juego__lado--izq">{panelRival('izq', 'vertical')}</div>}
          <div className="juego__tablero">
            <Tablero
              tablero={tablero}
              estado={estado}
              rutaSeleccionadaId={rutaActivaId}
              onSeleccionarRuta={(id) => { if (!pendiente) setRutaSeleccionadaId(id); }}
              ciudadesResaltadas={ciudadesResaltadas}
            />
          </div>
          {lugar.der && <div className="juego__lado juego__lado--der">{panelRival('der', 'vertical')}</div>}

          <div className="juego__fila-inferior">
            <ManoJugador mano={estado.privado.mano} />
            <div className="juego__pila-propia">
              <PilaCarreteras colorJugador={yo.color_jugador} cantidad={yo.carreteras_restantes} tamano="grande" />
              <span>Tus carreteras</span>
            </div>
            <DesafiosJugador
              desafios={estado.privado.desafios}
              desafioResaltadoId={desafioResaltadoId}
              onResaltar={setDesafioResaltadoId}
            />
          </div>
        </div>

        <aside className="juego__lateral">
          {enCurso && (
            <PanelControl
              estado={estado}
              yo={yo}
              jugadorEnTurno={jugadorEnTurno}
              esMiTurno={esMiTurno}
              enPlanificacion={enPlanificacion}
              onAbandonar={abandonar}
              habilitado={!enviando}
            />
          )}

          {enCurso && rutaActiva ? (
            <PanelRuta
              key={`${rutaActiva.id}-${pendiente ? 'pendiente' : 'libre'}`}
              ruta={rutaActiva}
              nombreA={nombreCiudad(rutaActiva.ciudad_a_id)}
              nombreB={nombreCiudad(rutaActiva.ciudad_b_id)}
              dueno={dueno}
              soyDueno={dueno?.jugador_id === yo.jugador_id}
              yo={yo}
              mano={estado.privado.mano}
              accionPendiente={pendiente}
              tengoPermiso={estado.permisos_circulacion.some(
                (x) => x.ruta_id === rutaActiva.id && x.jugador_id === yo.jugador_id,
              )}
              habilitado={habilitado}
              onConstruir={construir}
              onConfirmarPuente={confirmarPuente}
              onComprarPermiso={comprarPermiso}
              onCerrar={() => setRutaSeleccionadaId(null)}
            />
          ) : enCurso && (
            <p className="juego__pista">Haz clic en una ruta del tablero para construirla o comprar un permiso.</p>
          )}

          <Bitacora entradas={estado.bitacora} jugadores={estado.jugadores} />
        </aside>
      </div>
    </section>
  );
}

export default Juego;
