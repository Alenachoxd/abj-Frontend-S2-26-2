import { useEffect, useRef } from 'react';
import { formatearTiempo, useSegundosHasta } from '../../hooks/useReloj.js';
import './AvisoPlanificacion.css';

// Ventana que aparece al empezar la partida: explica los 3 minutos de planificación.
// Al aceptarla queda a la vista el tablero con el reloj corriendo.
function AvisoPlanificacion({
  terminaEn, primerJugador, soyPrimero, onAceptar,
}) {
  const dialogo = useRef(null);
  const segundos = useSegundosHasta(terminaEn) ?? 0;

  useEffect(() => {
    const d = dialogo.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    <dialog ref={dialogo} className="aviso-planificacion" aria-labelledby="aviso-planificacion-titulo" onClose={onAceptar}>
      <p className="aviso-planificacion__etiqueta">¡Comienza la partida!</p>
      <h2 id="aviso-planificacion-titulo" className="aviso-planificacion__titulo">
        Tienes 3 minutos para planificar
      </h2>

      <p>
        Antes del primer turno, todos los jugadores tienen tiempo para estudiar la partida.
        Nadie puede jugar hasta que termine la planificación.
      </p>

      <ul className="aviso-planificacion__lista">
        <li>
          <span className="termino">Revisa tus desafíos:</span>
          {' '}
          haz clic en cada uno para ver sus ciudades marcadas en el mapa.
        </li>
        <li>
          <span className="termino">Mira tu mano:</span>
          {' '}
          fíjate qué colores tienes y cuáles te faltan.
        </li>
        <li>
          <span className="termino">Planifica tu ruta:</span>
          {' '}
          busca qué tramos te conviene construir primero.
        </li>
        <li>
          <span className="termino">Después empiezan los turnos:</span>
          {' '}
          {soyPrimero ? 'partes tú' : `parte ${primerJugador}`}
          {' '}
          y cada turno dura 2 minutos.
          Si no juegas a tiempo, pierdes el turno.
        </li>
      </ul>

      <form method="dialog" className="aviso-planificacion__acciones">
        <p className="aviso-planificacion__tiempo">
          Quedan
          {' '}
          <strong>{formatearTiempo(segundos)}</strong>
        </p>
        <button type="submit" className="boton boton-naranja aviso-planificacion__aceptar">Aceptar</button>
      </form>
    </dialog>
  );
}

export default AvisoPlanificacion;
