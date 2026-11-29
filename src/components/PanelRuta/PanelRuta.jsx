import { useState } from 'react';
import CartaCarretera from '../CartaCarretera/CartaCarretera.jsx';
import { ETIQUETAS_COLOR } from '../CartaCarretera/etiquetasColor.js';
import './PanelRuta.css';

const COLORES_PAGO = ['morado', 'azul', 'naranja', 'blanco', 'verde', 'amarillo', 'negro', 'rojo'];

// Pago en formato del protocolo ({ color: n, comodin: m }), sin claves en 0
const armarPago = (color, total, comodines) => {
  const pago = {};
  if (total - comodines > 0) pago[color] = total - comodines;
  if (comodines > 0) pago.comodin = comodines;
  return pago;
};

// Comodines mínimos necesarios para completar el pago con las cartas del color disponibles
const comodinesSugeridos = (cartasColor, cartasComodin, total) => Math.min(
  cartasComodin,
  Math.max(0, total - cartasColor),
);

// Selector de cuántos comodines usar en un pago
function SelectorComodines({ valor, maximo, onCambiar }) {
  return (
    <div className="panel-ruta__selector">
      <span>Comodines</span>
      <button type="button" className="boton" onClick={() => onCambiar(valor - 1)} disabled={valor <= 0} aria-label="Usar un comodín menos">−</button>
      <output>{valor}</output>
      <button type="button" className="boton" onClick={() => onCambiar(valor + 1)} disabled={valor >= maximo} aria-label="Usar un comodín más">+</button>
    </div>
  );
}

// Resumen visual de un pago
function ResumenPago({ pago }) {
  return (
    <ul className="panel-ruta__pago">
      {Object.entries(pago).map(([color, n]) => (
        <li key={color}>
          <CartaCarretera color={color} tamano="mini" />
          <span>
            ×
            {n}
          </span>
        </li>
      ))}
    </ul>
  );
}

// Panel de acciones sobre la ruta seleccionada en el tablero
function PanelRuta({
  ruta, nombreA, nombreB, dueno, soyDueno, yo, mano, accionPendiente, tengoPermiso, habilitado,
  onConstruir, onConfirmarPuente, onComprarPermiso, onCerrar,
}) {
  const esGris = ruta.color === 'gris';
  const colorInicial = esGris
    ? [...COLORES_PAGO].sort((a, b) => (mano[b] ?? 0) - (mano[a] ?? 0))[0]
    : ruta.color;
  const [color, setColor] = useState(colorInicial);
  const [comodinesElegidos, setComodinesElegidos] = useState(null);
  const [comodinesExtraElegidos, setComodinesExtraElegidos] = useState(null);

  const cartasColor = mano[color] ?? 0;
  const cartasComodin = mano.comodin ?? 0;
  const comodines = comodinesElegidos
    ?? comodinesSugeridos(cartasColor, cartasComodin, ruta.longitud);
  const pago = armarPago(color, ruta.longitud, comodines);
  const faltanCartas = (pago[color] ?? 0) > cartasColor || (pago.comodin ?? 0) > cartasComodin;
  const faltanCarreteras = yo.carreteras_restantes < ruta.longitud;
  const costoPermiso = yo.permisos_usados + 1;

  const cambiarColor = (nuevo) => {
    setColor(nuevo);
    setComodinesElegidos(null);
  };

  let contenido;
  if (accionPendiente) {
    const colorDeclarado = accionPendiente.color_declarado;
    const base = accionPendiente.cartas_a_pagar;
    const colorLibre = (mano[colorDeclarado] ?? 0) - (base[colorDeclarado] ?? 0);
    const comodinLibre = cartasComodin - (base.comodin ?? 0);
    const costo = accionPendiente.costo_adicional;
    const extraComodines = comodinesExtraElegidos
      ?? comodinesSugeridos(colorLibre, comodinLibre, costo);
    const extra = armarPago(colorDeclarado, costo, extraComodines);
    const reveladas = accionPendiente.cartas_reveladas.map((c, orden) => ({
      color: c,
      clave: `revelada-${orden}-${c}`,
    }));

    contenido = (
      <>
        <p className="panel-ruta__texto">Se revelaron estas cartas del mazo:</p>
        <ul className="panel-ruta__pago">
          {reveladas.map(({ color: c, clave }) => (
            <li
              key={clave}
              className={c === colorDeclarado || c === 'comodin' ? 'panel-ruta__coincide' : ''}
            >
              <CartaCarretera color={c} tamano="mini" />
            </li>
          ))}
        </ul>
        <p className="panel-ruta__texto">
          {costo}
          {' '}
          {costo === 1 ? 'coincidencia' : 'coincidencias'}
          : debes pagar
          {' '}
          <span className="termino">
            {costo}
            {' '}
            {costo === 1 ? 'carta' : 'cartas'}
            {' '}
            extra
          </span>
          {' '}
          (
          {ETIQUETAS_COLOR[colorDeclarado].toLowerCase()}
          {' '}
          o comodín).
        </p>
        <SelectorComodines
          valor={extraComodines}
          maximo={Math.min(costo, comodinLibre)}
          onCambiar={(v) => setComodinesExtraElegidos(Math.max(0, Math.min(costo, v)))}
        />
        <ResumenPago pago={extra} />
        <div className="panel-ruta__acciones">
          <button
            type="button"
            className="boton boton-naranja"
            disabled={!habilitado}
            onClick={() => onConfirmarPuente({
              ruta_id: ruta.id,
              aceptar: true,
              cartas_adicionales: extra,
            })}
          >
            Pagar sobrecosto
          </button>
          <button
            type="button"
            className="boton"
            disabled={!habilitado}
            onClick={() => onConfirmarPuente({ ruta_id: ruta.id, aceptar: false })}
          >
            Rechazar
          </button>
        </div>
      </>
    );
  } else if (dueno) {
    let detallePermiso = null;
    if (!soyDueno) {
      if (tengoPermiso) {
        detallePermiso = (
          <p className="panel-ruta__texto panel-ruta__texto--ok">
            Tienes un permiso de circulación sobre esta ruta.
          </p>
        );
      } else if (yo.permisos_usados >= 3) {
        detallePermiso = (
          <p className="panel-ruta__texto">Ya usaste tus 3 permisos de circulación.</p>
        );
      } else {
        detallePermiso = (
          <>
            <p className="panel-ruta__texto">
              Un permiso te deja usarla para tus desafíos (no cuenta para la ruta más larga).
              Cuesta
              {' '}
              <span className="termino">
                {costoPermiso}
                {' '}
                {costoPermiso === 1 ? 'comodín' : 'comodines'}
              </span>
              ; tienes
              {' '}
              {cartasComodin}
              .
            </p>
            <div className="panel-ruta__acciones">
              <button
                type="button"
                className="boton boton-naranja"
                disabled={!habilitado}
                onClick={() => onComprarPermiso({
                  ruta_id: ruta.id,
                  cartas_a_pagar: { comodin: costoPermiso },
                })}
              >
                Comprar permiso
              </button>
            </div>
          </>
        );
      }
    }

    contenido = (
      <>
        <p className="panel-ruta__texto">
          {soyDueno ? 'Ya construiste esta ruta.' : `Construida por ${dueno.nombre_usuario}.`}
        </p>
        {detallePermiso}
      </>
    );
  } else {
    contenido = (
      <>
        {esGris && (
          <fieldset className="panel-ruta__colores">
            <legend>{ruta.es_puente ? 'Color declarado' : 'Color a pagar'}</legend>
            {COLORES_PAGO.map((c) => (
              <label key={c} className={`panel-ruta__opcion panel-ruta__opcion--${c}`} title={ETIQUETAS_COLOR[c]}>
                <input type="radio" name="color-pago" value={c} checked={color === c} onChange={() => cambiarColor(c)} />
                <span>{mano[c] ?? 0}</span>
              </label>
            ))}
          </fieldset>
        )}
        <SelectorComodines
          valor={comodines}
          maximo={Math.min(ruta.longitud, cartasComodin)}
          onCambiar={(v) => setComodinesElegidos(Math.max(0, Math.min(ruta.longitud, v)))}
        />
        <ResumenPago pago={pago} />
        {ruta.es_puente && (
          <p className="panel-ruta__texto panel-ruta__texto--nota">
            Al iniciar se revelan 3 cartas del mazo: cada
            {' '}
            {ETIQUETAS_COLOR[color].toLowerCase()}
            {' '}
            o comodín suma una carta al costo.
          </p>
        )}
        {faltanCartas && <p className="panel-ruta__aviso">No tienes suficientes cartas para este pago.</p>}
        {faltanCarreteras && (
        <p className="panel-ruta__aviso">
          Te quedan
          {yo.carreteras_restantes}
          {' '}
          carreteras y esta ruta necesita
          {ruta.longitud}
          .
        </p>
        )}
        <div className="panel-ruta__acciones">
          <button
            type="button"
            className="boton boton-naranja"
            disabled={!habilitado}
            onClick={() => onConstruir(ruta.es_puente
              ? { ruta_id: ruta.id, color_declarado: color, cartas_a_pagar: pago }
              : { ruta_id: ruta.id, cartas_a_pagar: pago })}
          >
            {ruta.es_puente ? 'Iniciar construcción del puente' : 'Construir ruta'}
          </button>
        </div>
      </>
    );
  }

  return (
    <article className="panel-ruta" aria-label={`Ruta ${nombreA} – ${nombreB}`}>
      <header className="panel-ruta__cabecera">
        <h3>
          {nombreA}
          {' '}
          –
          {' '}
          {nombreB}
        </h3>
        {!accionPendiente && (
          <button type="button" className="panel-ruta__cerrar" onClick={onCerrar} aria-label="Cerrar">×</button>
        )}
      </header>
      <ul className="panel-ruta__datos">
        <li>
          <span className={`panel-ruta__muestra panel-ruta__muestra--${ruta.color}`} />
          {ruta.color === 'gris' ? 'Gris (cualquier color)' : ETIQUETAS_COLOR[ruta.color]}
        </li>
        <li>
          {ruta.longitud}
          {' '}
          {ruta.longitud === 1 ? 'carretera' : 'carreteras'}
        </li>
        <li>{ruta.es_puente ? 'Puente' : 'Ruta'}</li>
      </ul>
      {contenido}
    </article>
  );
}

export default PanelRuta;
