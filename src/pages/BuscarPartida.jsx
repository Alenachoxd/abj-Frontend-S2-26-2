import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { obtenerSalasPublicas, buscarSalaPorCodigo } from '../services/api.js'
import './BuscarPartida.css'

function BuscarPartida({ usuario }) {
  const navigate = useNavigate()
  const [salas, setSalas] = useState([])
  const [codigo, setCodigo] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    async function cargarSalas() {
      try {
        const respuesta = await obtenerSalasPublicas()
        setSalas(respuesta)
      } catch {
        setError('No pudimos cargar las salas. Intenta de nuevo más tarde.')
      }
    }
    cargarSalas()
  }, [])

  async function buscarSala(evento) {
    evento.preventDefault()

    if (codigo.trim() === '') {
      setError('Escribe el código de invitación.')
      return
    }

    try {
      // El código viaja a la sala, que lo necesita para unirse si es privada
      const sala = await buscarSalaPorCodigo(codigo)
      if (!sala) {
        setError('No encontramos ninguna sala con ese código.')
        return
      }
      navigate('/sala/' + sala.sala_id, { state: { codigo: codigo.trim() } })
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <section className="buscar-partida">
      <p className="etiqueta">Salas abiertas</p>
      <h1>Buscar partida</h1>

      {error && <p className="aviso">{error}</p>}

      {usuario && (
        <form className="buscador" onSubmit={buscarSala}>
          <label htmlFor="codigo">¿Te invitaron a una sala privada?</label>
          <div className="buscador__fila">
            <input
              id="codigo"
              placeholder="Código de invitación"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
            />
            <button type="submit" className="boton boton-naranja">Entrar</button>
          </div>
        </form>
      )}

      <h2>¡Hay partidas esperando jugadores!</h2>

      <div className="tabla-scroll">
        <table className="tabla-salas">
          <thead>
            <tr>
              <th>Sala</th>
              <th>Creador</th>
              <th>Jugadores</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {salas.map((sala) => (
              <tr key={sala.sala_id}>
                <td>{sala.nombre}</td>
                <td>@{sala.dueno}</td>
                <td>{sala.jugadores.length} / {sala.max_jugadores}</td>
                <td>
                  {sala.estado === 'en_curso'
                    ? 'En juego'
                    : sala.jugadores.length === sala.max_jugadores
                      ? 'Sala llena'
                      : 'Abierta'}
                </td>
                <td>
                  {sala.estado === 'en_espera' && sala.jugadores.length < sala.max_jugadores
                    ? usuario
                      ? <Link to={'/sala/' + sala.sala_id} className="boton boton-naranja">Unirse</Link>
                      : (
                        <span className="acceso">
                          <Link to="/login" className="boton">Iniciar sesión</Link>
                          <Link to="/registro" className="boton boton-naranja">Registrarse</Link>
                        </span>
                      )
                    : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default BuscarPartida
