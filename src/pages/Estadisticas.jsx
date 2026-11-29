import { useState, useEffect } from 'react';
import { obtenerEstadisticasGlobales } from '../services/api.js';
import { conectarSocket } from '../services/socket.js';
import './Estadisticas.css';

const ETIQUETAS_ESTADO = {
  finalizada: 'Finalizada',
  en_curso: 'En curso',
  abandonada: 'Abandonada',
  cancelada: 'Cancelada',
};

function formatoFecha(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleDateString('es-CL');
}

function formatoHora(valor) {
  if (!valor) return '';
  return new Date(valor).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
}

function claseMedalla(posicion) {
  if (posicion === 1) return 'medalla medalla--oro';
  if (posicion === 2) return 'medalla medalla--plata';
  if (posicion === 3) return 'medalla medalla--bronce';
  return 'medalla';
}

function textoMedalla(posicion) {
  if (posicion === 1) return '1° Oro';
  if (posicion === 2) return '2° Plata';
  if (posicion === 3) return '3° Bronce';
  return `#${posicion}`;
}

function claseBarraComparativa(metrica) {
  if (metrica === 'win_rate') return 'barra-progreso barra-progreso--exito';
  return 'barra-progreso barra-progreso--naranja';
}

function Estadisticas({ usuario }) {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  const [recargando, setRecargando] = useState(false);
  const [metricaGrafico, setMetricaGrafico] = useState('puntaje');

  // Mantiene métricas y ranking actualizados en tiempo real mediante el canal lobby
  // cuando se crean, inician, finalizan o cancelan partidas, además de permitir recarga manual.
  useEffect(() => {
    let vigente = true;

    async function cargar() {
      try {
        const respuesta = await obtenerEstadisticasGlobales();
        if (vigente) {
          setDatos(respuesta);
          setError('');
        }
      } catch (e) {
        if (vigente) setError(e.message || 'No pudimos cargar las estadísticas globales.');
      }
    }

    const socket = conectarSocket();
    const unirseAlLobby = () => socket.emit('lobby:unirse', null, cargar);

    cargar();
    unirseAlLobby();
    socket.on('connect', unirseAlLobby);
    socket.on('salas:actualizadas', cargar);

    return () => {
      vigente = false;
      socket.off('connect', unirseAlLobby);
      socket.off('salas:actualizadas', cargar);
      socket.emit('lobby:salir');
    };
  }, [usuario]);

  async function manejarRecarga() {
    setRecargando(true);
    setError('');
    try {
      const respuesta = await obtenerEstadisticasGlobales();
      setDatos(respuesta);
    } catch (e) {
      setError(e.message || 'No pudimos actualizar las estadísticas.');
    } finally {
      setRecargando(false);
    }
  }

  if (error && !datos) {
    return (
      <div className="estadisticas">
        <p className="etiqueta">Comunidad Conecta Europa</p>
        <h1>Dashboard Estadístico Global</h1>
        <div className="tarjeta estadisticas__error">
          <p>{error}</p>
          <button type="button" className="boton boton-naranja" onClick={manejarRecarga} disabled={recargando}>
            {recargando ? 'Reintentando...' : 'Reintentar'}
          </button>
        </div>
      </div>
    );
  }

  if (!datos) {
    return (
      <div className="estadisticas">
        <p className="etiqueta">Comunidad Conecta Europa</p>
        <h1>Dashboard Estadístico Global</h1>
        <p className="estadisticas__cargando">Calculando métricas globales desde la base de datos...</p>
      </div>
    );
  }

  const {
    resumen,
    leaderboard,
    distribucion_partidas: distribucionPartidas,
    actividad_reciente: actividadReciente,
    generado_en: generadoEn,
  } = datos;

  return (
    <div className="estadisticas">
      <header className="estadisticas__encabezado">
        <div>
          <p className="etiqueta">Comunidad Conecta Europa</p>
          <h1>Dashboard Estadístico Global</h1>
          <p className="estadisticas__subtitulo">
            Ranking de estrategas, métricas consolidadas y actividad reciente de partidas en tiempo
            real.
          </p>
        </div>
        <div className="estadisticas__acciones-cabecera">
          {generadoEn && (
            <span className="estadisticas__actualizacion">
              Actualizado a las
              {' '}
              {formatoHora(generadoEn)}
            </span>
          )}
          <button
            type="button"
            className="boton boton-naranja"
            onClick={manejarRecarga}
            disabled={recargando}
          >
            {recargando ? 'Actualizando...' : 'Actualizar'}
          </button>
        </div>
      </header>

      {error && <p className="estadisticas__aviso">{error}</p>}

      <section aria-label="Métricas de la comunidad">
        <h2>Métricas de la comunidad</h2>
        <div className="estadisticas__kpis">
          <article className="tarjeta kpi">
            <span className="kpi__etiqueta">Jugadores activos</span>
            <strong className="kpi__valor">{resumen.jugadores_activos}</strong>
            <span className="kpi__detalle">
              {`de ${resumen.total_usuarios} cuentas registradas`}
            </span>
          </article>

          <article className="tarjeta kpi">
            <span className="kpi__etiqueta">Partidas finalizadas</span>
            <strong className="kpi__valor">{resumen.partidas_finalizadas}</strong>
            <span className="kpi__detalle">
              {resumen.total_partidas}
              {' '}
              partidas registradas en total
            </span>
          </article>

          <article className="tarjeta kpi">
            <span className="kpi__etiqueta">Partidas en curso</span>
            <strong className="kpi__valor">{resumen.partidas_en_curso}</strong>
            <span className="kpi__detalle">mesas compitiendo actualmente</span>
          </article>

          <article className="tarjeta kpi">
            <span className="kpi__etiqueta">Rutas construidas</span>
            <strong className="kpi__valor">{resumen.total_rutas_construidas}</strong>
            <span className="kpi__detalle">
              {resumen.promedio_rutas_por_partida}
              {' '}
              por partida en promedio
            </span>
          </article>

          <article className="tarjeta kpi">
            <span className="kpi__etiqueta">Duración promedio</span>
            <strong className="kpi__valor">{resumen.promedio_turnos_por_partida}</strong>
            <span className="kpi__detalle">turnos por partida finalizada</span>
          </article>

          <article className="tarjeta kpi">
            <span className="kpi__etiqueta">Puntos acumulados</span>
            <strong className="kpi__valor">{resumen.puntos_acumulados}</strong>
            <span className="kpi__detalle">
              {resumen.puntaje_promedio_final}
              {' '}
              pts promedio final
            </span>
          </article>
        </div>
      </section>

      <section aria-label="Leaderboard Top 10">
        <h2>Leaderboard Top 10</h2>
        {leaderboard.length === 0 ? (
          <p className="tarjeta estadisticas__vacio">
            Aún no hay partidas disputadas para confeccionar el ranking global.
          </p>
        ) : (
          <div className="tabla-scroll">
            <table className="tabla-leaderboard">
              <thead>
                <tr>
                  <th>Posición</th>
                  <th>Jugador</th>
                  <th>Victorias</th>
                  <th>Partidas</th>
                  <th>Efectividad</th>
                  <th>Rutas</th>
                  <th>Puntaje total</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((jugador) => {
                  const esUsuarioActual = Boolean(usuario && usuario.id === jugador.usuario_id);
                  return (
                    <tr
                      key={jugador.usuario_id}
                      className={esUsuarioActual ? 'fila-propia' : undefined}
                    >
                      <td>
                        <span className={claseMedalla(jugador.posicion)}>
                          {textoMedalla(jugador.posicion)}
                        </span>
                      </td>
                      <td>
                        <span className="jugador-nombre">
                          @
                          {jugador.nombre_usuario}
                        </span>
                        {esUsuarioActual && <span className="insignia-tu">Tú</span>}
                      </td>
                      <td>{jugador.victorias}</td>
                      <td>{jugador.partidas_jugadas}</td>
                      <td className="celda-efectividad">
                        <span>
                          {jugador.win_rate}
                          %
                        </span>
                        <progress
                          className="barra-progreso barra-progreso--exito"
                          value={jugador.win_rate}
                          max={100}
                          aria-label={`Efectividad de ${jugador.nombre_usuario}: ${jugador.win_rate}%`}
                        />
                      </td>
                      <td>{jugador.rutas_construidas}</td>
                      <td><strong>{jugador.puntaje_total}</strong></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-label="Gráficos de rendimiento de la comunidad">
        <h2>Rendimiento y distribución</h2>
        <div className="estadisticas__graficos">
          <article className="tarjeta panel-grafico">
            <div className="panel-grafico__cabecera">
              <h3>Comparativa Top 10</h3>
              <div className="selector-metrica" role="group" aria-label="Métrica del gráfico comparativo">
                <button
                  type="button"
                  className={metricaGrafico === 'puntaje' ? 'boton boton-naranja' : 'boton'}
                  onClick={() => setMetricaGrafico('puntaje')}
                >
                  Puntaje vs. líder
                </button>
                <button
                  type="button"
                  className={metricaGrafico === 'win_rate' ? 'boton boton-naranja' : 'boton'}
                  onClick={() => setMetricaGrafico('win_rate')}
                >
                  Tasa de victoria
                </button>
              </div>
            </div>

            {leaderboard.length === 0 ? (
              <p className="estadisticas__vacio">Sin jugadores en el ranking todavía.</p>
            ) : (
              <ol className="grafico-barras">
                {leaderboard.map((jugador) => {
                  const valorBarra = metricaGrafico === 'win_rate'
                    ? jugador.win_rate
                    : jugador.porcentaje_sobre_lider;
                  const detalleTexto = metricaGrafico === 'win_rate'
                    ? `${jugador.win_rate}% (${jugador.victorias}V / ${jugador.partidas_finalizadas}F)`
                    : `${jugador.puntaje_total} pts (${jugador.porcentaje_sobre_lider}%)`;

                  return (
                    <li key={jugador.usuario_id} className="grafico-barras__fila">
                      <div className="grafico-barras__meta">
                        <span className="grafico-barras__etiqueta">
                          {jugador.posicion}
                          . @
                          {jugador.nombre_usuario}
                        </span>
                        <span className="grafico-barras__cifra">{detalleTexto}</span>
                      </div>
                      <progress
                        className={claseBarraComparativa(metricaGrafico)}
                        value={valorBarra}
                        max={100}
                        aria-label={`${jugador.nombre_usuario}: ${detalleTexto}`}
                      />
                    </li>
                  );
                })}
              </ol>
            )}
          </article>

          <article className="tarjeta panel-grafico">
            <div className="panel-grafico__cabecera">
              <h3>Distribución de partidas</h3>
              <span className="panel-grafico__total">
                {`${resumen.total_partidas} registradas · ${resumen.total_jugadas_registradas} jugadas`}
              </span>
            </div>

            <ul className="grafico-barras">
              {distribucionPartidas.map((item) => (
                <li key={item.estado} className="grafico-barras__fila">
                  <div className="grafico-barras__meta">
                    <span className="grafico-barras__etiqueta">{item.etiqueta}</span>
                    <span className="grafico-barras__cifra">
                      {item.cantidad}
                      {' '}
                      (
                      {item.porcentaje}
                      %)
                    </span>
                  </div>
                  <progress
                    className={`barra-progreso barra-progreso--${item.estado}`}
                    value={item.porcentaje}
                    max={100}
                    aria-label={`${item.etiqueta}: ${item.cantidad} partidas (${item.porcentaje}%)`}
                  />
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section aria-label="Actividad reciente de partidas">
        <h2>Actividad reciente de partidas</h2>
        {actividadReciente.length === 0 ? (
          <p className="tarjeta estadisticas__vacio">Todavía no hay partidas registradas en la plataforma.</p>
        ) : (
          <div className="tabla-scroll">
            <table className="tabla-actividad">
              <thead>
                <tr>
                  <th>Partida</th>
                  <th>Estado</th>
                  <th>Jugadores</th>
                  <th>Turnos</th>
                  <th>Rutas</th>
                  <th>Ganador</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {actividadReciente.map((partida) => (
                  <tr key={partida.partida_id}>
                    <td>
                      Partida #
                      {partida.partida_id}
                      {partida.nombre_sala ? ` · ${partida.nombre_sala}` : ''}
                    </td>
                    <td>
                      <span className={`marca-estado marca-estado--${partida.estado}`}>
                        {ETIQUETAS_ESTADO[partida.estado] || partida.estado}
                      </span>
                    </td>
                    <td>{partida.total_jugadores}</td>
                    <td>{partida.numero_turno}</td>
                    <td>{partida.rutas_construidas}</td>
                    <td>
                      {partida.ganador
                        ? `@${partida.ganador} (${partida.puntaje_ganador} pts)`
                        : '—'}
                    </td>
                    <td>{formatoFecha(partida.finalizada_en || partida.creada_en)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Estadisticas;
