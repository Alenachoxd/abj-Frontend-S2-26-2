import CartaDesafio from '../CartaDesafio/CartaDesafio.jsx';
import './ResultadosPartida.css';

const CONCEPTOS = [
  ['rutas', 'Rutas'],
  ['desafios_completados', 'Desafíos cumplidos'],
  ['desafios_fallidos', 'Desafíos fallidos'],
  ['ruta_mas_larga', 'Ruta más larga'],
  ['permisos_no_usados', 'Permisos sin usar'],
];

// Pantalla de fin de partida: ranking, desglose de puntos y desafíos revelados
function ResultadosPartida({ estado, onVolver }) {
  const miId = estado.privado.jugador_id;
  const ranking = [...estado.jugadores].sort((a, b) => a.posicion - b.posicion);
  const ganador = ranking[0];

  return (
    <section className="resultados" aria-label="Resultados de la partida">
      <header className="resultados__cabecera">
        <p className="etiqueta">Partida finalizada</p>
        <h2>{ganador.jugador_id === miId ? '¡Ganaste!' : `Ganó ${ganador.nombre_usuario}`}</h2>
        <button type="button" className="boton boton-naranja" onClick={onVolver}>Volver al inicio</button>
      </header>

      <div className="resultados__tabla-contenedor">
        <table className="resultados__tabla">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Jugador</th>
              {CONCEPTOS.map(([clave, texto]) => <th key={clave} scope="col">{texto}</th>)}
              <th scope="col">Total</th>
            </tr>
          </thead>
          <tbody>
            {ranking.map((j) => (
              <tr key={j.jugador_id} className={j.jugador_id === miId ? 'resultados__fila--propia' : undefined}>
                <td>{j.posicion}</td>
                <th scope="row">
                  <svg className="resultados__color" viewBox="0 0 10 10" aria-hidden="true">
                    <circle cx="5" cy="5" r="4.5" className={`relleno-jugador--${j.color_jugador}`} />
                  </svg>
                  {j.nombre_usuario}
                </th>
                {CONCEPTOS.map(([clave]) => <td key={clave}>{j.desglose[clave]}</td>)}
                <td className="resultados__total">{j.desglose.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="resultados__desafios">
        {ranking.map((j) => (
          <article key={j.jugador_id} className="resultados__jugador">
            <h3>
              {j.nombre_usuario}
              {' '}
              · ruta más larga:
              {' '}
              {j.longitud_ruta_mas_larga}
            </h3>
            <ul>
              {j.desafios.map((d) => (
                <li key={d.desafio_id}><CartaDesafio desafio={d} tamano="chica" /></li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

export default ResultadosPartida;
