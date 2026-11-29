import { useState, useEffect } from 'react';
import { obtenerHistorial, obtenerBitacora } from '../services/api.js';
import './Perfil.css';

const ETIQUETA_RESULTADO = {
  ganada: 'Ganada',
  perdida: 'Perdida',
  abandonada: 'Abandonada',
  cancelada: 'Cancelada',
  en_curso: 'En curso',
};

function fecha(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleDateString('es-CL');
}

function Perfil({ usuario }) {
  const [historial, setHistorial] = useState(null);
  const [bitacora, setBitacora] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let vigente = true;

    async function cargar() {
      try {
        const [h, b] = await Promise.all([
          obtenerHistorial(usuario.id),
          obtenerBitacora(usuario.id),
        ]);
        if (!vigente) return;
        setHistorial(h);
        setBitacora(b);
      } catch (e) {
        if (vigente) setError(e.message);
      }
    }

    cargar();
    return () => { vigente = false; };
  }, [usuario.id]);

  if (error) {
    return (
      <div className="perfil">
        <p className="aviso">{error}</p>
      </div>
    );
  }

  if (!historial || !bitacora) {
    return <div className="perfil"><p>Cargando tu perfil...</p></div>;
  }

  const { resumen, partidas } = historial;

  return (
    <div className="perfil">
      <h1>
        Perfil de
        {usuario.nombre_usuario}
      </h1>

      <section aria-label="Resumen de partidas">
        <ul className="perfil__cifras">
          <li>
            <strong>{resumen.partidas_jugadas}</strong>
            <span>Jugadas</span>
          </li>
          <li>
            <strong>{resumen.partidas_ganadas}</strong>
            <span>Ganadas</span>
          </li>
          <li>
            <strong>{resumen.partidas_perdidas}</strong>
            <span>Perdidas</span>
          </li>
          <li>
            <strong>{resumen.mejor_puntaje}</strong>
            <span>Mejor puntaje</span>
          </li>
          <li>
            <strong>{resumen.puntaje_promedio}</strong>
            <span>Promedio</span>
          </li>
        </ul>
      </section>

      <section aria-label="Historial de partidas">
        <h2>Historial de partidas</h2>
        {partidas.length === 0 ? (
          <p className="perfil__vacio">Todavía no has jugado ninguna partida.</p>
        ) : (
          <div className="tabla-scroll">
            <table className="tabla-historial">
              <thead>
                <tr>
                  <th>Partida</th>
                  <th>Resultado</th>
                  <th>Posición</th>
                  <th>Puntaje</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {partidas.map((p) => (
                  <tr key={p.partida_id}>
                    <td>
                      Partida
                      {p.partida_id}
                      {p.nombre_sala ? ` (${p.nombre_sala})` : ''}
                    </td>
                    <td>
                      <span className={`marca-resultado marca-resultado--${p.resultado}`}>
                        {ETIQUETA_RESULTADO[p.resultado]}
                      </span>
                    </td>
                    <td>{p.posicion ? `${p.posicion} de ${p.total_jugadores}` : '—'}</td>
                    <td>{p.puntaje}</td>
                    <td>{fecha(p.finalizada_en || p.jugada_en)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-label="Bitácora de acciones">
        <h2>Bitácora de acciones</h2>
        <ul className="perfil__cifras">
          <li>
            <strong>{bitacora.resumen.cartas_robadas}</strong>
            <span>Robos de cartas</span>
          </li>
          <li>
            <strong>{bitacora.resumen.rutas_construidas}</strong>
            <span>Rutas construidas</span>
          </li>
          <li>
            <strong>{bitacora.resumen.permisos_comprados}</strong>
            <span>Permisos comprados</span>
          </li>
        </ul>

        {bitacora.entradas.length === 0 ? (
          <p className="perfil__vacio">Aún no registras acciones en ninguna partida.</p>
        ) : (
          <ol className="perfil__acciones">
            {bitacora.entradas.map((e) => (
              <li key={e.jugada_id} className={`perfil__accion perfil__accion--${e.tipo_accion}`}>
                <span className="perfil__partida">
                  Partida
                  {e.partida_id}
                </span>
                <span className="perfil__turno">
                  T
                  {e.numero_turno}
                </span>
                <span className="perfil__texto">{e.descripcion}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

export default Perfil;
