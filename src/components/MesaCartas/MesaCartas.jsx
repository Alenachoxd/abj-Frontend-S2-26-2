import CartaCarretera from '../CartaCarretera/CartaCarretera.jsx';
import CartaReverso from '../CartaReverso/CartaReverso.jsx';
import PilaDescarte from '../PilaDescarte/PilaDescarte.jsx';
import { ETIQUETAS_COLOR } from '../CartaCarretera/etiquetasColor.js';
import './MesaCartas.css';

// Mazo boca abajo y las 5 cartas visibles. Robar del mazo es inmediato; las visibles
// se seleccionan (2 normales o 1 comodín) y se confirman con el botón "Tomar"
function MesaCartas({
  cartasVisibles,
  cartasEnMazo,
  cartasEnDescarte,
  descarteSuperior,
  cartasPorRobo,
  seleccion,
  habilitado,
  onRobarMazo,
  onAlternarVisible,
  onTomarVisibles,
}) {
  const seleccionValida = seleccion.length === 2
    || (seleccion.length === 1 && cartasVisibles[seleccion[0]] === 'comodin')
    || (seleccion.length === 1 && cartasVisibles.filter((c) => c !== 'comodin').length === 1);

  const visiblesConClave = cartasVisibles.map((color, posicion) => ({
    color,
    posicion,
    clave: `visible-${posicion}-${color}`,
  }));

  return (
    <section className="mesa-cartas" aria-label="Cartas de carretera en la mesa">
      <div className="mesa-cartas__grupo">
        <h3 className="mesa-cartas__titulo">
          Mazo ·
          {cartasEnMazo}
        </h3>
        <button
          type="button"
          className="mesa-cartas__mazo"
          onClick={onRobarMazo}
          disabled={!habilitado || cartasEnMazo === 0}
          title={`Robar ${cartasPorRobo} cartas del mazo`}
        >
          <span className="mesa-cartas__pila" aria-hidden="true">
            {[0, 1, 2].map((i) => <CartaReverso key={i} tipo="carretera" tamano="mini" />)}
          </span>
          <span className="mesa-cartas__accion">
            Robar
            {cartasPorRobo}
          </span>
        </button>
      </div>

      <PilaDescarte cantidad={cartasEnDescarte} superiores={descarteSuperior} />

      <div className="mesa-cartas__grupo">
        <h3 className="mesa-cartas__titulo">Cartas visibles</h3>
        <ul className="mesa-cartas__visibles">
          {visiblesConClave.map(({ color, posicion, clave }) => {
            const elegida = seleccion.includes(posicion);
            return (
              <li key={clave}>
                <button
                  type="button"
                  className={elegida ? 'mesa-cartas__visible mesa-cartas__visible--elegida' : 'mesa-cartas__visible'}
                  onClick={() => onAlternarVisible(posicion)}
                  disabled={!habilitado}
                  aria-pressed={elegida}
                  aria-label={`Carta visible ${ETIQUETAS_COLOR[color].toLowerCase()}`}
                >
                  <CartaCarretera color={color} tamano="mini" />
                </button>
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          className={seleccion.length > 0 ? 'boton boton-naranja mesa-cartas__tomar' : 'boton boton-naranja mesa-cartas__tomar mesa-cartas__tomar--oculto'}
          onClick={onTomarVisibles}
          disabled={!habilitado || !seleccionValida}
          aria-hidden={seleccion.length === 0}
          tabIndex={seleccion.length > 0 ? 0 : -1}
        >
          {seleccionValida ? `Tomar ${seleccion.length === 1 ? 'carta' : 'cartas'}` : 'Elige otra carta'}
        </button>
      </div>
    </section>
  );
}

export default MesaCartas;
