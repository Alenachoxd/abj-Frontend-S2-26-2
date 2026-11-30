import './PartidaCancelada.css';

// Fin de una partida que detuvo un moderador: no hay ganador ni puntajes que mostrar, solo
// el motivo (viene en la bitácora de la partida) y la salida del tablero
function PartidaCancelada({ bitacora, onVolver }) {
  const cancelacion = bitacora.find((e) => e.tipo_accion === 'partida_cancelada');

  return (
    <section className="partida-cancelada" aria-label="Partida cancelada">
      <div>
        <h2>Partida cancelada</h2>
        <p role="status">{cancelacion?.descripcion ?? 'Un moderador canceló la partida.'}</p>
      </div>
      <button type="button" className="boton boton-naranja" onClick={onVolver}>Volver al inicio</button>
    </section>
  );
}

export default PartidaCancelada;
