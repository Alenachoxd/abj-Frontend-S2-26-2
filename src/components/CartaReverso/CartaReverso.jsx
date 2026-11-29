import './CartaReverso.css';

const TITULOS = { carretera: 'Carta de carretera', largo: 'Desafío largo', corto: 'Desafío corto' };

// Dibujo del rombo de los desafíos: el largo pasa por una ciudad intermedia
const TRAZOS = {
  largo: { puntos: [[14, 78], [52, 22], [88, 62]] },
  corto: { puntos: [[26, 70], [74, 32]] },
};

// Reverso de carta. tipo: 'carretera' | 'largo' | 'corto'; tamano: 'mini' | 'mediana' | 'grande'
function CartaReverso({ tipo = 'carretera', tamano = 'mediana' }) {
  const conTexto = tamano !== 'mini';
  const trazo = TRAZOS[tipo];

  return (
    <div className={`carta-reverso carta-reverso--${tipo} carta-reverso--${tamano}`} role="img" aria-label={`Reverso: ${TITULOS[tipo]}`}>
      <div className="carta-reverso__cara">
        {conTexto && <span className="carta-reverso__sello">Conecta Europa</span>}
        {trazo ? (
          <span className="carta-reverso__rombo">
            <svg viewBox="0 0 100 100" className="carta-reverso__mapa">
              <polyline points={trazo.puntos.map((pt) => pt.join(',')).join(' ')} />
              {trazo.puntos.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="7" />)}
            </svg>
          </span>
        ) : (
          <span className="carta-reverso__camino" />
        )}
        {conTexto && (
          <span className="carta-reverso__banda">
            <span className="termino">{TITULOS[tipo]}</span>
            {trazo && <small>Objetivo secreto</small>}
          </span>
        )}
      </div>
    </div>
  );
}

export default CartaReverso;
