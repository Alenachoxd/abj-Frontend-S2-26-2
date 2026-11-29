import { Link } from 'react-router-dom';
import tablero from '../assets/tablero-portada.png';
import './Inicio.css';

function Inicio({ usuario }) {
  return (
    <div className="inicio">
      <section className="portada">
        <div>
          <h1>
            Conecta
            {' '}
            <span className="portada__naranja">Europa</span>
          </h1>
          <p className="portada__lema etiqueta">Construye · Conecta · Compite</p>
          <p>
            Reconstruye las rutas entre las grandes ciudades europeas, completa tus desafíos
            secretos y conviértete en el próximo magnate de las rutas comerciales.
          </p>
          <div className="botones">
            {usuario ? (
              <>
                <Link to="/buscar-partida" className="boton boton-naranja">Buscar una partida</Link>
                <Link to="/crear-sala" className="boton">Crear una sala</Link>
              </>
            ) : (
              <>
                <Link to="/registro" className="boton boton-naranja">Crear una cuenta</Link>
                <Link to="/login" className="boton">Ya tengo cuenta</Link>
              </>
            )}
          </div>
        </div>

        <img src={tablero} alt="Tablero de Conecta Europa" className="portada__imagen" />
      </section>

      <section>
        <p className="etiqueta">Información general</p>
        <h2>¿De qué se trata?</h2>
        <p>
          Conecta Europa parte después de la Tercera Guerra Mundial. Las autopistas que
          unían el continente quedaron destruidas y las ciudades llevan años incomunicadas.
          La reconstrucción quedó en manos de empresas privadas, y cada jugador es una de
          ellas.
        </p>
        <p>
          Al empezar la partida recibes desafíos secretos con ciudades que tienes que
          conectar, y nadie más sabe cuáles te tocaron. Vas construyendo carreteras sobre
          un mapa que es el mismo para todos, así que las rutas que necesitas también las
          quieren tus rivales. Los desafíos que completas suman puntos y los que dejas a
          medias los restan.
        </p>
        <p>
          El tablero no cambia nunca, pero las cartas que salen y las decisiones de los
          demás sí, así que ninguna partida se parece a la anterior. Ganar tiene menos que
          ver con la suerte que con darse cuenta a tiempo de lo que están armando los
          otros, y esa parte se aprende jugando.
        </p>
      </section>

      <section>
        <p className="etiqueta">Motivación</p>
        <h2>¿Por qué lo hicimos?</h2>
        <p>
          Cada vez es más difícil lograr que cuatro personas coincidan en un mismo lugar
          para jugar. Los horarios no calzan, las distancias complican juntarse y, cuando
          finalmente se puede, se pierde tiempo armando el tablero, repartiendo las fichas
          y explicando las reglas.
        </p>
        <p>
          Conecta Europa nace para solucionar eso, permite comenzar una partida desde
          cualquier lugar, con el tablero organizado y las reglas aplicadas automáticamente.
        </p>
        <p>
          La experiencia de juego se mantiene: todos compiten por las mismas rutas,
          comparten el mismo tablero y deben descubrir qué está planeando el resto. Porque
          la tecnología puede facilitar la partida, pero no debería quitarle lo que hace
          entretenido jugar juntos.
        </p>

        <div className="botones">
          <Link to="/nosotros" className="boton">Conoce al equipo</Link>
        </div>
      </section>

      <section>
        <p className="etiqueta">Cómo se juega</p>
        <h2>Una partida de principio a fin</h2>
        <p>
          El tablero tiene 47 ciudades europeas unidas por rutas de distinto largo y color.
          Cada jugador parte con 4 cartas de carretera, 4 desafíos secretos y 45 carreteras
          para construir. Una ruta construida queda marcada con tu color y nadie más puede
          construir ahí, aunque un rival sí puede pagar un permiso con comodines para
          usarla en sus desafíos.
        </p>
        <p>
          Los turnos se juegan por orden y en el tuyo tienes 120 segundos para elegir una
          sola de estas tres acciones:
        </p>

        <div className="tarjetas">
          <article className="tarjeta">
            <h3>Recolectar cartas</h3>
            <p>
              Tomas 2 cartas del mazo o de las 5 que quedan visibles sobre la mesa. Son las
              que después pagan las rutas.
            </p>
          </article>

          <article className="tarjeta">
            <h3>Construir una carretera</h3>
            <p>
              Pagas la ruta con cartas de su color y gastas una carretera por cada tramo.
              No se puede dejar una ruta a medias.
            </p>
          </article>

          <article className="tarjeta">
            <h3>Comprar un permiso</h3>
            <p>
              Te deja usar la ruta de un rival para completar un desafío. Tienes 3 y cada
              uno cuesta más comodines que el anterior.
            </p>
          </article>
        </div>

        <p>
          La partida termina cuando a alguien le quedan 2 carreteras o menos. Ahí se
          revelan los desafíos y se cuentan los puntos, que salen de las rutas que
          construiste, de los desafíos que completaste y de quedarte con la ruta continua
          más larga. Los desafíos que dejaste a medias restan.
        </p>

        <div className="botones">
          <Link to="/reglas" className="boton">Reglas completas</Link>
        </div>
      </section>
    </div>
  );
}

export default Inicio;
