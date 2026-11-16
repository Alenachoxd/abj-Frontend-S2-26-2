import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Barra from './components/Barra.jsx'
import Inicio from './pages/Inicio.jsx'
import Reglas from './pages/Reglas.jsx'
import Nosotros from './pages/Nosotros.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import Juego from './pages/Juego/Juego.jsx'
import CrearSala from './pages/CrearSala.jsx'
import BuscarPartida from './pages/BuscarPartida.jsx'
import Sala from './pages/Sala.jsx'
import { obtenerSalaDelUsuario, registrarUsuario, iniciarSesion, fijarSesion } from './services/api.js'
import { desconectarSocket } from './services/socket.js'

function App() {
  const { pathname } = useLocation()

  const [usuarioActivo, setUsuarioActivo] = useState(null)

  const [salaActual, setSalaActual] = useState(null)

  useEffect(() => {
    async function buscarSuSala() {
      if (!usuarioActivo) return

      try {
        const sala = await obtenerSalaDelUsuario(usuarioActivo.nombre_usuario)
        if (sala) {
          setSalaActual({
            id: String(sala.sala_id),
            enJuego: sala.estado === 'en_curso',
            partidaId: sala.partida_id,
          })
        }
      } catch {
        // Si no se puede consultar, el usuario simplemente parte sin sala
      }
    }
    buscarSuSala()
  }, [usuarioActivo])

  function abrirSesion(usuario) {
    fijarSesion(usuario)
    setUsuarioActivo(usuario)
  }

  // Si el servidor rechaza el registro o el login, el error sube al formulario
  async function handleRegistro(datosNuevoUsuario) {
    const nuevoUsuario = await registrarUsuario(datosNuevoUsuario)
    abrirSesion(nuevoUsuario)
    return nuevoUsuario
  }

  async function handleLogin(identificador, password) {
    const usuario = await iniciarSesion(identificador, password)
    abrirSesion(usuario)
    return usuario
  }

  function entrarASala(id) {
    setSalaActual({ id: id, enJuego: false })
  }

  function iniciarPartida(id, partidaId) {
    setSalaActual({ id: id, enJuego: true, partidaId: partidaId })
  }

  function salirDeSala() {
    setSalaActual(null)
  }

  function cerrarSesion() {
    desconectarSocket()
    fijarSesion(null)
    setUsuarioActivo(null)
    setSalaActual(null)
  }

  const suSala = salaActual && (
    <Navigate to={salaActual.enJuego ? '/juego' : '/sala/' + salaActual.id} replace />
  )

  return (
    <>
      <Barra usuarioActivo={usuarioActivo} onCerrarSesion={cerrarSesion} />
      <main className={pathname === '/juego' ? 'principal--ancho' : undefined}>
        <Routes>
          <Route path="/" element={suSala || <Inicio usuario={usuarioActivo} />} />
          <Route path="/reglas" element={<Reglas />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/signup" element={<Signup onRegistro={handleRegistro} />} />
          <Route path="/registro" element={<Signup onRegistro={handleRegistro} />} />
          <Route path="/buscar-partida" element={suSala || <BuscarPartida usuario={usuarioActivo} />} />
          {/* Crear una sala exige sesión iniciada */}
          <Route
            path="/crear-sala"
            element={suSala || (usuarioActivo ? <CrearSala /> : <Navigate to="/login" replace />)}
          />
          <Route
            path="/sala/:salaId"
            element={
              <Sala
                usuario={usuarioActivo}
                salaActual={salaActual}
                onEntrar={entrarASala}
                onIniciar={iniciarPartida}
                onSalir={salirDeSala}
              />
            }
          />
          <Route
            path="/juego"
            element={<Juego usuario={usuarioActivo} salaActual={salaActual} onSalir={salirDeSala} />}
          />
        </Routes>
      </main>

      <footer className="pie">
        <p>Conecta Europa · IIC2513 Tecnologías y Aplicaciones Web · 2026</p>
      </footer>
    </>
  )
}

export default App
