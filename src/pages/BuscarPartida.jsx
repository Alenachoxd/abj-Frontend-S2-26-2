import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { obtenerSalasPublicas, buscarSalaPorCodigo } from '../services/api.js';
import { conectarSocket } from '../services/socket.js';
import './BuscarPartida.css';

function etiquetaEstadoSala(sala) {
  if (sala.estado === 'en_curso') return 'En juego';
  if (sala.jugadores.length === sala.max_jugadores) return 'Sala llena';
  return 'Abierta';
}

function accionSala(sala, usuario) {
  if (sala.estado !== 'en_espera' || sala.jugadores.length >= sala.max_jugadores) return null;
  if (usuario) {
    return <Link to={`/sala/${sala.sala_id}`} className="boton boton-naranja">Unirse</Link>;
  }
  return (
    <span className="acceso">
      <Link to="/login" className="boton">Iniciar sesión</Link>
      <Link to="/registro" className="boton boton-naranja">Registrarse</Link>
    </span>
  );
}

function BuscarPartida({ usuario }) {
  const navigate = useNavigate();
  const [salas, setSalas] = useState([]);
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState('');

  // El listado se mantiene al día por WebSocket: el servidor avisa en el canal lobby cada
  // vez que una sala se crea, cambia de jugadores, empieza, termina o se elimina. Al
  // confirmar la suscripción (también tras una reconexión) se vuelve a pedir el listado.
  // Se rehace al iniciar o cerrar sesión, porque el socket se reconecta con otro token.
  useEffect(() => {
    let vigente = true;

    async function cargarSalas() {
      try {
        const respuesta = await obtenerSalasPublicas();
        if (vigente) setSalas(respuesta);
      } catch {
        if (vigente) setError('No pudimos cargar las salas. Intenta de nuevo más tarde.');
      }
    }

    const socket = conectarSocket();
    const unirseAlLobby = () => socket.emit('lobby:unirse', null, cargarSalas);

    cargarSalas();
    unirseAlLobby();
    socket.on('connect', unirseAlLobby);
    socket.on('salas:actualizadas', cargarSalas);

    return () => {
      vigente = false;
      socket.off('connect', unirseAlLobby);
      socket.off('salas:actualizadas', cargarSalas);
      socket.emit('lobby:salir');
    };
  }, [usuario]);

  async function buscarSala(evento) {
    evento.preventDefault();

    if (codigo.trim() === '') {
      setError('Escribe el código de invitación.');
      return;
    }

    try {
      // El código viaja a la sala, que lo necesita para unirse si es privada
      const sala = await buscarSalaPorCodigo(codigo);
      if (!sala) {
        setError('No encontramos ninguna sala con ese código.');
        return;
      }
      navigate(`/sala/${sala.sala_id}`, { state: { codigo: codigo.trim() } });
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <section className="buscar-partida">
      <p className="etiqueta">Salas abiertas</p>
      <h1>Buscar partida</h1>

      {error && <p className="aviso">{error}</p>}

      {usuario && (
        <form className="buscador" onSubmit={buscarSala}>
          <label htmlFor="codigo">¿Te invitaron a una sala privada?</label>
          <div className="buscador__fila">
            <input
              id="codigo"
              placeholder="Código de invitación"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
            />
            <button type="submit" className="boton boton-naranja">Entrar</button>
          </div>
        </form>
      )}

      <h2>¡Hay partidas esperando jugadores!</h2>

      <div className="tabla-scroll">
        <table className="tabla-salas">
          <thead>
            <tr>
              <th>Sala</th>
              <th>Creador</th>
              <th>Jugadores</th>
              <th>Estado</th>
              <th aria-label="Acción" />
            </tr>
          </thead>
          <tbody>
            {salas.map((sala) => (
              <tr key={sala.sala_id}>
                <td>{sala.nombre}</td>
                <td>
                  @
                  {sala.dueno}
                </td>
                <td>
                  {sala.jugadores.length}
                  {' '}
                  /
                  {' '}
                  {sala.max_jugadores}
                </td>
                <td>{etiquetaEstadoSala(sala)}</td>
                <td>{accionSala(sala, usuario)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default BuscarPartida;
