import './HerramientasSimulacion.css'

// Controles propios de la partida de prueba: reemplazan lo que harían los rivales,
// para poder probar todas las reglas con un solo jugador
function HerramientasSimulacion({ habilitado, onRival, onNuevaPartida }) {
  return (
    <section className="herramientas" aria-label="Herramientas de simulación">
      <h3 className="herramientas__titulo">Herramientas de prueba</h3>
      <div className="herramientas__botones">
        <button type="button" className="boton" onClick={onRival} disabled={!habilitado}
          title="Un rival construye una ruta libre al azar (para probar permisos y rutas ocupadas)">
          Rival construye una ruta
        </button>
        <button type="button" className="boton" onClick={onNuevaPartida}>Nueva partida</button>
      </div>
    </section>
  )
}

export default HerramientasSimulacion
