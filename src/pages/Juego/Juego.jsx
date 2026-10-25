import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as api from '../../services/api.js'
import Tablero from '../../components/Tablero/Tablero.jsx'
import PanelRival from '../../components/PanelRival/PanelRival.jsx'
import MesaCartas from '../../components/MesaCartas/MesaCartas.jsx'
import ManoJugador from '../../components/ManoJugador/ManoJugador.jsx'
import DesafiosJugador from '../../components/DesafiosJugador/DesafiosJugador.jsx'
import PilaCarreteras from '../../components/PilaCarreteras/PilaCarreteras.jsx'
import PanelControl from '../../components/PanelControl/PanelControl.jsx'
import PanelRuta from '../../components/PanelRuta/PanelRuta.jsx'
import Bitacora from '../../components/Bitacora/Bitacora.jsx'
import HerramientasSimulacion from '../../components/HerramientasSimulacion/HerramientasSimulacion.jsx'
import ResultadosPartida from '../../components/ResultadosPartida/ResultadosPartida.jsx'
import AvisoPrueba from '../../components/AvisoPrueba/AvisoPrueba.jsx'
import './Juego.css'

const lista = colores => colores.join(', ')

function Juego({ usuario, salaActual, onSalir }) {
  const navigate = useNavigate()
  const [tablero, setTablero] = useState(null)
  const [estado, setEstado] = useState(null)
  const [rutaSeleccionadaId, setRutaSeleccionadaId] = useState(null)
  const [seleccionVisibles, setSeleccionVisibles] = useState([])
  const [desafioResaltadoId, setDesafioResaltadoId] = useState(null)
  const [aviso, setAviso] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [mostrarAviso, setMostrarAviso] = useState(true)
  const [errorCarga, setErrorCarga] = useState(null)

  const nuevaPartida = useCallback(async () => {
    const [config, inicio] = await Promise.all([api.obtenerTablero(), api.iniciarPartidaSimulada()])
    setTablero(config)
    setEstado(inicio.estado)
    setRutaSeleccionadaId(null)
    setSeleccionVisibles([])
    setDesafioResaltadoId(null)
    setAviso(null)
  }, [])

  useEffect(() => {
    let vigente = true
    Promise.all([api.obtenerTablero(), api.iniciarPartidaSimulada()])
      .then(([config, inicio]) => {
        if (!vigente) return
        setTablero(config)
        setEstado(inicio.estado)
      })
      .catch(e => { if (vigente) setErrorCarga(e.message) })
    return () => { vigente = false }
  }, [])

  // Si se llegó desde una sala, al abandonar la simulación o al terminarla el jugador
  // abandona también la partida guardada en el servidor y queda libre para otra sala
  const dejarPartida = useCallback(async () => {
    if (!salaActual?.partidaId || !usuario) return
    try {
      await api.abandonarPartida(salaActual.partidaId)
    } catch {
      // Si la partida ya terminó en el servidor, igual se sale de ella en el cliente
    }
    onSalir()
  }, [salaActual, usuario, onSalir])

  const terminada = estado?.estado === 'finalizada'
  useEffect(() => {
    if (terminada) dejarPartida()
  }, [terminada, dejarPartida])

  const ejecutar = async (peticion, describir) => {
    setEnviando(true)
    try {
      const respuesta = await peticion()
      setEstado(respuesta.estado)
      setSeleccionVisibles([])
      const texto = describir(respuesta.resultado)
      setAviso(respuesta.estado.estado === 'finalizada'
        ? { tipo: 'info', texto: `${texto} Esa fue tu última jugada: la partida terminó.` }
        : { tipo: 'exito', texto })
      return respuesta
    } catch (e) {
      setAviso({ tipo: 'error', texto: e.message, codigo: `${e.status} ${e.error}` })
      return null
    } finally {
      setEnviando(false)
    }
  }

  if (!estado || !tablero) {
    return <section className="juego-cargando"><p>{errorCarga || 'Preparando la partida…'}</p></section>
  }

  const yo = estado.jugadores.find(j => j.jugador_id === estado.privado.jugador_id)
  const rivales = estado.jugadores.filter(j => j.jugador_id !== yo.jugador_id)
  const pendiente = estado.privado.accion_pendiente
  const enCurso = estado.estado === 'en_curso'
  const habilitado = enCurso && !enviando
  const nombreCiudad = id => tablero.ciudades.find(c => c.id === id).nombre
  const nombreRuta = ruta => `${nombreCiudad(ruta.ciudad_a_id)} – ${nombreCiudad(ruta.ciudad_b_id)}`
  const desafiosNuevos = ids => {
    if (!ids?.length) return ''
    const nombres = estado.privado.desafios
      .filter(d => ids.includes(d.desafio_id))
      .map(d => `${d.ciudad_a} – ${d.ciudad_b}`)
    return ` ¡Completaste ${ids.length === 1 ? 'el desafío' : 'los desafíos'} ${lista(nombres)}!`
  }

  const rutaActivaId = pendiente ? pendiente.ruta_id : rutaSeleccionadaId
  const rutaActiva = tablero.rutas.find(r => r.id === rutaActivaId)
  const reclamo = rutaActiva && estado.rutas_reclamadas.find(r => r.ruta_id === rutaActiva.id)
  const dueno = reclamo && estado.jugadores.find(j => j.jugador_id === reclamo.jugador_id)

  const desafioResaltado = estado.privado.desafios.find(d => d.desafio_id === desafioResaltadoId)
  const ciudadesResaltadas = desafioResaltado
    ? tablero.ciudades.filter(c => c.nombre === desafioResaltado.ciudad_a || c.nombre === desafioResaltado.ciudad_b).map(c => c.id)
    : []

  const robarMazo = () => ejecutar(
    () => api.robarCartas({ origen: 'mazo' }),
    r => `Robaste del mazo: ${lista(r.cartas_obtenidas)}.`
  )

  const alternarVisible = indice => {
    const color = estado.cartas_visibles[indice]
    if (seleccionVisibles.includes(indice)) {
      setSeleccionVisibles(seleccionVisibles.filter(i => i !== indice))
      return
    }
    const elegidas = seleccionVisibles.map(i => estado.cartas_visibles[i])
    if (color === 'comodin' && seleccionVisibles.length > 0) {
      setAviso({ tipo: 'error', texto: 'Un comodín visible solo se puede tomar solo: quita la otra carta primero.' })
      return
    }
    if (elegidas.includes('comodin')) {
      setAviso({ tipo: 'error', texto: 'Ya elegiste un comodín: es la única carta que puedes tomar este turno.' })
      return
    }
    if (seleccionVisibles.length >= 2) return
    setSeleccionVisibles([...seleccionVisibles, indice])
  }

  const tomarVisibles = () => ejecutar(
    () => api.robarCartas({ origen: 'visible', indices: seleccionVisibles }),
    r => `Tomaste: ${lista(r.cartas_obtenidas)}.`
  )

  const construir = async body => {
    const ruta = tablero.rutas.find(r => r.id === body.ruta_id)
    if (ruta.es_puente) {
      const resp = await ejecutar(() => api.construirPuente(body), r => {
        const reveladas = lista(r.cartas_reveladas) || 'ninguna (no quedan cartas)'
        if (r.estado_construccion === 'completada') return `Puente ${nombreRuta(ruta)} construido sin sobrecosto (reveladas: ${reveladas}). +${r.puntos_obtenidos} puntos.${desafiosNuevos(r.desafios_completados_nuevos)}`
        if (r.estado_construccion === 'fallida') return `Reveladas: ${reveladas}. No te alcanzan las cartas para el sobrecosto de ${r.costo_adicional}: pierdes el turno y conservas tus cartas.`
        return `Reveladas: ${reveladas}. Sobrecosto de ${r.costo_adicional} ${r.costo_adicional === 1 ? 'carta' : 'cartas'}: confírmalo o recházalo.`
      })
      if (resp && resp.resultado.estado_construccion !== 'pendiente_confirmacion') setRutaSeleccionadaId(null)
    } else {
      const resp = await ejecutar(() => api.construirRuta(body),
        r => `Construiste ${nombreRuta(ruta)}: +${r.puntos_obtenidos} puntos.${desafiosNuevos(r.desafios_completados_nuevos)}`)
      if (resp) setRutaSeleccionadaId(null)
    }
  }

  const confirmarPuente = async body => {
    const ruta = tablero.rutas.find(r => r.id === body.ruta_id)
    const resp = await ejecutar(() => api.confirmarPuente(body), r => r.estado_construccion === 'completada'
      ? `Puente ${nombreRuta(ruta)} construido: +${r.puntos_obtenidos} puntos.${desafiosNuevos(r.desafios_completados_nuevos)}`
      : 'Rechazaste el sobrecosto: pierdes el turno y conservas tus cartas.')
    if (resp) setRutaSeleccionadaId(null)
  }

  const comprarPermiso = async body => {
    const ruta = tablero.rutas.find(r => r.id === body.ruta_id)
    const resp = await ejecutar(() => api.comprarPermiso(body),
      r => `Compraste un permiso sobre ${nombreRuta(ruta)}. Te quedan ${r.permisos_restantes}.${desafiosNuevos(r.desafios_completados_nuevos)}`)
    if (resp) setRutaSeleccionadaId(null)
  }

  const abandonar = async () => {
    try {
      await api.abandonarPartidaSimulada()
      await dejarPartida()
      navigate('/')
    } catch (e) {
      setAviso({ tipo: 'error', texto: e.message, codigo: `${e.status} ${e.error}` })
    }
  }

  const herramienta = async (peticion, texto) => {
    try {
      setEstado(await peticion())
      if (texto) setAviso({ tipo: 'info', texto })
    } catch (e) {
      setAviso({ tipo: 'error', texto: e.message, codigo: `${e.status} ${e.error}` })
    }
  }

  const [rivalArribaIzq, rivalArribaDer, rivalIzq, rivalDer] = rivales

  return (
    <section className="juego" aria-label="Partida de prueba">
      {mostrarAviso && <AvisoPrueba onAceptar={() => setMostrarAviso(false)} />}

      <header className="juego__cabecera">
        <div>
          <p className="etiqueta">Partida de prueba</p>
          <h1>Conecta Europa</h1>
        </div>
        {aviso && (
          <p className={`juego__aviso juego__aviso--${aviso.tipo}`} role="status">
            {aviso.texto}
            {aviso.codigo && <code>{aviso.codigo}</code>}
          </p>
        )}
      </header>

      {!enCurso && estado.jugadores[0].desglose && (
        <ResultadosPartida estado={estado} onNuevaPartida={nuevaPartida} />
      )}

      <div className="juego__contenido">
        <div className="juego__mesa">
          <div className="juego__fila-superior">
            {rivalArribaIzq && <PanelRival jugador={rivalArribaIzq} />}
            <MesaCartas
              cartasVisibles={estado.cartas_visibles}
              cartasEnMazo={estado.cartas_en_mazo}
              cartasEnDescarte={estado.cartas_en_descarte}
              descarteSuperior={estado.descarte_superior}
              cartasPorRobo={yo.tiene_mejora_desafio_largo ? 3 : 2}
              seleccion={seleccionVisibles}
              habilitado={habilitado && !pendiente}
              onRobarMazo={robarMazo}
              onAlternarVisible={alternarVisible}
              onTomarVisibles={tomarVisibles}
            />
            {rivalArribaDer && <PanelRival jugador={rivalArribaDer} />}
          </div>

          {rivalIzq && <div className="juego__lado juego__lado--izq"><PanelRival jugador={rivalIzq} orientacion="vertical" /></div>}
          <div className="juego__tablero">
            <Tablero
              tablero={tablero}
              estado={estado}
              rutaSeleccionadaId={rutaActivaId}
              onSeleccionarRuta={id => { if (!pendiente) setRutaSeleccionadaId(id) }}
              ciudadesResaltadas={ciudadesResaltadas}
            />
          </div>
          {rivalDer && <div className="juego__lado juego__lado--der"><PanelRival jugador={rivalDer} orientacion="vertical" /></div>}

          <div className="juego__fila-inferior">
            <ManoJugador mano={estado.privado.mano} />
            <div className="juego__pila-propia">
              <PilaCarreteras colorJugador={yo.color_jugador} cantidad={yo.carreteras_restantes} tamano="grande" />
              <span>Tus carreteras</span>
            </div>
            <DesafiosJugador
              desafios={estado.privado.desafios}
              desafioResaltadoId={desafioResaltadoId}
              onResaltar={setDesafioResaltadoId}
            />
          </div>
        </div>

        <aside className="juego__lateral">
          {enCurso && (
            <PanelControl
              estado={estado}
              yo={yo}
              onAbandonar={abandonar}
              habilitado={habilitado}
            />
          )}

          {enCurso && rutaActiva ? (
            <PanelRuta
              key={`${rutaActiva.id}-${pendiente ? 'pendiente' : 'libre'}`}
              ruta={rutaActiva}
              nombreA={nombreCiudad(rutaActiva.ciudad_a_id)}
              nombreB={nombreCiudad(rutaActiva.ciudad_b_id)}
              dueno={dueno}
              soyDueno={dueno?.jugador_id === yo.jugador_id}
              yo={yo}
              mano={estado.privado.mano}
              accionPendiente={pendiente}
              tengoPermiso={estado.permisos_circulacion.some(x => x.ruta_id === rutaActiva.id && x.jugador_id === yo.jugador_id)}
              habilitado={habilitado}
              onConstruir={construir}
              onConfirmarPuente={confirmarPuente}
              onComprarPermiso={comprarPermiso}
              onCerrar={() => setRutaSeleccionadaId(null)}
            />
          ) : enCurso && (
            <p className="juego__pista">Haz clic en una ruta del tablero para construirla o comprar un permiso.</p>
          )}

          {enCurso && (
            <HerramientasSimulacion
              habilitado={habilitado}
              onRival={() => herramienta(api.simularConstruccionRival, null)}
              onNuevaPartida={nuevaPartida}
            />
          )}

          <Bitacora entradas={estado.bitacora} jugadores={estado.jugadores} />
        </aside>
      </div>
    </section>
  )
}

export default Juego
