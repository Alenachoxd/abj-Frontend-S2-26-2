import './Reglas.css';

function Reglas() {
  return (
    <div className="reglas">
      <p className="etiqueta">Instrucciones</p>
      <h1>Cómo se juega</h1>
      <p>Todo lo que necesitas saber para tu primera partida.</p>

      <div className="datos">
        <p>
          <span className="dato">2-5</span>
          {' '}
          jugadores
        </p>
        <p>
          <span className="dato">47</span>
          {' '}
          ciudades
        </p>
        <p>
          <span className="dato">45</span>
          {' '}
          carreteras por jugador
        </p>
        <p>
          <span className="dato">3 min</span>
          {' '}
          para planificar
        </p>
        <p>
          <span className="dato">2 min</span>
          {' '}
          por turno
        </p>
      </div>

      <section>
        <h2>Objetivo</h2>
        <p>
          Después de la guerra, las carreteras de Europa quedaron destruidas y cada
          jugador compite por reconstruirlas. Gana quien consiga más puntos conectando
          ciudades, completando sus desafíos secretos y quedándose con la ruta más larga.
          Una partida dura entre 30 y 60 minutos.
        </p>
      </section>

      <section>
        <h2>Elementos del tablero</h2>
        <ul>
          <li>
            <span className="termino">Ciudades:</span>
            {' '}
            los puntos del mapa. Son los extremos de cada ruta
            y las que aparecen en tus cartas de desafío.
          </li>
          <li>
            <span className="termino">Rutas:</span>
            {' '}
            unen dos ciudades vecinas y están divididas en tramos.
            Mientras más tramos tiene una ruta, más caro es construirla y más puntos entrega.
            El color de la ruta indica con qué cartas se paga.
          </li>
          <li>
            <span className="termino">Carreteras:</span>
            {' '}
            cada jugador cuenta con un total de 45 carreteras.
            Las carreteras sirven para construir las rutas, usarás tantas carreteras como slots
            (tramos) tenga la ruta en cuestión.
          </li>
          <li>
            <span className="termino">Cartas de carretera:</span>
            {' '}
            hay 8 colores (morado, azul, naranja,
            blanco, verde, amarillo, negro y rojo), con 12 cartas de cada uno, más 14
            comodines que valen por cualquier color.
          </li>
          <li>
            <span className="termino">Cartas de desafío:</span>
            {' '}
            indican dos ciudades que debes conectar y
            los puntos que entregan. Son secretas para los demás jugadores.
          </li>
        </ul>
      </section>

      <section>
        <h2>Preparación</h2>
        <p>Al empezar la partida, cada jugador recibe:</p>
        <ul>
          <li>4 cartas de carretera</li>
          <li>1 carta de desafío largo y 3 de desafío corto</li>
          <li>45 carreteras y 3 permisos de circulación</li>
        </ul>
        <p>
          Al lado del tablero quedan el mazo boca abajo y 5 cartas visibles, que se
          reponen cada vez que alguien toma una.
        </p>
        <p>
          Los jugadores se sientan al azar alrededor del tablero, como en una mesa, y cada
          asiento tiene su color de carreteras. Se sortea quién parte y, desde ahí, los
          turnos avanzan en el sentido de las agujas del reloj.
        </p>
        <p>
          Antes del primer turno hay
          {' '}
          <span className="termino">3 minutos de planificación</span>
          :
          todos pueden revisar sus desafíos, su mano y el tablero para pensar su estrategia,
          pero nadie puede jugar. Cuando el tiempo se acaba, comienza el turno del jugador
          sorteado.
        </p>
      </section>

      <section>
        <h2>El turno</h2>
        <p>
          En tu turno tienes 2 minutos para elegir una de estas tres acciones, y solo
          una. Si no haces nada en ese tiempo, pierdes el turno.
        </p>

        <div className="tarjetas">
          <article className="tarjeta">
            <h3>Recolectar cartas</h3>
            <p>
              Tomas 2 cartas del mazo o de las visibles. Si eliges un comodín visible,
              solo puedes tomar esa.
            </p>
          </article>

          <article className="tarjeta">
            <h3>Construir una carretera</h3>
            <p>
              Pagas las cartas que pide la ruta y usas esa misma cantidad de tus
              carreteras. La ruta queda marcada como tuya.
            </p>
          </article>

          <article className="tarjeta">
            <h3>Comprar un permiso</h3>
            <p>
              Te deja usar la ruta de otro jugador para completar tus desafíos, pagando
              en comodines.
            </p>
          </article>
        </div>

        <p>
          Si el mazo se acaba, se baraja el montón de descarte. Si tampoco quedan cartas
          ahí, tendrás que elegir otra acción.
        </p>
        <p>
          Cuando completas tu desafío largo ganas un potenciador: desde ese momento sacas
          3 cartas del mazo en vez de 2. Los demás verán que lo lograste, pero no sabrán
          qué ciudades eran.
        </p>
      </section>

      <section>
        <h2>Tipos de rutas</h2>

        <div className="tarjetas">
          <article className="tarjeta">
            <h3>Normal</h3>
            <p>
              Se paga con cartas del color de la ruta. Una ruta verde de 4 tramos cuesta
              4 cartas verdes.
            </p>
          </article>

          <article className="tarjeta">
            <h3>Gris</h3>
            <p>
              Se paga con cualquier color, pero todas las cartas deben ser del mismo.
              Los comodines sirven para completar.
            </p>
          </article>

          <article className="tarjeta">
            <h3>Puente</h3>
            <p>
              Se reconoce por su símbolo. Al construirlo se revelan 3 cartas al azar y
              pagas una carta extra por cada una que coincida con tu color. Si no te
              alcanzan, pierdes el turno.
            </p>
          </article>
        </div>

        <ul>
          <li>No se puede construir media ruta: necesitas todas las cartas en el mismo turno.</li>
          <li>Puedes construir cualquier ruta libre del mapa, aunque esté lejos de las tuyas.</li>
          <li>En un puente gris debes declarar antes con qué color vas a pagar.</li>
        </ul>
      </section>

      <section>
        <h2>Permisos de circulación</h2>
        <p>
          ¿Otro jugador te ganó una ruta que necesitabas? Un permiso te deja usarla como
          si fuera tuya, pero solo para completar tus desafíos: no cuenta para la ruta más
          larga. Cada jugador tiene 3 y su costo sube con cada uso:
        </p>
        <ul>
          <li>Primer permiso: 1 carta comodín</li>
          <li>Segundo permiso: 2 cartas comodín</li>
          <li>Tercer permiso: 3 cartas comodín</li>
        </ul>
      </section>

      <section>
        <h2>Fin de la partida</h2>
        <p>
          Cuando a un jugador le quedan 2 carreteras o menos al terminar su turno, todos
          juegan un último turno, incluido él, y la partida termina. Ahí se revelan los
          desafíos y se cuentan los puntos.
        </p>
        <p>
          Si un jugador abandona, sus cartas van al descarte y sus rutas quedan libres para
          que otros las construyan (los permisos que había sobre ellas se pierden). Si solo
          queda un jugador en la mesa, la partida termina y él gana.
        </p>
      </section>

      <section>
        <h2>Puntaje</h2>
        <p>Cada ruta construida entrega puntos según su cantidad de tramos:</p>
        <table className="tabla">
          <thead>
            <tr>
              <th>Tramos</th>
              <th>Puntos</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1</td>
              <td>1</td>
            </tr>
            <tr>
              <td>2</td>
              <td>2</td>
            </tr>
            <tr>
              <td>3</td>
              <td>4</td>
            </tr>
            <tr>
              <td>4</td>
              <td>7</td>
            </tr>
            <tr>
              <td>5</td>
              <td>10</td>
            </tr>
            <tr>
              <td>6</td>
              <td>15</td>
            </tr>
            <tr>
              <td>8</td>
              <td>21</td>
            </tr>
          </tbody>
        </table>
        <p>A eso se suman:</p>
        <ul>
          <li>Los puntos de cada desafío completado (puntaje proporcional a la dificultad).</li>
          <li>10 puntos para quien tenga la ruta continua más larga.</li>
          <li>4 puntos por cada permiso de circulación que no hayas usado.</li>
        </ul>
      </section>

      <section className="gana destacado">
        <h2>Cómo se gana</h2>
        <p>
          Al final de la partida se revelan los desafíos de todos los jugadores y se cuentan los
          puntos. Gana quien más sume, pero cada desafío incompleto resta, y apuntar demasiado alto
          se paga caro.
        </p>
        <p>
          En caso de empate se revisan tres criterios en orden: primero quién completó
          más desafíos, luego quién usó menos permisos y, al final, quién terminó con
          menos cartas en la mano.
        </p>
        <p>
          ¿Serás capaz de construir la red de carreteras más extensa, o terminarás
          viendo cómo otro se queda con las rutas que necesitabas?
        </p>
        <div className="cierre">
          <img src="/logo.png" alt="Logo de Conecta Europa" />
          <p>Construye. Conecta. Compite.</p>
        </div>
      </section>
    </div>
  );
}

export default Reglas;
