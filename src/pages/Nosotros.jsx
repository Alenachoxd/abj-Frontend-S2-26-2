import './Nosotros.css';

function Nosotros() {
  return (
    <div className="nosotros">
      <p className="etiqueta">Acerca de</p>
      <h1>Nosotros</h1>

      <section>
        <h2>El proyecto</h2>
        <p>
          Después de la Tercera Guerra Mundial, Europa quedó sin carreteras, y en Conecta Europa
          varios jugadores compiten por reconstruirlas antes que los demás. Es un juego web de
          estrategia para 2 a 5 jugadores, en el que cada uno recibe desafíos secretos
          con ciudades que debe conectar y compite por las rutas del mapa, sabiendo
          que la que necesita puede caer en manos de otro en cualquier turno.
        </p>
        <p>
          El juego es nuestro proyecto para el curso Tecnologías y Aplicaciones Web
          (IIC2513) de la Pontificia Universidad Católica de Chile, durante el segundo
          semestre de 2026. Lo desarrollamos de manera progresiva, partiendo por las reglas
          y los diagramas, después el cliente web (frontend) con el que interactúan los
          jugadores y, por último, el servidor (backend) que sostiene las partidas entre
          varias personas.
        </p>
      </section>

      <section>
        <h2>El equipo</h2>
        <p>
          Somos tres estudiantes de Ingeniería y trabajamos de forma colaborativa desde
          el comienzo. Las reglas, el diseño, el código y la documentación los hicimos
          entre los tres, repartiéndonos las tareas equitativamente en cada entrega.
        </p>
        <div className="tarjetas">
          <article className="tarjeta integrante">
            <p className="iniciales">BM</p>
            <h3>Benjamín Masson</h3>
            <p className="rol">UI/UX & Componentes de Tablero</p>
          </article>

          <article className="tarjeta integrante">
            <p className="iniciales">JR</p>
            <h3>Joaquín Rubio</h3>
            <p className="rol">Arquitectura Backend, Base de Datos & Protocolo</p>
          </article>

          <article className="tarjeta integrante">
            <p className="iniciales">AM</p>
            <h3>Alejandro Mora</h3>
            <p className="rol">Frontend Engineer & Autenticación</p>
          </article>
        </div>
      </section>
    </div>
  );
}

export default Nosotros;
