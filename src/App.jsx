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
import Sala from './pages/Sala.jsx'
import { obtenerSalaDelUsuario } from './services/api.js'
import mockUsuarios from './data/mockUsuarios.json'

function App() {
  const { pathname } = useLocation()

  const [usuariosRegistrados, setUsuariosRegistrados] = useState(() => {
    try {
      const guardados = localStorage.getItem('conecta_europa_usuarios')
      if (guardados) {
        const parseados = JSON.parse(guardados)
        if (Array.isArray(parseados) && parseados.length > 0) {
          return parseados
        }
      }
    } catch {
      // Si localStorage no está disponible, se utiliza el mock en memoria
    }
    return mockUsuarios
  })

  const [usuarioActivo, setUsuarioActivo] = useState(null)

  const [salaActual, setSalaActual] = useState(null)

  useEffect(() => {
    async function buscarSuSala() {
      if (!usuarioActivo) return

      const sala = await obtenerSalaDelUsuario(usuarioActivo.nombre_usuario)
      if (sala) {
        setSalaActual({ id: String(sala.sala_id), enJuego: sala.estado === 'en_curso' })
      }
    }
    buscarSuSala()
  }, [usuarioActivo])

  function handleRegistro(datosNuevoUsuario) {
    const nuevoUsuario = {
      id: Date.now(),
      nombre_usuario: datosNuevoUsuario.nombre_usuario.trim(),
      email: datosNuevoUsuario.email.trim(),
      password: datosNuevoUsuario.password,
      rol: datosNuevoUsuario.rol || 'Jugador',
    }

    setUsuariosRegistrados((prev) => {
      const actualizados = [...prev, nuevoUsuario]
      try {
        localStorage.setItem('conecta_europa_usuarios', JSON.stringify(actualizados))
      } catch {
        // Ignorar errores de almacenamiento del navegador
      }
      return actualizados
    })
    setUsuarioActivo(nuevoUsuario)
    return nuevoUsuario
  }

  function handleLogin(identificador, password) {
    const idLimpio = identificador.trim().toLowerCase()

    const usuarioEncontrado = usuariosRegistrados.find(
      (u) =>
        u.email.toLowerCase() === idLimpio ||
        u.nombre_usuario.toLowerCase() === idLimpio
    )

    const passwordValida =
      Boolean(usuarioEncontrado) && usuarioEncontrado.password === password

    if (usuarioEncontrado && passwordValida) {
      setUsuarioActivo(usuarioEncontrado)
      return true
    }

    return false
  }

  function entrarASala(id) {
    setSalaActual({ id: id, enJuego: false })
  }

  function iniciarPartida(id) {
    setSalaActual({ id: id, enJuego: true })
  }

  function salirDeSala() {
    setSalaActual(null)
  }

  function cerrarSesion() {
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
          <Route path="/login" element={<Login onLogin={handleLogin} usuarios={usuariosRegistrados} />} />
          <Route path="/signup" element={<Signup onRegistro={handleRegistro} />} />
          <Route path="/registro" element={<Signup onRegistro={handleRegistro} />} />
          <Route path="/crear-sala" element={suSala || <CrearSala usuario={usuarioActivo} />} />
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
          <Route path="/juego" element={<Juego />} />
        </Routes>
      </main>

      <footer className="pie">
        <p>Conecta Europa · IIC2513 Tecnologías y Aplicaciones Web · 2026</p>
      </footer>
    </>
  )
}

export default App
