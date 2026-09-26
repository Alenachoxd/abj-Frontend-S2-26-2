import coloresJugador from '../../data/coloresJugador.json'
import pilaVerde from '../../assets/pilas/pila-verde.png'
import pilaNegro from '../../assets/pilas/pila-negro.png'
import pilaAzul from '../../assets/pilas/pila-azul.png'
import pilaRojo from '../../assets/pilas/pila-rojo.png'
import pilaAmarillo from '../../assets/pilas/pila-amarillo.png'
import pilaGenerica from '../../assets/pilas/pila-carreteras.png'
import './PilaCarreteras.css'

const IMAGENES = { verde: pilaVerde, negro: pilaNegro, azul: pilaAzul, rojo: pilaRojo, amarillo: pilaAmarillo }

// Pila de fichas de carretera de un jugador con la cantidad que le queda
function PilaCarreteras({ colorJugador, cantidad, tamano = 'chica' }) {
  const color = coloresJugador.find(c => c.hex.toLowerCase() === colorJugador?.toLowerCase())
  const imagen = (color && IMAGENES[color.nombre]) ?? pilaGenerica

  return (
    <figure className={`pila-carreteras pila-carreteras--${tamano}`}>
      <img src={imagen} alt="" className="pila-carreteras__imagen" />
      <figcaption className="pila-carreteras__cantidad" aria-label={`${cantidad} carreteras restantes`}>
        {cantidad}
      </figcaption>
    </figure>
  )
}

export default PilaCarreteras
