import './FichaCarretera.css';

// Paletas del diseño "Ficha Carretera 3D", una por color de jugador
const PALETAS = ['verde', 'negro', 'azul', 'rojo', 'amarillo', 'generica'];

// Degradados que usan las fichas. Se incluye una sola vez dentro de <defs> del SVG del tablero.
// Los colores de cada parada vienen de las variables CSS de la paleta (FichaCarretera.css)
export function DefinicionesFicha() {
  return (
    <>
      {PALETAS.map((p) => (
        <linearGradient key={`cara-${p}`} id={`ficha-cara-${p}`} className={`ficha-paleta--${p}`} x1="0.42" y1="0" x2="0.58" y2="1">
          <stop offset="0" className="ficha-parada--claro" />
          <stop offset="0.45" className="ficha-parada--base" />
          <stop offset="1" className="ficha-parada--oscuro" />
        </linearGradient>
      ))}
      {PALETAS.map((p) => (
        <linearGradient key={`carril-${p}`} id={`ficha-carril-${p}`} className={`ficha-paleta--${p}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="ficha-parada--oscurisimo" />
          <stop offset="1" className="ficha-parada--mas-oscuro" />
        </linearGradient>
      ))}
      <linearGradient id="ficha-brillo" x1="0" y1="0" x2="1" y2="0.45">
        <stop offset="0.3" className="ficha-parada--brillo-nulo" />
        <stop offset="0.42" className="ficha-parada--brillo" />
        <stop offset="0.54" className="ficha-parada--brillo-nulo" />
      </linearGradient>
    </>
  );
}

// Ficha de carretera construida sobre una casilla. Se dibuja centrada en (0, 0) y
// ocupa el lugar de la casilla (62 x 24), que ya viene trasladada y rotada por el tablero.
// Proporciones del diseño: carril con 4,5 % de margen lateral y 19 % de margen vertical.
// paleta: nombre del color del jugador (verde, negro, azul, rojo, amarillo)
function FichaCarretera({ paleta }) {
  const p = PALETAS.includes(paleta) ? paleta : 'generica';

  return (
    <g className={`ficha-carretera ficha-paleta--${p}`}>
      <rect className="ficha-carretera__halo" x="-40" y="-20" width="80" height="38" rx="12" />
      <rect className="ficha-carretera__sombra" x="-29" y="-8" width="62" height="22" rx="4" />
      <rect className="ficha-carretera__canto" x="-31" y="-8.5" width="62" height="20" rx="3.5" />
      <rect className={`ficha-carretera__cara ficha-carretera__cara--${p}`} x="-31" y="-12" width="62" height="20" rx="3.5" />
      <rect className={`ficha-carretera__carril ficha-carretera__carril--${p}`} x="-28.2" y="-8.1" width="56.4" height="12.2" rx="1.6" />
      <line className="ficha-carretera__borde" x1="-26.5" y1="-6.8" x2="26.5" y2="-6.8" />
      <line className="ficha-carretera__borde" x1="-26.5" y1="2.8" x2="26.5" y2="2.8" />
      <line className="ficha-carretera__eje" x1="-25.4" y1="-2" x2="25.4" y2="-2" />
      <rect className="ficha-carretera__brillo" x="-31" y="-12" width="62" height="20" rx="3.5" />
    </g>
  );
}

export default FichaCarretera;
