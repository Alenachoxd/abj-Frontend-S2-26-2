import { formatearTiempo, useSegundosHasta } from '../../hooks/useReloj.js';
import './RelojPartida.css';

const SEGUNDOS_PLANIFICACION = 180;
const SEGUNDOS_POR_TURNO = 120;
const SEGUNDOS_URGENTE = 20;
const SEGUNDOS_CRITICO = 10;

// Reloj grande de la partida: cuenta la planificación del inicio y luego cada turno.
// Los tiempos los decide el servidor (planificacion_termina_en y turno.expira_en).
function RelojPartida({
  enPlanificacion, planificacionTerminaEn, expiraEn, jugadorEnTurno, esMiTurno,
}) {
  const segundos = useSegundosHasta(enPlanificacion ? planificacionTerminaEn : expiraEn);
  if (segundos === null) return null;

  const total = enPlanificacion ? SEGUNDOS_PLANIFICACION : SEGUNDOS_POR_TURNO;
  const nombre = jugadorEnTurno?.nombre_usuario ?? '…';
  const clases = ['reloj'];
  let titulo;
  let detalle;
  if (enPlanificacion) {
    clases.push('reloj--planificacion');
    titulo = 'Planificación';
    detalle = esMiTurno ? 'Después partes tú' : `Después parte ${nombre}`;
  } else {
    if (esMiTurno) clases.push('reloj--propio');
    if (segundos <= SEGUNDOS_URGENTE) clases.push('reloj--urgente');
    if (esMiTurno && segundos <= SEGUNDOS_CRITICO) clases.push('reloj--critico');
    titulo = esMiTurno ? 'Tu turno' : `Turno de ${nombre}`;
    detalle = esMiTurno ? 'Si no juegas a tiempo, pierdes el turno' : 'Esperando su jugada';
  }

  return (
    <section className={clases.join(' ')} aria-label="Reloj de la partida">
      <div className="reloj__texto">
        <p className="reloj__titulo">
          {!enPlanificacion && jugadorEnTurno && (
            <svg className="reloj__color" viewBox="0 0 10 10" aria-hidden="true">
              <circle cx="5" cy="5" r="4.5" className={`relleno-jugador--${jugadorEnTurno.color_jugador}`} />
            </svg>
          )}
          {titulo}
        </p>
        <p className="reloj__detalle">{detalle}</p>
      </div>
      <p className="reloj__tiempo" role="timer" aria-label={`${segundos} segundos restantes`}>
        {formatearTiempo(segundos)}
      </p>
      <progress className="reloj__barra" value={segundos} max={total} aria-hidden="true" />
    </section>
  );
}

export default RelojPartida;
