import { Link } from 'react-router-dom'
import './Barra.css'

// usuario llega desde App.jsx: null o undefined si nadie inició sesión
function Barra({ usuario, onCerrarSesion }) {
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

        {usuario ? (
          <div className="sesion">
            <span className="saludo">¡Hola, {usuario.nombre_usuario}!</span>
            <button type="button" className="boton boton-rojo" onClick={onCerrarSesion}>Cerrar sesión</button>
          </div>
        ) : (
          <div className="sesion">
            <Link to="/login">Iniciar sesión</Link>
            <Link to="/registro" className="boton boton-naranja">Registrarse</Link>
          </div>
        )}
      </nav>
    </header>
  )
}

export default Barra
