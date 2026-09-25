import { useState } from 'react'
import Tablero from '../../components/Tablero/Tablero.jsx'
import mockTablero from '../../data/mockTablero.json'
import mockPartidas from '../../data/mockPartidas.json'
import './Juego.css'

function Juego() {
  const [estado] = useState(mockPartidas[0])
  const [rutaSeleccionadaId, setRutaSeleccionadaId] = useState(null)

  const jugadorEnTurno = estado.jugadores.find(j => j.jugador_id === estado.turno.jugador_id)
  const ruta = mockTablero.rutas.find(r => r.id === rutaSeleccionadaId)
  const nombreCiudad = id => mockTablero.ciudades.find(c => c.id === id).nombre

  return (
    <section className="juego">
      <header className="juego__cabecera">
        <h1>Partida #{estado.partida_id}</h1>
        <p className="juego__turno">
          Turno {estado.turno.numero} · juega <strong>{jugadorEnTurno.nombre_usuario}</strong>
        </p>
      </header>

      <Tablero
        tablero={mockTablero}
        estado={estado}
        rutaSeleccionadaId={rutaSeleccionadaId}
        onSeleccionarRuta={setRutaSeleccionadaId}
      />

      <p className="juego__seleccion">
        {ruta
          ? `Ruta seleccionada: ${nombreCiudad(ruta.ciudad_a_id)} – ${nombreCiudad(ruta.ciudad_b_id)} (${ruta.longitud} ${ruta.color}${ruta.es_puente ? ', puente' : ''})`
          : 'Selecciona una ruta en el tablero.'}
      </p>
    </section>
  )
}

export default Juego
