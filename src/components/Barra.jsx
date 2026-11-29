import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import './Barra.css';

function Barra({ usuarioActivo, usuario, onCerrarSesion }) {
  const sesion = usuarioActivo || usuario;
  const [menuAbierto, setMenuAbierto] = useState(false);
  const marca = useRef(null);

  // Mientras está abierto, se cierra con un clic fuera de él o con la tecla Escape
  useEffect(() => {
    if (!menuAbierto) return undefined;

    function clicAfuera(evento) {
      if (marca.current && !marca.current.contains(evento.target)) setMenuAbierto(false);
    }
    function teclaEscape(evento) {
      if (evento.key === 'Escape') setMenuAbierto(false);
    }

    document.addEventListener('mousedown', clicAfuera);
    document.addEventListener('keydown', teclaEscape);
    return () => {
      document.removeEventListener('mousedown', clicAfuera);
      document.removeEventListener('keydown', teclaEscape);
    };
  }, [menuAbierto]);

  return (
    <header>
      <nav className="barra">
        <div className="marca" ref={marca}>
          <button
            type="button"
            className="logo"
            aria-expanded={menuAbierto}
            aria-controls="menu-principal"
            onClick={() => setMenuAbierto(!menuAbierto)}
          >
            <img src="/logo.png" alt="Logo de Conecta Europa" className="logo-icono" />
            Conecta
            {' '}
            <span className="logo-naranja">Europa</span>
            <span className={menuAbierto ? 'logo-flecha logo-flecha--abierta' : 'logo-flecha'} aria-hidden="true">▾</span>
          </button>

          {menuAbierto && (
            // Elegir una opción navega a otra página y cierra el menú
            <ul id="menu-principal" className="menu-desplegable">
              <li><Link to="/" onClick={() => setMenuAbierto(false)}>Inicio</Link></li>
              <li><Link to="/reglas" onClick={() => setMenuAbierto(false)}>Cómo se juega</Link></li>
              <li><Link to="/estadisticas" onClick={() => setMenuAbierto(false)}>Estadísticas</Link></li>
              <li><Link to="/nosotros" onClick={() => setMenuAbierto(false)}>Nosotros</Link></li>
            </ul>
          )}
        </div>

        <div className="links">
          <Link to="/buscar-partida" className="boton boton-contorno">Buscar partida</Link>
          <Link to="/crear-sala" className="boton boton-contorno">Crear sala</Link>
          <Link to="/estadisticas" className="boton boton-contorno">Estadísticas</Link>
        </div>

        {sesion ? (
          <div className="sesion">
            {sesion.rol === 'administrador' && (
              <Link to="/admin" className="boton boton-contorno">Panel admin</Link>
            )}
            {sesion.rol === 'moderador' && (
              <Link to="/moderacion" className="boton boton-contorno">Panel moderación</Link>
            )}
            <Link to="/perfil" className="saludo">
              {`¡Hola, ${sesion.nombre_usuario}!`}
            </Link>
            <button type="button" className="boton boton-rojo" onClick={onCerrarSesion}>
              Cerrar sesión
            </button>
          </div>
        ) : (
          <div className="sesion">
            <Link to="/login">Iniciar sesión</Link>
            <Link to="/signup" className="boton boton-naranja">
              Registrarse
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}

export default Barra;
