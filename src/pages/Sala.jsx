import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation, Navigate, Link } from 'react-router-dom'
import { obtenerSala, unirseASala, marcarListo, salirDeSala, eliminarSala, iniciarPartida } from '../services/api.js'
import { conectarSocket } from '../services/socket.js'
import './Sala.css'

const SEGUNDOS_ACTUALIZACION = 3

function iniciales(nombre) {
  return nombre.slice(0, 2).toUpperCase()
}

function Sala({ usuario, salaActual, onEntrar, onIniciar, onSalir }) {
  const { salaId } = useParams()
  const navigate = useNavigate()
  // Código de invitación que se escribió en el inicio, para entrar a una sala privada
  const codigo = useLocation().state?.codigo
  const [sala, setSala] = useState(null)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [dentro, setDentro] = useState(false)

  const enOtraSala = salaActual !== null && salaActual.id !== salaId

  useEffect(() => {
    async function entrar() {
      try {
        const respuesta = usuario
          ? await unirseASala(salaId, codigo)
          : await obtenerSala(salaId)

        setSala({ ...respuesta })
        if (!usuario) return

        setDentro(true)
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

  // Mientras se espera, se vuelve a pedir la sala cada pocos segundos para ver quién
  // entra, quién está listo y si el dueño ya inició la partida
  useEffect(() => {
    if (!dentro) return

    function dejarLaSala(mensaje) {
      setDentro(false)
      onSalir()
      setError(mensaje)
    }

    const intervalo = setInterval(async () => {
      try {
        const actual = await obtenerSala(salaId)
        if (!actual.jugadores.some((j) => j.nombre_usuario === usuario.nombre_usuario)) {
          dejarLaSala('Ya no estás en esta sala.')
          return
        }
        setSala(actual)
        if (actual.estado === 'en_curso') {
          onIniciar(salaId, actual.partida_id)
        }
      } catch (e) {
        if (e.status === 404) {
          dejarLaSala('El dueño eliminó la sala.')
        }
      }
    }, SEGUNDOS_ACTUALIZACION * 1000)

    const socket = conectarSocket()
    const unirseAlCanal = () => socket?.emit('sala:unirse', salaId)

    function alActualizarSala(datos) {
      if (!datos) return
      if (datos.eliminada) {
        dejarLaSala('El dueño eliminó la sala.')
        return
      }
      if (datos.jugadores && !datos.jugadores.some((j) => j.nombre_usuario === usuario.nombre_usuario)) {
        dejarLaSala('Ya no estás en esta sala.')
        return
      }
      setSala((prev) => (
        prev
          ? { ...prev, ...datos, codigo_invitacion: datos.codigo_invitacion ?? prev.codigo_invitacion }
          : datos
      ))
      if (datos.estado === 'en_curso' && datos.partida_id) {
        setDentro(false)
        onIniciar(salaId, datos.partida_id)
        navigate('/juego')
      }
    }

    function alIniciarPartida(datos) {
      if (!datos?.partida_id) return
      setDentro(false)
      onIniciar(salaId, datos.partida_id)
      navigate('/juego')
    }

    if (socket) {
      unirseAlCanal()
      socket.on('connect', unirseAlCanal)
      socket.on('sala:actualizada', alActualizarSala)
      socket.on('partida:iniciada', alIniciarPartida)
    }

    return () => {
      clearInterval(intervalo)
      if (socket) {
        socket.off('connect', unirseAlCanal)
        socket.off('sala:actualizada', alActualizarSala)
        socket.off('partida:iniciada', alIniciarPartida)
        socket.emit('sala:salir', salaId)
      }
    }
  }, [dentro, salaId, usuario, onSalir, onIniciar, navigate])

  async function ejecutar(peticion) {
    try {
      const respuesta = await peticion()
      setSala({ ...respuesta })
      setAviso('')
    } catch (e) {
      setAviso(e.message)
    }
  }

  function expulsar(nombreUsuario) {
    ejecutar(() => salirDeSala(salaId, nombreUsuario))
  }

  function cambiarListo(valor) {
    ejecutar(() => marcarListo(salaId, usuario.nombre_usuario, valor))
  }

  async function salir() {
    if (sala && usuario) {
      try {
        if (usuario.nombre_usuario === sala.dueno) {
          await eliminarSala(salaId)
        } else {
          await salirDeSala(salaId, usuario.nombre_usuario)
        }
      } catch (e) {
        setAviso(e.message)
        return
      }
    }
    setDentro(false)
    onSalir()
    navigate('/')
  }

  async function empezar() {
    try {
      const partida = await iniciarPartida(salaId)
      setDentro(false)
      onIniciar(salaId, partida.partida_id)
      navigate('/juego')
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
    return <Navigate to="/juego" replace />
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

        {sala.codigo_invitacion && (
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
