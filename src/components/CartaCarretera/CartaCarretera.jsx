import { ETIQUETAS_COLOR } from './etiquetasColor.js';
import './CartaCarretera.css';

// Carta de carretera (anverso). tamano: 'mini' (sin textos), 'mediana' o 'grande'
function CartaCarretera({ color, tamano = 'mediana' }) {
  const conTexto = tamano !== 'mini';
  return (
    <div
      className={`carta-carretera carta-carretera--${color} carta-carretera--${tamano}`}
      role="img"
      aria-label={`Carta ${ETIQUETAS_COLOR[color].toLowerCase()}`}
    >
      <div className="carta-carretera__cara">
        {conTexto && <span className="carta-carretera__sello">Conecta Europa</span>}
        <span className="carta-carretera__camino" />
        {conTexto && (
          <span className="carta-carretera__banda">
            <span className="termino">{ETIQUETAS_COLOR[color]}</span>
            <small>{color === 'comodin' ? 'Vale por cualquier color' : 'Carta de carretera'}</small>
          </span>
        )}
      </div>
    </div>
  );
}

export default CartaCarretera;
