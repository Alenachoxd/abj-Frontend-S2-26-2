import { Routes, Route, useLocation } from 'react-router-dom'
import Barra from './components/Barra.jsx'
import Inicio from './pages/Inicio.jsx'
import Reglas from './pages/Reglas.jsx'
import Nosotros from './pages/Nosotros.jsx'
import Login from './pages/Login.jsx'
import Registro from './pages/Registro.jsx'
import Juego from './pages/Juego/Juego.jsx'

function App() {
  // La partida usa todo el ancho de la pantalla; el resto de las páginas, el ancho de lectura
  const { pathname } = useLocation()

  return (
    <>
      <Barra />
      <main className={pathname === '/juego' ? 'principal--ancho' : undefined}>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/reglas" element={<Reglas />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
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