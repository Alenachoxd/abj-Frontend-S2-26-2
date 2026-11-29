import './CartaDesafio.css';

// Anverso de una carta de desafío: las dos ciudades a conectar y sus puntos
function CartaDesafio({ desafio, tamano = 'mediana' }) {
  const {
    tipo, ciudad_a: ciudadA, ciudad_b: ciudadB, puntos, completado,
  } = desafio;
  const clases = ['carta-desafio', `carta-desafio--${tipo}`, `carta-desafio--${tamano}`];
  if (completado) clases.push('carta-desafio--completado');

  return (
    <article
      className={clases.join(' ')}
      aria-label={`Desafío ${tipo}: ${ciudadA} – ${ciudadB}, ${puntos} puntos${completado ? ', completado' : ''}`}
    >
      <div className="carta-desafio__cara">
        <span className="carta-desafio__sello">
          Desafío
          {tipo}
        </span>
        <div className="carta-desafio__ciudades">
          <span className="carta-desafio__ciudad">{ciudadA}</span>
          <span className="carta-desafio__conexion" aria-hidden="true" />
          <span className="carta-desafio__ciudad">{ciudadB}</span>
        </div>
        <footer className="carta-desafio__banda">
          <span className="carta-desafio__puntos">
            {puntos}
            {' '}
            pts
          </span>
          <small>{completado ? '✓ Completado' : 'Pendiente'}</small>
        </footer>
      </div>
    </article>
  );
}

export default CartaDesafio;
