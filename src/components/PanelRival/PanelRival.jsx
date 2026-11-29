import PilaCarreteras from '../PilaCarreteras/PilaCarreteras.jsx';
import CartaReverso from '../CartaReverso/CartaReverso.jsx';
import './PanelRival.css';

const MAX_REVERSOS = 5;

// Información pública de un rival: cartas en mano (solo cantidad), desafíos ocultos,
// carreteras restantes y permisos usados. El puntaje se mantiene oculto hasta el final
function PanelRival({ jugador, orientacion = 'horizontal', enTurno = false }) {
  const reversos = Math.min(jugador.cantidad_cartas_mano, MAX_REVERSOS);
  const retirado = jugador.estado === 'abandonado';
  const clases = ['panel-rival', `panel-rival--${orientacion}`];
  if (enTurno) clases.push('panel-rival--en-turno');
  if (retirado) clases.push('panel-rival--retirado');

  return (
    <article className={clases.join(' ')} aria-label={`Rival ${jugador.nombre_usuario}${enTurno ? ' (en turno)' : ''}`}>
      <header className="panel-rival__cabecera">
        <svg className="panel-rival__color" viewBox="0 0 12 12" aria-hidden="true">
          <circle cx="6" cy="6" r="5.5" className={`relleno-jugador--${jugador.color_jugador}`} />
        </svg>
        <h3 className="panel-rival__nombre">{jugador.nombre_usuario}</h3>
        {retirado && <span className="panel-rival__estado">Abandonó</span>}
        {enTurno && <span className="panel-rival__estado panel-rival__estado--turno">Jugando</span>}
        {jugador.tiene_mejora_desafio_largo && (
          <span className="panel-rival__mejora" title="Completó su desafío largo: roba 3 cartas del mazo">+1</span>
        )}
      </header>

      <div className="panel-rival__contenido">
        <div className="panel-rival__cartas" title={`${jugador.cantidad_cartas_mano} cartas en mano`}>
          <ul className="panel-rival__abanico">
            {Array.from({ length: reversos }, (_, i) => (
              <li key={i}><CartaReverso tipo="carretera" tamano="mini" /></li>
            ))}
          </ul>
          <span className="panel-rival__conteo">{jugador.cantidad_cartas_mano}</span>
        </div>

        <ul className="panel-rival__abanico panel-rival__abanico--desafios" title="Desafíos secretos">
          <li><CartaReverso tipo="largo" tamano="mini" /></li>
          <li><CartaReverso tipo="corto" tamano="mini" /></li>
        </ul>

        <PilaCarreteras
          colorJugador={jugador.color_jugador}
          cantidad={jugador.carreteras_restantes}
        />
      </div>

      <dl className="panel-rival__datos">
        <div>
          <dt>Permisos</dt>
          <dd>
            {jugador.permisos_usados}
            /3
          </dd>
        </div>
      </dl>
    </article>
  );
}

export default PanelRival;
