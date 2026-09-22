import { Link } from 'react-router-dom'
import './Barra.css'

function Barra() {
  return (
    <header>
      <nav className="barra">
        <Link to="/">Conecta Europa</Link>
        <div className="links">
          <Link to="/reglas">Cómo se juega</Link>
          <Link to="/nosotros">Nosotros</Link>
          <Link to="/juego">Jugar</Link>
          <Link to="/login">Iniciar sesión</Link>
          <Link to="/registro">Registrarse</Link>
        </div>
      </nav>
    </header>
  )
}

export default Barra