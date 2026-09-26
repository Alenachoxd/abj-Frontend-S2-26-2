import { useEffect, useRef } from 'react'
import './AvisoPrueba.css'

// Ventana de bienvenida de la partida de prueba. Usa <dialog> con showModal(),
// que bloquea el resto de la página y mantiene el foco dentro hasta aceptar (o Esc)
function AvisoPrueba({ onAceptar }) {
  const dialogo = useRef(null)

  useEffect(() => {
    const d = dialogo.current
    if (d && !d.open) d.showModal()
  }, [])

  return (
    <dialog ref={dialogo} className="aviso-prueba" aria-labelledby="aviso-prueba-titulo" onClose={onAceptar}>
      <p className="aviso-prueba__etiqueta">Modo práctica</p>
      <h2 id="aviso-prueba-titulo" className="aviso-prueba__titulo">Esta es una partida de prueba</h2>

      <p>
        Aquí puedes probar todas las opciones del juego y familiarizarte con sus reglas y mecánicas
        antes de jugar una partida real.
      </p>

      <ul className="aviso-prueba__lista">
        <li><strong>El temporizador está desactivado:</strong> tómate el tiempo que necesites en cada turno.</li>
        <li><strong>Los rivales no juegan:</strong> solo tú haces acciones. Con «Rival construye una ruta» puedes simular sus jugadas para probar permisos y rutas ocupadas.</li>
        <li><strong>Puedes probar todo:</strong> robar cartas, construir rutas y puentes, comprar permisos de circulación y completar tus desafíos.</li>
        <li><strong>Nada se guarda:</strong> puedes empezar una nueva partida cuando quieras.</li>
      </ul>

      <form method="dialog" className="aviso-prueba__acciones">
        <button type="submit" className="boton boton-naranja aviso-prueba__aceptar" autoFocus>Aceptar</button>
      </form>
    </dialog>
  )
}

export default AvisoPrueba
