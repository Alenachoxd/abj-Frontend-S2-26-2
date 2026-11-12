import './Bitacora.css'

// Historial público de acciones de la partida (más reciente primero)
function Bitacora({ entradas, jugadores }) {
  const colorDe = id => jugadores.find(j => j.jugador_id === id)?.color_jugador ?? 'generico'
  const recientes = [...entradas].reverse()

  return (
    <section className="bitacora" aria-label="Bitácora de la partida">
      <h3 className="bitacora__titulo">Bitácora</h3>
      <ol className="bitacora__lista">
        {recientes.map((e, i) => (
          <li key={entradas.length - i} className={`bitacora__entrada bitacora__entrada--${e.tipo_accion}`}>
            <svg className="bitacora__color" viewBox="0 0 10 10" aria-hidden="true">
              <circle cx="5" cy="5" r="4.5" className={`relleno-jugador--${colorDe(e.jugador_id)}`} />
            </svg>
            <span className="bitacora__turno">T{e.numero_turno}</span>
            <span className="bitacora__texto">{e.descripcion}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default Bitacora
