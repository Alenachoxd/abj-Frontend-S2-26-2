import { useState } from 'react';
import './PanelControl.css';

// Panel de control del jugador: de quién es el turno, recursos y guía de acciones.
// El tiempo restante se muestra en el reloj grande de la cabecera (RelojPartida).
function PanelControl({
  estado, yo, jugadorEnTurno, esMiTurno, enPlanificacion, onAbandonar, habilitado,
}) {
  const [confirmarAbandono, setConfirmarAbandono] = useState(false);
  const pendiente = estado.privado.accion_pendiente;
  const proximoPermiso = yo.permisos_usados < 3 ? yo.permisos_usados + 1 : null;

  let titulo = `Turno de ${jugadorEnTurno?.nombre_usuario ?? '…'}`;
  if (enPlanificacion) titulo = 'Planificación';
  else if (esMiTurno) titulo = pendiente ? 'Confirma el puente' : 'Tu turno';

  return (
    <section className="panel-control" aria-label="Panel de control del jugador">
      <header className="panel-control__cabecera">
        <p className="panel-control__etiqueta">{enPlanificacion ? 'Antes del turno 1' : `Turno ${estado.turno.numero}`}</p>
        <h2 className={esMiTurno && !enPlanificacion ? 'panel-control__titulo panel-control__titulo--propio' : 'panel-control__titulo'}>
          {titulo}
        </h2>
      </header>

      {enPlanificacion && (
        <p className="panel-control__alerta">Revisa tus desafíos y planifica: nadie puede jugar todavía.</p>
      )}
      {estado.es_ronda_final && (
        <p className="panel-control__alerta">Ronda final: cada jugador hace su última jugada.</p>
      )}

      <dl className="panel-control__recursos">
        <div>
          <dt>Carreteras</dt>
          <dd>{yo.carreteras_restantes}</dd>
        </div>
        <div>
          <dt>Puntos</dt>
          <dd>{estado.privado.puntaje}</dd>
        </div>
        <div>
          <dt>Permisos</dt>
          <dd>
            {3 - yo.permisos_usados}
            /3
          </dd>
        </div>
        <div>
          <dt>Robo del mazo</dt>
          <dd>{yo.tiene_mejora_desafio_largo ? 3 : 2}</dd>
        </div>
      </dl>

      <details className="panel-control__ayuda">
        <summary>¿Qué puedo hacer en mi turno?</summary>
        <ul>
          <li>
            <span className="termino">Robar cartas:</span>
            {' '}
            haz clic en el mazo, o elige 2 cartas visibles (o 1 comodín) y presiona «Tomar».
          </li>
          <li>
            <span className="termino">Construir:</span>
            {' '}
            haz clic en una ruta libre del tablero y elige cómo pagarla.
          </li>
          <li>
            <span className="termino">Permiso:</span>
            {' '}
            haz clic en una ruta de un rival para comprar un permiso
            {proximoPermiso ? ` (${proximoPermiso} ${proximoPermiso === 1 ? 'comodín' : 'comodines'})` : ''}
            .
          </li>
          <li>
            <span className="termino">Tiempo:</span>
            {' '}
            tienes 2 minutos por turno; si no juegas, lo pierdes.
          </li>
        </ul>
      </details>

      {confirmarAbandono ? (
        <div className="panel-control__confirmar">
          <p>¿Seguro que quieres abandonar? Tus rutas quedarán libres para los demás.</p>
          <div>
            <button type="button" className="boton panel-control__peligro" onClick={onAbandonar} disabled={!habilitado}>Sí, abandonar</button>
            <button type="button" className="boton" onClick={() => setConfirmarAbandono(false)}>Cancelar</button>
          </div>
        </div>
      ) : (
        <button type="button" className="boton panel-control__abandonar" onClick={() => setConfirmarAbandono(true)} disabled={!habilitado}>
          Abandonar partida
        </button>
      )}
    </section>
  );
}

export default PanelControl;
