import { useState, useEffect } from 'react'
import { useParams, useNavigate, Navigate, Link } from 'react-router-dom'
import { obtenerSala, unirseASala, marcarListo, salirDeSala, eliminarSala, iniciarSala } from '../services/api.js'
import './Sala.css'

function iniciales(nombre) {
  return nombre.slice(0, 2).toUpperCase()
}

function Sala({ usuario, salaActual, onEntrar, onIniciar, onSalir }) {
  const { salaId } = useParams()
  const navigate = useNavigate()
  const [sala, setSala] = useState(null)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')

  const enOtraSala = salaActual !== null && String(salaActual.id) !== String(salaId)

  useEffect(() => {
    async function entrar() {
      try {
        // Unirse a la sala mediante POST /api/salas/:id/unirse (o consultar GET /api/salas/:id si es visitante)
        const respuesta = usuario
          ? await unirseASala(salaId, usuario.nombre_usuario)
          : await obtenerSala(salaId)

        setSala({ ...respuesta })
        if (respuesta.estado === 'en_curso') {
          onIniciar(salaId, respuesta.partida_id)
        } else {
          onEntrar(salaId)
        }
      } catch (e) {
        setError(e.message)
      }
    }

    if (!enOtraSala) {
      entrar()
    }
  }, [salaId])

  async function expulsar(nombreUsuario) {
    try {
      const respuesta = await salirDeSala(salaId, nombreUsuario)
      setSala({ ...respuesta })
      setAviso('')
    } catch (e) {
      setAviso(e.message)
    }
  }

  async function cambiarListo(valor) {
    try {
      const respuesta = await marcarListo(salaId, usuario.nombre_usuario, valor)
      setSala({ ...respuesta })
      setAviso('')
    } catch (e) {
      setAviso(e.message)
    }
  }

  async function salir() {
    try {
      if (sala && usuario) {
        if (usuario.nombre_usuario === sala.dueno) {
          await eliminarSala(salaId)
        } else {
          await salirDeSala(salaId, usuario.nombre_usuario)
        }
      }
      onSalir()
      navigate('/')
    } catch (e) {
      setAviso(e.message)
    }
  }

  async function empezar() {
    try {
      // POST /api/salas/:id/iniciar -> recibe { partida_id, estado } y redirige al tablero activo
      const respuesta = await iniciarSala(salaId)
      const partidaId = respuesta.partida_id
      onIniciar(salaId, partidaId)
      navigate(partidaId ? `/juego/${partidaId}` : '/juego')
    } catch (e) {
      setAviso(e.message)
    }
  }

  if (enOtraSala) {
    return <Navigate to={'/sala/' + salaActual.id} replace />
  }

  if (error) {
    return (
      <div className="sala sala__error">
        <p className="aviso">{error}</p>
        <Link to="/" className="boton">Volver al inicio</Link>
      </div>
    )
  }

  if (!sala) {
    return <p className="sala__error">Cargando sala...</p>
  }

  if (sala.estado === 'en_curso') {
    const destinoJuego = sala.partida_id ? `/juego/${sala.partida_id}` : '/juego'
    return <Navigate to={destinoJuego} replace />
  }

  const soyDueno = usuario && usuario.nombre_usuario === sala.dueno
  const yo = usuario && sala.jugadores.find((j) => j.nombre_usuario === usuario.nombre_usuario)
  const cuposLibres = sala.max_jugadores - sala.jugadores.length

  return (
    <div className="sala">
      <div className="sala__encabezado">
        <h1>
          {sala.nombre}
          {sala.es_privada && <span className="chip chip--privada">Privada</span>}
        </h1>

        {sala.es_privada && (
          <p className="codigo">
            <span className="etiqueta">Código</span>
            <span className="codigo__valor">{sala.codigo_invitacion}</span>
          </p>
        )}
      </div>

      <p className="etiqueta sala__conteo">
        Jugadores en la sala — {sala.jugadores.length} de {sala.max_jugadores}
      </p>

      <ul className="jugadores">
        {sala.jugadores.map((jugador) => (
          <li
            key={jugador.nombre_usuario}
            className={jugador === yo ? 'jugador jugador--yo' : 'jugador'}
          >
            <span className="jugador__avatar">{iniciales(jugador.nombre_usuario)}</span>
            <span className="jugador__nombre">
              @{jugador.nombre_usuario}
              {jugador === yo && <span className="jugador__tu"> (tú)</span>}
            </span>
            <span className="jugador__chips">
              {jugador.nombre_usuario === sala.dueno && <span className="chip">Dueño</span>}
              <span className={jugador.listo ? 'chip chip--listo' : 'chip'}>
                {jugador.listo ? 'Listo' : 'No listo'}
              </span>
            </span>

            {soyDueno && jugador.nombre_usuario !== sala.dueno && (
              <button
                type="button"
                className="jugador__sacar"
                onClick={() => expulsar(jugador.nombre_usuario)}
              >
                Expulsar
              </button>
            )}
          </li>
        ))}

        {Array.from({ length: cuposLibres }).map((_, i) => (
          <li key={i} className="jugador jugador--vacio">Esperando jugador...</li>
        ))}
      </ul>

      <div className="sala__pie">
        {aviso && <p className="aviso">{aviso}</p>}

        <div className="acciones">
          {yo && (
            <button type="button" className="boton" onClick={() => cambiarListo(!yo.listo)}>
              {yo.listo ? 'Ya no estoy listo' : 'Estoy listo'}
            </button>
          )}

          <button type="button" className="boton boton-rojo" onClick={salir}>
            {soyDueno ? 'Eliminar sala' : 'Salir de la sala'}
          </button>

          {soyDueno && (
            <button
              type="button"
              className="boton boton-naranja"
              onClick={empezar}
            >
              Iniciar partida
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default Sala
