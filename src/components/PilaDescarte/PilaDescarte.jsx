import CartaCarretera from '../CartaCarretera/CartaCarretera.jsx';
import { ETIQUETAS_COLOR } from '../CartaCarretera/etiquetasColor.js';
import './PilaDescarte.css';

const VARIANTES = 8;

// Montón de descarte: las últimas cartas quedan boca arriba, tiradas en desorden.
// Cada carta toma su giro según su posición absoluta en el descarte, así conserva
// el mismo lugar mientras siga en el montón y la que llega entra "lanzada"
function PilaDescarte({ cantidad, superiores }) {
  const primera = cantidad - superiores.length;

  return (
    <div className="pila-descarte">
      <h3 className="pila-descarte__titulo">
        Descarte ·
        {cantidad}
      </h3>
      <div
        className="pila-descarte__monton"
        role="img"
        aria-label={cantidad === 0
          ? 'Descarte vacío'
          : `Descarte con ${cantidad} cartas; la última es ${ETIQUETAS_COLOR[superiores.at(-1)].toLowerCase()}`}
      >
        {cantidad === 0 ? (
          <span className="pila-descarte__vacio">Vacío</span>
        ) : (
          superiores.map((color, i) => {
            const posicion = primera + i;
            return (
              <span key={posicion} className={`pila-descarte__carta pila-descarte__carta--${posicion % VARIANTES}`}>
                <CartaCarretera color={color} tamano="mini" />
              </span>
            );
          })
        )}
      </div>
    </div>
  );
}

export default PilaDescarte;
