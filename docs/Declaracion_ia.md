# Declaración de uso de IA — Entrega 2

**Conecta Europa** · IIC2513 · Sección 2 · 2° semestre 2026

## Trabajo del equipo

El diseño del juego, sus reglas, el modelo de datos y la base del protocolo JSON son del equipo (Entrega 1). También la configuración del proyecto React, la navegación y las páginas de Inicio, Reglas, Nosotros, Login y Registro. El equipo definió qué debía hacer la partida de prueba y cómo debía verse, revisó cada resultado y pidió los cambios necesarios.

## Herramientas de IA utilizadas

En el desarrollo de esta entrega usamos la inteligencia artificial como una herramienta de apoyo técnico que nos ayudó a avanzar más rápido, sin que eso reemplazara el criterio de ingeniería ni el pensamiento crítico del equipo. Su rol se centró sobre todo en generar borradores iniciales de maquetación semántica, organizar los estilos modulares y explorar patrones para las validaciones visuales reactivas.

Todo lo que propuso la IA —estructuras, fragmentos de código y demás— lo revisamos a fondo a mano: lo depuramos, adaptamos e integramos para que cumpliera al pie de la letra las reglas del proyecto. Es decir, solo React con JavaScript estándar (sin TypeScript), maquetación 100 % semántica, CSS modular sin dependencias externas y navegación fluida tipo SPA con datos simulados. Así, la IA quedó como un soporte complementario y la arquitectura final, la lógica de los componentes y la responsabilidad técnica siguen siendo completamente nuestras.

### Claude Design

Se usó para el diseño visual del tablero, las cartas de carretera y sus reversos, las cartas de desafío, las pilas y fichas de carretera, los paneles de rivales y el mockup de la mesa de juego, a partir de las indicaciones del equipo. Ya se había usado en la Entrega 1 para los mockups.

### Claude Code

Se usó como asistente de programación en el editor (VS Code) para implementar la pantalla de juego de prueba a partir de esos diseños, las reglas y el protocolo del equipo. En concreto:

- **Conversión del diseño a React:** el diseño del tablero de Claude Design se convirtió en el componente `Tablero`, manteniendo su algoritmo de posicionamiento de rutas. Las ciudades y rutas se extrajeron del diseño a los datos mock (`mockTablero.json`).
- **Lógica de la partida:** un servidor simulado (`src/services/`) aplica las reglas de la propuesta (robo de cartas, construcción de rutas y puentes, permisos de circulación, desafíos, ronda final y puntaje) y responde con los contratos del protocolo, para que después se pueda reemplazar por el backend real.
- **Componentes de la partida:** cartas, mano, mazo y cartas visibles, paneles de rivales, panel de control, panel de ruta, bitácora y resultados.
- **Protocolo JSON:** durante la implementación propuso campos que faltaban (por ejemplo, la estructura del puente pendiente de confirmación, el desglose del puntaje final y códigos de error adicionales). El equipo revisó cada propuesta antes de incorporarla al README.

Una vez que la partida funcionó, el equipo la fue ajustando con pedidos concretos. Por ejemplo, reemplazar la marca de ruta construida por el diseño de ficha de carretera hecho en Claude Design:

![Pedido de colocar la ficha de carretera sobre la ruta](image-1.png)

Hacer visible la pila de descarte junto al mazo, como un montón de cartas desordenadas, lo que además llevó a agregar dos campos al protocolo:

![Pedido de mostrar la pila de descarte](image-2.png)

Destacar las fichas colocadas con un halo del color de cada jugador:

![Pedido de agregar un halo a la ficha de carretera](image-3.png)

Y agregar una ventana inicial que explica que se trata de una partida de prueba:

![Pedido de la ventana de aviso de partida de prueba](image-4.png)

También se reubicaron los nombres de algunas ciudades que tapaban rutas en el tablero: Venecia, Madrid, Cádiz, Roma, Estocolmo, Zúrich y Sebastopol. El equipo indicó cuáles mover y hacia dónde, y la herramienta ajustó la posición de cada etiqueta en `mockTablero.json`, revisándola con capturas ampliadas del tablero.
![alt text](image-13.png)![alt text](image-14.png)![alt text](image-15.png)![alt text](image-16.png)![alt text](image-17.png)

### Datos mock

Claude Code también se usó para generar los datos mock de `src/data/`, siguiendo la estructura del protocolo:

- **`mockTablero.json`:** las 47 ciudades y 101 rutas se extrajeron con un script desde el diseño del tablero, con su longitud, color y si son puente.
- **`mockDesafios.json`:** las cartas de desafío, con los puntos de cada una calculados como la longitud del camino más corto entre sus dos ciudades.
- **`mockUsuarios.json`, `mockPartidas.json` y `coloresJugador.json`:** usuarios de prueba, un ejemplo de partida en curso y los colores de jugador.

![alt text](image-5.png)![alt text](image-6.png)
![alt text](image-7.png)![alt text](image-8.png)

### Servidor simulado

Claude Code se usó para confeccionar `src/services/servidorSimulado.js`, junto con `src/services/api.js`, que es el punto de acceso que usan los componentes. El equipo definió qué debía simular (una partida de un solo jugador en la que los rivales no hacen turnos) y aportó las reglas de la propuesta y el protocolo JSON como base.

A partir de eso, la herramienta escribió la lógica que aplica las reglas: robo de cartas, construcción de rutas y puentes con sobrecosto, permisos de circulación, avance de los desafíos, ronda final y cálculo del puntaje con desempate. Las respuestas y los errores siguen el formato del protocolo. Después, el equipo pidió ajustes sobre este archivo, como quitar el temporizador y no enviar el puntaje de los rivales durante la partida.
![alt text](image-9.png)![alt text](image-10.png)![alt text](image-11.png)![alt text](image-12.png)

### Apoyo en revision y comits
Se usó claude code como apoyo en revisión del código y para hacer commits.Cuando esta daba el visto bueno de que se encontraba todo ok y no habian fallas, se le pedia que hiciese commit y push. Los nombres de los comits fueron definidos por la herramienta, por eso aparece como coautor.

![alt text](image-19.png)
![alt text](image-29.png)

### Debug de main.jsx
Al ingresar un jugador a la sala mediante el código proporcionado por el administrador, aparecía un mensaje de error y al cerrarlo se seguia el flujo normal de usuario, sin que haya un error. La herramienta se usó para buscar ese error y solucionarlo.

![alt text](image-21.png)
![alt text](image-22.png)
![alt text](image-23.png)
![alt text](image-24.png)
![alt text](image-25.png)

### Control de progreso
La herramienta tambies se usó para conocer el estado del desarrollo de la entrega y controlar el progreso, pidiendole una tabla con las actividades completadas, faltantes, etc.

![alt text](image-26.png)
![alt text](image-27.png)
![alt text](image-28.png)

### Reorganización de la barra de navegación

El equipo decidió reorganizar la barra superior de la página y le indicó a Claude Code cómo debía quedar: los accesos a "Cómo se juega", "Probar juego" y "Nosotros" agrupados en un menú desplegable bajo el logo, y en su lugar dos botones nuevos, "Buscar partida" y "Crear sala". A partir de esas indicaciones, la herramienta:

- Convirtió el logo en el botón que abre el menú desplegable (con las opciones Inicio, Cómo se juega, Probar juego y Nosotros), que se cierra al elegir una opción, al hacer clic fuera de él o con la tecla Escape.
- Creó la página "Buscar partida" (`/buscar-partida`), trasladando desde la portada la lista de salas públicas y el formulario para unirse a una sala privada con su código.
- Hizo que el botón "Crear sala" redirija al inicio de sesión cuando no hay una sesión iniciada.

Después el equipo pidió ajustes sobre el resultado, como que el botón "Crear sala" tuviera el mismo estilo que "Buscar partida" y se rellenara de naranja al pasar el mouse. El equipo revisó el diseño final en el navegador.

![alt text](image-30.png)
![alt text](image-31.png)
![alt text](image-32.png)
![alt text](image-33.png)
![alt text](image-34.png)
![alt text](image-35.png)
![alt text](image-36.png)
![alt text](image-37.png)

## Google Gemini:
### Solicitud: Generación de plantilla y estructura base para `README.md`

Solicitamos la generación de la plantilla y estructura base del README.md con el propósito de contar con una documentación técnica clara y bien ordenada para el repositorio de la Entrega 2. Le pedimos a la herramienta de asistencia que armara el esquema completo del archivo, incluyendo los metadatos del proyecto, el enlace de despliegue en producción, las instrucciones de instalación y ejecución local (`npm install` y `npm run dev`), el árbol de directorios, la especificación de los contratos JSON (Requests, Responses y Estado Global), el seguimiento en el tablero Kanban y la sección de uso ético de la IA. Usamos la respuesta solo como guía de maquetación y orden; después la revisamos y adaptamos nosotros, reemplazando los campos de ejemplo por las rutas reales de los componentes (`src/components/Auth/`), los endpoints exactos del protocolo del juego y la información verificada de despliegue y dependencias.

### Solicitud: Debuggin y analisis de codigo implementado
También usamos la inteligencia artificial para tareas puntuales de depuración y para diagnosticar problemas en los componentes de React. Siempre con instrucciones muy claras que respetaran las restricciones del curso: nada de TypeScript, maquetación solo con HTML semántico, CSS Modules con Flexbox y Grid, y el enrutamiento SPA con React Router. Las soluciones y explicaciones que nos dio las tomamos únicamente como referencia para entender la causa de errores de sintaxis, de renderizado o de manejo de hooks. Después cada propuesta la revisamos y adaptamos nosotros a mano antes de subirla al repositorio, para asegurarnos de que el flujo de datos quedara consistente y de que no se colara ningún código ni dependencia no autorizada.

Prompt usado: 
```
Corrige y debuguea el siguiente código React respetando estrictamente estas reglas:
- Solo JavaScript ES6+ (prohibido TypeScript).
- HTML 100% semántico (evita <div> genéricos innecesarios).
- Solo CSS Modules nativo con Flexbox/Grid (sin inline styles ni frameworks como Tailwind/Bootstrap).
- Preserva la navegación SPA (React Router) y el estado con hooks.

Explica brevemente los errores encontrados y entrega el código corregido:
```
![alt text](image-18.png)

---

## Entrega 4: WebSockets en Tiempo Real (`socket.io-client`), Sesiones JWT y Documentación

### 1. Alcance y contexto

Durante la **Entrega 4** en el repositorio `abj-Frontend-S2-26-2`, las herramientas de inteligencia artificial se utilizaron como apoyo técnico en:

- **Cliente WebSocket (`src/services/socket.js`):** integración de `socket.io-client` conectada a la raíz del servidor backend derivada de `VITE_API_URL` (sin `/api`) enviando el JWT en `auth: { token }`.
- **Sincronización en tiempo real con respaldo HTTP (`Sala.jsx` y `Juego.jsx`):** suscripción a `sala_${salaId}` / `partida_${partidaId}`, escucha de `sala:actualizada`, `partida:iniciada` y `partida:actualizada`, manteniendo el *polling* HTTP como respaldo seguro y limpieza ordenada de listeners al desmontar.
- **Autenticación con `Authorization: Bearer <token>` (`src/services/api.js` y `App.jsx`):** transición desde `X-Usuario-Id` al manejo de tokens JWT entregados por registro/login.
- **Actualización documental:** alineación de `README.md`, `docs/protocolo.md` y esta declaración.

### 2. Registro de interacción

![Evidencia IA E4 - WebSockets y cierre de sesión en Frontend](./capturas/e4-websockets-qa.png)

![Evidencia IA E4 - Configuración de Render y Documentación](./capturas/e4-deploy-docs.png)

```text
Prompt representativo — Capa WebSockets en Frontend (React + socket.io-client):
"Sobre abj-Frontend-S2-26-2 (React + Vite, solo JavaScript ES6+), instala socket.io-client y crea
src/services/socket.js enviando el JWT en auth: { token }. En Sala.jsx emite sala:unirse/sala:salir
y escucha sala:actualizada y partida:iniciada; en Juego.jsx emite partida:unirse/partida:salir y
escucha partida:actualizada, preservando el polling existente como fallback seguro."
```

Fragmento representativo generado (`src/services/socket.js` y `src/App.jsx`):

```javascript
// src/services/socket.js
const URL_SERVIDOR = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/api\/?$/, '')

export function conectarSocket() {
  const token = obtenerTokenSesion()
  if (!token) return null
  if (!socket) socket = io(URL_SERVIDOR, { auth: { token } })
  return socket
}

export function desconectarSocket() {
  if (!socket) return
  socket.disconnect()
  socket = null
}

// src/App.jsx
function cerrarSesion() {
  desconectarSocket()
  fijarSesion(null)
  setUsuarioActivo(null)
  setSalaActual(null)
}
```

### 3. Aporte y análisis crítico del equipo

1. **Derivación de URL para Socket.io desde `VITE_API_URL`:**  
   El equipo verificó que `VITE_API_URL` incluye el sufijo `/api` para peticiones REST (`http://localhost:3000/api` en local o `https://abj-backend-s2-26-2.onrender.com/api` en producción), por lo que en `src/services/socket.js` se aseguró el recorte `replace(/\/api\/?$/, '')` para conectar `Socket.io` al origen raíz HTTP (`https://abj-backend-s2-26-2.onrender.com`) sin fallos de *namespace*.
2. **Prevención de listeners duplicados y fugas de memoria:**  
   Se auditaron los hooks `useEffect` en `Sala.jsx` y `Juego.jsx` para garantizar el retorno de limpieza (`off` de cada evento y emisión de `sala:salir` / `partida:salir`) evitando múltiples recargas tras navegar entre vistas.
3. **Conservación del polling HTTP como respaldo:**  
   A pesar de contar con actualización instantánea por WebSocket, el equipo optó por conservar los intervalos de respaldo (`3s` en sala de espera y `2s` en partida) para tolerar reconexiones o cortes temporales de red sin congelar la UI.

---

## Entrega 5: Despliegue en Producción, Dashboard Estadístico Global, ESLint Airbnb y Documentación Final

### 1. Alcance y contexto

Durante la **Entrega 5** en el repositorio `abj-Frontend-S2-26-2`, se emplearon herramientas de inteligencia artificial como apoyo técnico en cuatro bloques concretos:

- **Cierre de despliegue SPA en producción (Vercel + Render):** verificación de reescrituras SPA en `vercel.json` para evitar errores `404` al recargar rutas internas en `https://conecta-europa.vercel.app`, normalización de barras finales de `VITE_API_URL` en `src/services/api.js` hacia `https://abj-backend-s2-26-2.onrender.com/api`, verificación de CORS y documentación en `.env.example`.
- **Dashboard Estadístico Global (`/estadisticas`):** implementación de `src/pages/Estadisticas.jsx` y `src/pages/Estadisticas.css`, registro de ruta pública en `src/App.jsx`, accesos en `src/components/Barra.jsx` y cliente `obtenerEstadisticasGlobales()` en `src/services/api.js` (tarjetas KPI comunitarias, Leaderboard Top 10 con medallas, selector interactivo entre *Puntaje vs. líder* y *Tasa de victoria*, distribución de partidas y actividad reciente).
- **Barrido de estilos inline y estandarización ESLint Airbnb:** verificación de **0% de estilos inline** en todos los componentes JSX (utilizando exclusivamente clases CSS y etiquetas nativas `<progress>` en gráficos dinámicos), configuración de `.eslintrc.cjs` con `eslint-config-airbnb` + `airbnb/hooks` (`.eslintignore` y script `"lint": "eslint . --ext .js,.jsx"`) y corrección completa hasta alcanzar `0` errores y `0` advertencias.
- **Documentación final:** actualización de `README.md`, ampliación de `docs/protocolo.md` (endpoints de historial, bitácora, estadísticas, administración completa y WebSockets en los 4 canales sin *polling*) y registro de esta Entrega 5.

### 2. Registro de interacción

#### Prompts representativos utilizados

```text
Prompt representativo 1 — Dashboard Estadístico Global sin estilos inline:
"Sobre abj-Frontend-S2-26-2 (React + Vite + React Router, JavaScript ES6+, prohibido TypeScript,
frameworks CSS externos y prohibido usar style={{ ... }}), crea src/pages/Estadisticas.jsx y
src/pages/Estadisticas.css conectados a GET /api/estadisticas/global mediante src/services/api.js.
Muestra tarjetas KPI, Leaderboard Top 10 con medallas y gráficos comparativos usando únicamente
clases CSS y etiquetas nativas <progress>. Registra /estadisticas en App.jsx y Barra.jsx."
```

```text
Prompt representativo 2 — ESLint Airbnb React y Documentación Entrega 5:
"Configura ESLint con eslint-config-airbnb en abj-Frontend-S2-26-2 (.eslintrc.cjs), barre todo src/
confirmando cero estilos inline y corrige todos los warnings/errores de React, react-hooks y
jsx-a11y para lograr 0 errores en npm run lint y build limpio en npm run build. Luego actualiza
README.md, docs/protocolo.md y docs/Declaracion_ia.md sin alterar código fuente."
```

```text
Prompt representativo 3 — Auditoría contra rúbrica y cierre de hallazgos:
"Audita punto por punto ambos repositorios contra la rúbrica oficial de Entrega 5 verificando
despliegue en producción (https://conecta-europa.vercel.app y Render), ausencia de polling,
protección de rutas en React y Koa, 0 estilos inline y documentación final. Corrige el favicon en
index.html, unifica el enlace de Trello en README.md y verifica el cierre de los casos borde de
moderación en Juego.jsx y Sala.jsx."
```

#### Fragmentos (*snippets*) técnicos representativos

**Barras comparativas accesibles con `<progress>` nativo sin estilos inline (`src/pages/Estadisticas.jsx`):**

```jsx
<progress
  className={claseBarraComparativa(metricaGrafico)}
  value={valorBarra}
  max={100}
  aria-label={`${jugador.nombre_usuario}: ${detalleTexto}`}
/>
```

**Normalización de `VITE_API_URL` para despliegue seguro en Vercel (`src/services/api.js`):**

```javascript
const URL_API = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/+$/, '');
```

**Configuración ESLint Airbnb para Vite + React (`abj-Frontend-S2-26-2/.eslintrc.cjs`):**

```javascript
module.exports = {
  env: { browser: true, es2022: true },
  extends: ['airbnb', 'airbnb/hooks'],
  rules: {
    'linebreak-style': 'off',
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
    'import/extensions': ['error', 'ignorePackages', { js: 'always', jsx: 'always' }],
    'jsx-a11y/label-has-associated-control': ['error', { assert: 'either' }],
    camelcase: ['error', { properties: 'never', ignoreDestructuring: true }],
  },
};
```

#### Evidencias y respaldos adjuntos (Entrega 5)

![Evidencia IA E5 - Sincronización de remotos y estado inicial de repositorios](./capturas/Declaracion_1.png)

![Evidencia IA E5 - Auditoría exhaustiva contra la rúbrica oficial de Entrega 5](./capturas/Declaracion_2.png)

![Evidencia IA E5 - Hallazgo del bug de partida cancelada por moderación en Juego.jsx y App.jsx](./capturas/Declaracion_3.png)

![Evidencia IA E5 - Hallazgos menores en Estadísticas, Sala.jsx e index.html](./capturas/Declaracion_4.png)

![Evidencia IA E5 - Auditoría paralela en Claude Code con 7 hallazgos detectados y resueltos](./capturas/photo_4929355737268424719_y.jpg)

### 3. Aporte y análisis crítico del equipo

1. **Gráficos de barras dinámicas sin estilos inline (`<progress>` + CSS modular):**  
   Ante la prohibición estricta de la rúbrica sobre `style={{ width: ... }}` en React, cualquier librería o div calculado por estilo inline habría incumplido el criterio de evaluación. El equipo reemplazó las barras basadas en estilos dinámicos por elementos HTML5 `<progress value={...} max={100}>` estilizados con pseudo-elementos `::-webkit-progress-value` / `::-moz-progress-bar` en `Estadisticas.css`, logrando accesibilidad nativa (`aria-label`), compatibilidad dark mode y **0% de estilos inline** en todo `src/`.
2. **Resolución de conflictos ESLint + Vite/ESM y corrección manual de hooks/accesibilidad:**  
   Se fijó `eslint@^8.57.1` compatible con `eslint-config-airbnb@19.0.4` y `eslint-config-airbnb/hooks` en `.eslintrc.cjs`. Al auditar todo `src/`, el equipo ajustó manualmente extensiones de importación explícitas requeridas por Vite (`import/extensions`), controles `jsx-a11y`, dependencias en `useEffect` (`react-hooks/exhaustive-deps`) y eliminación de mutaciones directas (`no-param-reassign`), además de comprobar `npm run build` sobre `131` módulos sin regresiones visuales.
3. **Validación en producción e integración con ramas de compañeros:**  
   Tras el despliegue en Vercel se verificó en vivo el enrutamiento SPA (p. ej. recarga directa en `/reglas` respondiendo `200 OK`) y la respuesta CORS desde Render (`/api/estado` y `/socket.io/`). Asimismo, se realizó `git rebase` limpio sobre las vistas de compañeros (`Perfil.jsx`) y se actualizó [`docs/protocolo.md`](./protocolo.md) eliminando toda referencia desactualizada a la URL antigua de pruebas o al antiguo *polling* HTTP.
4. **Aceleración de auditoría y depuración:**  
   El uso de IA durante las revisiones cruzadas (documentadas en las capturas adjuntas) permitió detectar en minutos regresiones puntuales y detalles de integración difíciles de ubicar manualmente: espacios colapsados en JSX tras la refactorización de ESLint, fuga de puntajes parciales de partidas `en_curso` en `/estadisticas`, operadores de cardinalidad del esquema DBML, el caso borde donde un jugador quedaba atrapado tras cancelarse una partida (`PartidaCancelada.jsx` en `Juego.jsx`), el mensaje específico de cierre por moderación en `Sala.jsx` y la referencia rota del favicon en `index.html` corregida a `/logo.png`.
5. **Metodología *Human-in-the-Loop* (Supervisión Humana Activa):**  
   El equipo mantuvo el control total de la arquitectura y la interfaz: cada sugerencia fue revisada línea por línea antes de integrarse, se corrigieron decisiones de diseño visual, accesibilidad y enrutamiento por criterio propio, y se validaron manualmente en producción (Vercel + Render) los flujos de autenticación, WebSockets sin *polling*, paneles por rol y compilación sin errores (`npm run lint` y `npm run build`).
