import { useState, useEffect, useCallback } from 'react';
import {
  Routes, Route, Navigate, useLocation, useNavigate,
} from 'react-router-dom';
import Barra from './components/Barra.jsx';
import RutaPrivada from './components/RutaPrivada.jsx';
import RutaAdministrador from './components/RutaAdministrador.jsx';
import RutaModerador from './components/RutaModerador.jsx';
import Inicio from './pages/Inicio.jsx';
import Reglas from './pages/Reglas.jsx';
import Nosotros from './pages/Nosotros.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Juego from './pages/Juego/Juego.jsx';
import CrearSala from './pages/CrearSala.jsx';
import BuscarPartida from './pages/BuscarPartida.jsx';
import Sala from './pages/Sala.jsx';
import Perfil from './pages/Perfil.jsx';
import Estadisticas from './pages/Estadisticas.jsx';
import Admin from './pages/Admin.jsx';
import {
  obtenerSalaDelUsuario, registrarUsuario, iniciarSesion, registrarAlVencerSesion,
} from './services/api.js';
import { leerSesion, guardarSesion, borrarSesion } from './services/sesion.js';
import { conectarSocket, desconectarSocket } from './services/socket.js';

function App() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // La sesión guardada en localStorage se recupera al cargar la página
  const [usuarioActivo, setUsuarioActivo] = useState(() => leerSesion()?.usuario ?? null);

  const [salaActual, setSalaActual] = useState(null);

  // Mientras se consulta en qué sala o partida está el usuario (al recargar la página
  // o al iniciar sesión), el tablero espera en vez de mandar al inicio
  const [buscandoSala, setBuscandoSala] = useState(usuarioActivo !== null);

  const olvidarSesion = useCallback(() => {
    desconectarSocket();
    borrarSesion();
    setUsuarioActivo(null);
    setSalaActual(null);
  }, []);

  const cerrarSesionManual = useCallback(() => {
    olvidarSesion();
    navigate('/', { replace: true });
  }, [olvidarSesion, navigate]);

  // Una cuenta sancionada pierde la sesión y va al login, que muestra el motivo. El aviso
  // vive acá y no en el estado de la navegación: si estaba en una ruta privada, RutaPrivada
  // también redirige al login y esa redirección reemplazaría el estado.
  const [avisoSesion, setAvisoSesion] = useState('');

  const cerrarPorSancion = useCallback((mensaje) => {
    setAvisoSesion(mensaje || 'Tu cuenta fue sancionada.');
    olvidarSesion();
    navigate('/login', { replace: true });
  }, [olvidarSesion, navigate]);

  // Si el servidor rechaza el token guardado (venció o la cuenta ya no existe), la
  // sesión se cierra y las rutas privadas mandan al login. Si la cuenta fue sancionada,
  // llega el mensaje con el motivo.
  useEffect(() => {
    registrarAlVencerSesion((mensaje) => (mensaje ? cerrarPorSancion(mensaje) : olvidarSesion()));
    return () => registrarAlVencerSesion(() => {});
  }, [olvidarSesion, cerrarPorSancion]);

  // La sanción también llega por WebSocket en el momento en que un moderador la aplica,
  // aunque el usuario no esté haciendo nada. Y si alguien vuelve con una sesión guardada
  // de una cuenta sancionada, el servidor rechaza la conexión con el mismo motivo.
  useEffect(() => {
    if (!usuarioActivo) return undefined;
    const socket = conectarSocket();
    const alSancionar = ({ message }) => cerrarPorSancion(message);
    const alRechazar = (error) => {
      if (error.message === 'CUENTA_SANCIONADA') cerrarPorSancion(error.data?.message);
    };
    socket.on('cuenta:sancionada', alSancionar);
    socket.on('connect_error', alRechazar);
    return () => {
      socket.off('cuenta:sancionada', alSancionar);
      socket.off('connect_error', alRechazar);
    };
  }, [usuarioActivo, cerrarPorSancion]);

  useEffect(() => {
    async function buscarSuSala() {
      if (!usuarioActivo) return;

      try {
        const sala = await obtenerSalaDelUsuario(usuarioActivo.nombre_usuario);
        if (sala) {
          setSalaActual({
            id: String(sala.sala_id),
            enJuego: sala.estado === 'en_curso',
            partidaId: sala.partida_id,
          });
        }
      } catch {
        // Si no se puede consultar, el usuario simplemente parte sin sala
      } finally {
        setBuscandoSala(false);
      }
    }
    buscarSuSala();
  }, [usuarioActivo]);

  const abrirSesion = useCallback(({ usuario, token }) => {
    guardarSesion(usuario, token);
    setAvisoSesion('');
    setBuscandoSala(true);
    setUsuarioActivo(usuario);
    return usuario;
  }, []);

  // Si el servidor rechaza el registro o el login, el error sube al formulario
  const handleRegistro = useCallback(async (datosNuevoUsuario) => (
    abrirSesion(await registrarUsuario(datosNuevoUsuario))
  ), [abrirSesion]);

  const handleLogin = useCallback(async (identificador, password) => (
    abrirSesion(await iniciarSesion(identificador, password))
  ), [abrirSesion]);

  // Estas funciones se pasan a Sala y Juego, que las usan en sus efectos: se memorizan
  // para que esos efectos (y su suscripción al socket) no se rehagan en cada render
  const entrarASala = useCallback((id) => {
    setSalaActual({ id, enJuego: false });
  }, []);

  const iniciarPartida = useCallback((id, partidaId) => {
    setSalaActual({ id, enJuego: true, partidaId });
  }, []);

  const salirDeSala = useCallback(() => {
    setSalaActual(null);
  }, []);

  const suSala = salaActual && (
    <Navigate to={salaActual.enJuego ? '/juego' : `/sala/${salaActual.id}`} replace />
  );

  return (
    <>
      <Barra usuarioActivo={usuarioActivo} onCerrarSesion={cerrarSesionManual} />
      <main className={pathname === '/juego' ? 'principal--ancho' : undefined}>
        <Routes>
          <Route path="/" element={suSala || <Inicio usuario={usuarioActivo} />} />
          <Route path="/reglas" element={<Reglas />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/login" element={<Login onLogin={handleLogin} aviso={avisoSesion} />} />
          <Route path="/signup" element={<Signup onRegistro={handleRegistro} />} />
          <Route path="/registro" element={<Signup onRegistro={handleRegistro} />} />
          <Route path="/buscar-partida" element={suSala || <BuscarPartida usuario={usuarioActivo} />} />
          <Route path="/estadisticas" element={<Estadisticas usuario={usuarioActivo} />} />
          <Route
            path="/admin"
            element={(
              <RutaAdministrador usuario={usuarioActivo}>
                <Admin usuario={usuarioActivo} modo="administracion" />
              </RutaAdministrador>
            )}
          />
          <Route
            path="/moderacion"
            element={(
              <RutaModerador usuario={usuarioActivo}>
                <Admin usuario={usuarioActivo} modo="moderacion" />
              </RutaModerador>
            )}
          />
          <Route
            path="/perfil"
            element={(
              <RutaPrivada usuario={usuarioActivo}>
                <Perfil usuario={usuarioActivo} />
              </RutaPrivada>
            )}
          />
          <Route
            path="/crear-sala"
            element={(
              <RutaPrivada usuario={usuarioActivo}>
                {suSala || <CrearSala />}
              </RutaPrivada>
            )}
          />
          <Route
            path="/sala/:salaId"
            element={(
              <RutaPrivada usuario={usuarioActivo}>
                <Sala
                  usuario={usuarioActivo}
                  salaActual={salaActual}
                  onEntrar={entrarASala}
                  onIniciar={iniciarPartida}
                  onSalir={salirDeSala}
                />
              </RutaPrivada>
            )}
          />
          <Route
            path="/juego"
            element={(
              <RutaPrivada usuario={usuarioActivo}>
                <Juego
                  salaActual={salaActual}
                  buscandoSala={buscandoSala}
                  onSalir={salirDeSala}
                />
              </RutaPrivada>
            )}
          />
        </Routes>
      </main>

      <footer className="pie">
        <p>Conecta Europa · IIC2513 Tecnologías y Aplicaciones Web · 2026</p>
      </footer>
    </>
  );
}

export default App;
