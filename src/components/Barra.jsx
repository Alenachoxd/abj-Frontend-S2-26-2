import { Link } from 'react-router-dom'
import './Barra.css'

function Barra() {
  return (
    <header>
      <nav className="barra">
        <div className="marca">
          <Link to="/" className="logo">
            <img src="/logo.png" alt="Logo de Conecta Europa" className="logo-icono" />
            Conecta <span className="logo-naranja">Europa</span>
          </Link>
          <Link to="/juego" className="boton boton-probar">Probar juego</Link>
        </div>

        <div className="links">
          <Link to="/reglas">Cómo se juega</Link>
          <Link to="/nosotros">Nosotros</Link>
        </div>

        <div className="sesion">
          <Link to="/login">Iniciar sesión</Link>
          <Link to="/registro" className="boton boton-naranja">Registrarse</Link>
        </div>
      </nav>
    </header>
  )
}

export default Barra
