import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { crearSala } from '../services/api.js'
import './CrearSala.css'

const CUPOS = [2, 3, 4, 5]

function CrearSala({ usuario }) {
  const navigate = useNavigate()
  const [nombre, setNombre] = useState('')
  const [esPrivada, setEsPrivada] = useState(false)
  const [maxJugadores, setMaxJugadores] = useState(5)
  const [error, setError] = useState('')

  async function enviar(evento) {
    evento.preventDefault()
    setError('')

    if (nombre.trim() === '') {
      setError('Ponle un nombre a la sala.')
      return
    }

    try {
      // Crear nueva sala mediante POST /api/salas
      const sala = await crearSala({
        nombre: nombre.trim(),
        dueno: usuario ? usuario.nombre_usuario : 'invitado',
        es_privada: esPrivada,
        max_jugadores: maxJugadores
      })
      navigate('/sala/' + sala.sala_id)
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="crear-sala">
      <h1>Crear una sala</h1>

      <form onSubmit={enviar}>
        {error && <p className="aviso">{error}</p>}

        <p className="etiqueta">Nombre de la sala</p>
        <input
          className="campo"
          placeholder="Ruta del Mediterráneo"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />

        <p className="etiqueta">Visibilidad</p>
        <div className="opciones">
          <label className={esPrivada ? 'opcion' : 'opcion opcion--activa'}>
            <input type="radio" name="visibilidad" checked={!esPrivada} onChange={() => setEsPrivada(false)} />
            <span className="opcion__titulo">Pública</span>
            <span className="opcion__texto">Aparece en el listado y cualquier jugador puede unirse.</span>
          </label>

          <label className={esPrivada ? 'opcion opcion--activa' : 'opcion'}>
            <input type="radio" name="visibilidad" checked={esPrivada} onChange={() => setEsPrivada(true)} />
            <span className="opcion__titulo">Privada</span>
            <span className="opcion__texto">Solo se entra con el código de invitación.</span>
          </label>
        </div>

        <p className="etiqueta">Máximo de jugadores</p>
        <div className="cupos">
          {CUPOS.map((cupo) => (
            <button
              key={cupo}
              type="button"
              className={cupo === maxJugadores ? 'cupo cupo--activo' : 'cupo'}
              onClick={() => setMaxJugadores(cupo)}
            >
              {cupo}
            </button>
          ))}
        </div>

        {esPrivada && (
          <div className="nota-codigo">
            <p className="etiqueta">Al crear la sala</p>
            <p>
              Se generará un código de invitación que podrás compartir con los jugadores
              que quieras invitar.
            </p>
          </div>
        )}

        <div className="acciones">
          <Link to="/" className="boton">Cancelar</Link>
          <button type="submit" className="boton boton-naranja">Crear sala</button>
        </div>
      </form>
    </div>
  )
}

export default CrearSala
