import { useState } from 'react'
import './PanelControl.css'

// Panel de control del jugador: turno, recursos y guía de acciones
function PanelControl({ estado, yo, onFinalizarTurno, onAbandonar, habilitado }) {
  const [confirmarAbandono, setConfirmarAbandono] = useState(false)
  const pendiente = estado.privado.accion_pendiente
  const proximoPermiso = yo.permisos_usados < 3 ? yo.permisos_usados + 1 : null

  return (
    <section className="panel-control" aria-label="Panel de control del jugador">
      <header className="panel-control__cabecera">
        <p className="panel-control__etiqueta">Turno {estado.turno.numero}</p>
        <h2 className="panel-control__titulo">{pendiente ? 'Confirma el puente' : 'Tu turno'}</h2>
      </header>

      {estado.es_ronda_final && (
        <p className="panel-control__alerta">Ronda final: esta es tu última jugada.</p>
      )}

      <dl className="panel-control__recursos">
        <div><dt>Carreteras</dt><dd>{yo.carreteras_restantes}</dd></div>
        <div><dt>Puntos</dt><dd>{estado.privado.puntaje}</dd></div>
        <div><dt>Permisos</dt><dd>{3 - yo.permisos_usados}/3</dd></div>
        <div><dt>Robo del mazo</dt><dd>{yo.tiene_mejora_desafio_largo ? 3 : 2}</dd></div>
      </dl>

      <details className="panel-control__ayuda">
        <summary>¿Qué puedo hacer en mi turno?</summary>
        <ul>
          <li><span className="termino">Robar cartas:</span> haz clic en el mazo, o elige 2 cartas visibles (o 1 comodín) y presiona «Tomar».</li>
          <li><span className="termino">Construir:</span> haz clic en una ruta libre del tablero y elige cómo pagarla.</li>
          <li><span className="termino">Permiso:</span> haz clic en una ruta de un rival para comprar un permiso{proximoPermiso ? ` (${proximoPermiso} ${proximoPermiso === 1 ? 'comodín' : 'comodines'})` : ''}.</li>
        </ul>
      </details>

      {onFinalizarTurno && !pendiente && (
        <button
          type="button"
          className="boton"
          onClick={onFinalizarTurno}
          disabled={!habilitado}
        >
          Finalizar turno
        </button>
      )}

      {confirmarAbandono ? (
        <div className="panel-control__confirmar">
          <p>¿Seguro que quieres abandonar? La partida terminará para ti.</p>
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
  )
}

export default PanelControl
