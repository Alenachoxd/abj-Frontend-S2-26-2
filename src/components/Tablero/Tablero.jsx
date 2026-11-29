import { useMemo } from 'react';
import { calcularGeometria, ESCALA_X } from './geometriaRutas.js';
import {
  TIERRA, AGUAS_INTERIORES, GRILLA, CASILLAS_PUNTAJE,
  MAPA_ANCHO, MAPA_ALTO, MAPA_ESCALA,
} from './mapaBase.js';
import FichaCarretera, { DefinicionesFicha } from '../FichaCarretera/FichaCarretera.jsx';
import './Tablero.css';

// Tablero del juego. Recibe la configuración fija del mapa (GET /api/tablero) y el
// EstadoPartida (GET /api/partidas/{id}) definidos en el protocolo del README.
function Tablero({
  tablero,
  estado,
  rutaSeleccionadaId = null,
  onSeleccionarRuta,
  ciudadesResaltadas = [],
  mostrarGrilla = true,
}) {
  const geometria = useMemo(() => calcularGeometria(tablero), [tablero]);

  const ciudadesPorId = useMemo(
    () => Object.fromEntries(tablero.ciudades.map((c) => [c.id, c])),
    [tablero],
  );
  const rutasPorId = useMemo(
    () => Object.fromEntries(tablero.rutas.map((r) => [r.id, r])),
    [tablero],
  );

  const jugadores = estado?.jugadores ?? [];
  const jugadorEnTurno = estado?.turno?.jugador_id ?? null;
  const jugadoresPorId = Object.fromEntries(jugadores.map((j) => [j.jugador_id, j]));

  const duenoDeRuta = Object.fromEntries(
    (estado?.rutas_reclamadas ?? []).map((r) => [r.ruta_id, jugadoresPorId[r.jugador_id]]),
  );
  const permisosDeRuta = {};
  (estado?.permisos_circulacion ?? []).forEach((p) => {
    const jugador = jugadoresPorId[p.jugador_id];
    if (jugador) {
      permisosDeRuta[p.ruta_id] = [...(permisosDeRuta[p.ruta_id] ?? []), jugador];
    }
  });

  const seleccionar = (rutaId) => {
    if (onSeleccionarRuta) onSeleccionarRuta(rutaId === rutaSeleccionadaId ? null : rutaId);
  };

  const descripcionRuta = (ruta) => {
    const a = ciudadesPorId[ruta.ciudad_a_id].nombre;
    const b = ciudadesPorId[ruta.ciudad_b_id].nombre;
    const dueno = duenoDeRuta[ruta.id];
    const tipo = ruta.es_puente ? 'puente' : 'ruta';
    const estadoRuta = dueno ? `construida por ${dueno.nombre_usuario}` : 'disponible';
    const permisos = permisosDeRuta[ruta.id] ?? [];
    const conPermiso = permisos.length
      ? `; permiso de circulación de ${permisos.map((j) => j.nombre_usuario).join(', ')}`
      : '';
    return `${a} – ${b}: ${tipo} ${ruta.color} de ${ruta.longitud}, ${estadoRuta}${conPermiso}`;
  };

  const puentes = geometria.rutas.filter((r) => r.puente);

  return (
    <figure className="tablero">
      <svg className="tablero__svg" viewBox="0 0 1920 1080" role="group" aria-label="Tablero de Conecta Europa">
        <defs>
          <DefinicionesFicha />
          <pattern id="tablero-mar" width="52" height="52" patternUnits="userSpaceOnUse">
            <rect className="tablero__mar-fondo" width="52" height="52" />
            <path className="tablero__mar-linea" d="M0 0 H52 M0 0 V52" />
          </pattern>
          <pattern id="tablero-tierra" width="15" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <rect className="tablero__tierra-fondo" width="15" height="15" />
            <path className="tablero__tierra-linea" d="M0 0 V15" />
          </pattern>
          <pattern id="tablero-placa" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect className="tablero__placa-fondo" width="10" height="10" />
            <path className="tablero__placa-linea" d="M0 0 V10" />
          </pattern>
          <radialGradient id="tablero-vineta" cx="50%" cy="48%" r="72%">
            <stop className="tablero__vineta-centro" offset="55%" />
            <stop className="tablero__vineta-borde" offset="100%" />
          </radialGradient>
          <clipPath id="tablero-recorte">
            <rect x="0" y="0" width={MAPA_ANCHO} height={MAPA_ALTO} />
          </clipPath>
        </defs>

        {/* Marco metálico */}
        <rect className="tablero__fondo" x="0" y="0" width="1920" height="1080" />
        <rect className="tablero__placa" x="4" y="4" width="1912" height="1072" />
        <rect className="tablero__marco-interior" x="14" y="14" width="1892" height="1052" />

        {/* Casillas numeradas del borde (los puntajes se mantienen ocultos hasta el final) */}
        <g className="tablero__marcador">
          {CASILLAS_PUNTAJE.map((c) => (
            <g
              key={c.numero}
              className={c.destacada ? 'tablero__puntaje tablero__puntaje--destacada' : 'tablero__puntaje'}
              transform={`translate(${c.x} ${c.y})`}
            >
              <rect x="-19" y="-17" width="38" height="34" rx="4" />
              <text x="0" y="6">{c.numero}</text>
            </g>
          ))}
        </g>

        <g transform="translate(50 50)">
          <rect className="tablero__borde-mapa" x="-1" y="-1" width="1822" height="982" />
          <g clipPath="url(#tablero-recorte)" transform={`scale(${MAPA_ESCALA})`}>
            <rect className="tablero__mar" x="0" y="0" width={MAPA_ANCHO} height={MAPA_ALTO} />

            <g transform={`scale(${ESCALA_X} 1)`}>
              {TIERRA.map((d) => <path key={d} className="tablero__tierra" d={d} />)}
              {AGUAS_INTERIORES.map((d) => (
                <path key={d} className="tablero__agua-interior" d={d} />
              ))}
            </g>

            {mostrarGrilla && (
              <g className="tablero__grilla">
                {GRILLA.map((l) => (
                  <line
                    key={`${l.x1}-${l.y1}-${l.x2}-${l.y2}`}
                    x1={l.x1}
                    y1={l.y1}
                    x2={l.x2}
                    y2={l.y2}
                  />
                ))}
              </g>
            )}

            {/* Puentes: sombra, tablero, barandas y pilares */}
            {puentes.map((r) => <path key={r.id} className="tablero__puente-sombra" d={r.puente.tablero} />)}
            {puentes.map((r) => <path key={r.id} className="tablero__puente-tablero" d={r.puente.tablero} />)}
            {puentes.map((r) => r.puente.barandas.map((d) => (
              <path key={`${r.id}-b-${d}`} className="tablero__puente-baranda" d={d} />
            )))}
            {puentes.map((r) => r.puente.pilares.map((p) => (
              <g key={`${r.id}-p-${p.x}-${p.y}`} transform={`translate(${p.x} ${p.y}) rotate(${p.a})`}>
                <rect className="tablero__puente-pilar" x="-6" y="-31" width="12" height="62" />
              </g>
            )))}

            {/* Rutas: cada una agrupa sus casillas y es seleccionable */}
            {geometria.rutas.map((r) => {
              const ruta = rutasPorId[r.id];
              const dueno = duenoDeRuta[r.id];
              const clases = ['tablero__ruta', `tablero__ruta--${r.color}`];
              if (r.esPuente) clases.push('tablero__ruta--puente');
              if (dueno) clases.push('tablero__ruta--reclamada');
              if (dueno && dueno.jugador_id === jugadorEnTurno) clases.push('tablero__ruta--del-turno');
              if (r.id === rutaSeleccionadaId) clases.push('tablero__ruta--seleccionada');
              return (
                <g
                  key={r.id}
                  className={clases.join(' ')}
                  role="button"
                  tabIndex={0}
                  aria-pressed={r.id === rutaSeleccionadaId}
                  aria-label={descripcionRuta(ruta)}
                  onClick={() => seleccionar(r.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); seleccionar(r.id); }
                  }}
                >
                  <title>{descripcionRuta(ruta)}</title>
                  {r.casillas.map((s) => (
                    <g key={`${r.id}-c-${s.x}-${s.y}`} transform={`translate(${s.x} ${s.y}) rotate(${s.a})`}>
                      <rect className="tablero__casilla" x="-31" y="-12" width="62" height="24" rx="4" />
                      <rect className="tablero__casilla-interior" x="-24" y="-6" width="48" height="12" rx="2" />
                      {dueno && (
                        <FichaCarretera paleta={dueno.color_jugador} />
                      )}
                    </g>
                  ))}
                </g>
              );
            })}

            {/* Insignias de permiso, en una capa encima de todas las rutas */}
            <g className="tablero__permisos">
              {geometria.rutas.filter((r) => permisosDeRuta[r.id]).map((r) => {
                const centro = r.casillas[Math.floor(r.casillas.length / 2)];
                return permisosDeRuta[r.id].map((j, i) => (
                  <g key={`${r.id}-${j.jugador_id}`} className="tablero__permiso" transform={`translate(${centro.x + i * 50} ${centro.y - 46})`}>
                    <line className={`tablero__permiso-guia trazo-jugador--${j.color_jugador}`} x1={-i * 50} y1="46" x2="0" y2="0" />
                    <circle className={`tablero__permiso-insignia relleno-jugador--${j.color_jugador}`} r="24" />
                    <text className="tablero__permiso-letra" y="10">P</text>
                  </g>
                ));
              })}
            </g>

            {/* Ciudades */}
            {geometria.nodos.map((n) => (
              <g key={n.id} className={ciudadesResaltadas.includes(n.id) ? 'tablero__ciudad tablero__ciudad--resaltada' : 'tablero__ciudad'}>
                {ciudadesResaltadas.includes(n.id) && (
                  <circle className="tablero__ciudad-halo" cx={n.x} cy={n.y} r="34" />
                )}
                <circle className="tablero__ciudad-anillo" cx={n.x} cy={n.y} r="20" />
                <circle className="tablero__ciudad-nucleo" cx={n.x} cy={n.y} r="10" />
              </g>
            ))}

            <g className="tablero__etiquetas">
              {tablero.ciudades.map((c) => (
                <text key={c.id} className={`tablero__etiqueta tablero__etiqueta--${c.etiqueta.alineacion}`} x={c.etiqueta.x} y={c.etiqueta.y}>
                  {c.nombre}
                </text>
              ))}
            </g>

            {/* Tabla de puntos por tramo */}
            <g className="tablero__leyenda">
              <rect className="tablero__leyenda-caja" x="830" y="70" width="470" height="300" rx="6" />
              <text className="tablero__leyenda-titulo" x="852" y="106">PUNTOS POR TRAMO</text>
              <line className="tablero__leyenda-linea" x1="852" y1="120" x2="1278" y2="120" />
              <text className="tablero__leyenda-cabecera" x="852" y="146">CARRETERAS</text>
              <text className="tablero__leyenda-cabecera tablero__etiqueta--end" x="1278" y="146">PUNTOS</text>
              {Object.entries(tablero.puntos_por_longitud).map(([longitud, puntos], fila) => {
                const y = 182 + fila * 28;
                return (
                  <g key={longitud} className="tablero__leyenda-fila">
                    <text x="852" y={y}>{longitud}</text>
                    {Array.from({ length: Number(longitud) }, (_, k) => (
                      <rect key={k} className="tablero__leyenda-bloque" x={920 + k * 22} y={y - 14} width="18" height="11" rx="2" />
                    ))}
                    <text className="tablero__etiqueta--end" x="1278" y={y}>{puntos}</text>
                  </g>
                );
              })}
            </g>

            <rect className="tablero__vineta" x="0" y="0" width={MAPA_ANCHO} height={MAPA_ALTO} />
          </g>
        </g>
      </svg>
    </figure>
  );
}

export default Tablero;
