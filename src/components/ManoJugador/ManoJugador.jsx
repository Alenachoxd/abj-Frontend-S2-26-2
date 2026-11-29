import CartaCarretera from '../CartaCarretera/CartaCarretera.jsx';
import { ETIQUETAS_COLOR, ORDEN_COLORES } from '../CartaCarretera/etiquetasColor.js';
import './ManoJugador.css';

// Mano privada del jugador, agrupada por color con la cantidad de cada uno
function ManoJugador({ mano }) {
  const grupos = ORDEN_COLORES
    .filter((c) => (mano[c] ?? 0) > 0)
    .map((c) => ({ color: c, cantidad: mano[c] }));
  const total = grupos.reduce((s, g) => s + g.cantidad, 0);

  return (
    <section className="mano-jugador" aria-label="Tu mano">
      <h3 className="mano-jugador__titulo">
        Tu mano ·
        {total}
        {' '}
        {total === 1 ? 'carta' : 'cartas'}
      </h3>
      {grupos.length === 0 ? (
        <p className="mano-jugador__vacia">No tienes cartas.</p>
      ) : (
        <ul className="mano-jugador__cartas">
          {grupos.map((g) => (
            <li key={g.color} className="mano-jugador__grupo" title={`${g.cantidad} × ${ETIQUETAS_COLOR[g.color]}`}>
              <CartaCarretera color={g.color} tamano="mini" />
              <span className="mano-jugador__cantidad">{g.cantidad}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default ManoJugador;
