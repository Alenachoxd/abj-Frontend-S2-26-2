import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Barra from './components/Barra.jsx'
import Inicio from './pages/Inicio.jsx'
import Reglas from './pages/Reglas.jsx'
import Nosotros from './pages/Nosotros.jsx'
import Login from './pages/Login.jsx'
import Registro from './pages/Registro.jsx'
import Juego from './pages/Juego/Juego.jsx'
import CrearSala from './pages/CrearSala.jsx'
import Sala from './pages/Sala.jsx'
import { obtenerSalaDelUsuario } from './services/api.js'

function App() {
  // La partida usa todo el ancho de la pantalla; el resto de las páginas, el ancho de lectura
  const { pathname } = useLocation()

  // Sesión simulada: null mientras nadie haya iniciado sesión
  const [usuario, setUsuario] = useState(null)

  // Sala en la que está el usuario: null si no está en ninguna.
  // Si está en una, se guarda { id: '11', enJuego: false }
  const [salaActual, setSalaActual] = useState(null)

  // Al entrar se le pregunta al servidor si el jugador ya está en una sala o en una
  // partida, para mandarlo de vuelta a donde estaba
  useEffect(() => {
    async function buscarSuSala() {
      if (!usuario) return

      const sala = await obtenerSalaDelUsuario(usuario.nombre_usuario)
      if (sala) {
        setSalaActual({ id: String(sala.sala_id), enJuego: sala.estado === 'en_curso' })
      }
    }
    buscarSuSala()
  }, [usuario])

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
    setUsuario(null)
    setSalaActual(null)
  }

  // Si el usuario ya está en una sala o en una partida, vuelve a donde estaba
  const suSala = salaActual && (
    <Navigate to={salaActual.enJuego ? '/juego' : '/sala/' + salaActual.id} replace />
  )

  return (
    <>
      <Barra usuario={usuario} onCerrarSesion={cerrarSesion} />
      <main className={pathname === '/juego' ? 'principal--ancho' : undefined}>
        <Routes>
          <Route path="/" element={suSala || <Inicio usuario={usuario} />} />
          <Route path="/reglas" element={<Reglas />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/crear-sala" element={suSala || <CrearSala usuario={usuario} />} />
          <Route
            path="/sala/:salaId"
            element={
              <Sala
                usuario={usuario}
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
