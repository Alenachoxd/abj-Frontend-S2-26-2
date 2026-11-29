import CartaDesafio from '../CartaDesafio/CartaDesafio.jsx';
import './DesafiosJugador.css';

// Desafíos secretos del jugador. Al elegir uno se resaltan sus ciudades en el tablero
function DesafiosJugador({ desafios, desafioResaltadoId, onResaltar }) {
  const completados = desafios.filter((d) => d.completado).length;

  return (
    <section className="desafios-jugador" aria-label="Tus desafíos">
      <h3 className="desafios-jugador__titulo">
        Tus desafíos ·
        {completados}
        /
        {desafios.length}
      </h3>
      <ul className="desafios-jugador__lista">
        {desafios.map((d) => {
          const activo = d.desafio_id === desafioResaltadoId;
          return (
            <li key={d.desafio_id}>
              <button
                type="button"
                className={activo ? 'desafios-jugador__carta desafios-jugador__carta--activa' : 'desafios-jugador__carta'}
                onClick={() => onResaltar(activo ? null : d.desafio_id)}
                aria-pressed={activo}
                title="Ver en el tablero"
              >
                <CartaDesafio desafio={d} tamano="chica" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default DesafiosJugador;
