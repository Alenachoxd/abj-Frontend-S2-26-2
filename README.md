# Conecta Europa - Frontend
## IIC2513 - Tecnologías y Aplicaciones Web

### Integrantes del Equipo
- **Benjamín Masson**
- **Joaquín Rubio**
- **Alejandro Mora**

### Enlaces Oficiales de Producción (Entrega 5)
- **Frontend en Producción (Vercel):** [https://conecta-europa.vercel.app](https://conecta-europa.vercel.app)
- **Backend API en Producción (Render):** [https://abj-backend-s2-26-2.onrender.com/api](https://abj-backend-s2-26-2.onrender.com/api) *(origen Socket.io en tiempo real: `https://abj-backend-s2-26-2.onrender.com`)*

### Enlace al Tablero Kanban y Documentación
- **Tablero Kanban (Trello):** [https://trello.com/invite/b/6a8fb6eea4712edca4062e41/ATTI6ddeeec9079972f7d12e2636150db6d7529A1B07/grupo-abj](https://trello.com/invite/b/6a8fb6eea4712edca4062e41/ATTI6ddeeec9079972f7d12e2636150db6d7529A1B07/grupo-abj)
- **Especificación del Protocolo JSON y WebSockets:** [`docs/protocolo.md`](docs/protocolo.md)
- **Modelo Entidad-Relación (ER) Final:** [`docs/Modelo_ER_Final.svg`](docs/Modelo_ER_Final.svg)
- **Declaración de Uso de IA:** [`docs/Declaracion_ia.md`](docs/Declaracion_ia.md)

### Resumen de Funcionalidades — Entrega 5
- **Partida multijugador en tiempo real sin *polling*:** sincronización instantánea del listado de salas (`lobby`), sala de espera (`sala_<id>`) y tablero activo (`partida_<id>`) mediante `socket.io-client` y confirmaciones `ack`.
- **Paneles de administración y moderación (`/admin` y `/moderacion`):** vistas dedicadas por rol protegidas con `RutaAdministrador` y `RutaModerador` (accesos condicionales en `Barra.jsx`), con métricas globales del sistema, suspensión temporal, baneo, levantamiento de sanciones, cambio de rol, baja de cuentas, cancelación de partidas en curso y bitácora de moderación.
- **Gestión de sesiones, roles y sanciones en vivo:** autenticación JWT persistente en `localStorage`, protección de rutas privadas (`RutaPrivada`), expulsión instantánea ante sanciones (`cuenta:sancionada` en `usuario_<id>` / `403 CUENTA_SANCIONADA`) y respaldo RBAC completo en el backend (`jugador < moderador < administrador`).
- **Historial y bitácora personal (`/perfil`):** resumen de rendimiento, historial de partidas y bitácora de las últimas 100 acciones del usuario autenticado.
- **Dashboard estadístico global (`/estadisticas`):** tarjetas KPI de la comunidad, tabla Leaderboard Top 10 con medallas y barras `<progress>` nativas, gráficos comparativos (`Puntaje vs. líder`, `Tasa de victoria` y distribución de partidas) sin estilos inline, actualización automática vía WebSocket (`salas:actualizadas` en `lobby`) y tabla de actividad reciente.
- **Calidad de código y despliegue:** cumplimiento estricto de **ESLint con guía Airbnb** (`0` errores), `0%` de estilos inline en JSX y enrutamiento SPA en Vercel (`vercel.json`).

---
## 1. Instalación, Ejecución y Credenciales de Prueba

El frontend consume la API del backend (`abj-Backend-S2-26-2`), así que en desarrollo local primero hay que levantar el backend con su base de datos migrada y sembrada (`npm run db:migrate && npm run db:seed`, ver README del backend). Luego:

```bash
# 1. Clonar el repositorio
git clone https://github.com/IIC2513/abj-Frontend-S2-26-2.git

# 2. Entrar al directorio del proyecto
cd abj-Frontend-S2-26-2

# 3. Instalar las dependencias de Node
npm install

# 4. Crear el archivo de variables de entorno (no se sube al repositorio)
cp .env.example .env

# 5. Iniciar el entorno de desarrollo con Vite
npm run dev
```

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `VITE_API_URL` | URL base de la API HTTP de Koa (y raíz sin `/api` para Socket.io) | `http://localhost:3000/api` *(en producción Vercel: `https://abj-backend-s2-26-2.onrender.com/api`)* |

El cliente estará accesible en `http://localhost:5173`. Para validar linting (guía Airbnb) y compilar el build de producción:

```bash
# Verificar guía de estilo ESLint Airbnb (0 errores y 0 advertencias)
npm run lint

# Compilar bundle de producción
npm run build

# Previsualizar el build compilado localmente
npm run preview
```

### Credenciales de Prueba

En la base de datos poblada con los seeders del backend (`npm run db:seed`), todas las cuentas de prueba comparten la contraseña **`conecta123`**. En producción no se almacenan secretos reales en el repositorio y la cuenta moderadora se inicializa mediante las variables de entorno `MODERADOR_*` configuradas en Render.

| Tipo / Rol | Usuario (`identificador`) | Correo | Contraseña / Origen | Estado inicial / Uso recomendado |
|---|---|---|---|---|
| **Administrador** | `benja_m` | `benja_m@conecta-europa.cl` | `conecta123` (seeder) | Libre; cuenta con rol `administrador` |
| **Moderador (local)** | `mod_europa` | `mod_europa@conecta-europa.cl` | `conecta123` (seeder `20261128130000-moderador.js`) | Cuenta con rol `moderador` para pruebas locales |
| **Moderador (producción)** | `$MODERADOR_USUARIO` *(ej. `mod_europa`)* | `$MODERADOR_EMAIL` *(opcional)* | `$MODERADOR_PASSWORD` *(configurada solo en Render)* | Creada al arrancar el servidor si no existe |
| **Jugadores libres** | `joaco_r`, `ale_mora` | `joaco_r@conecta-europa.cl`, `ale_mora@conecta-europa.cl` | `conecta123` (seeder) | Libres para crear salas o unirse a partidas |
| **Jugadores en partida sembrada** | `rocio_m`, `javi_t`, `feli_o`, `martin_z` | `<usuario>@conecta-europa.cl` | `conecta123` (seeder) | En la partida en curso *Rutas del Danubio* |
| **Otros jugadores en salas** | `sofi_l`, `dmitri_88`, `marta_r`, `nico_p`, `vale_s`, `tomas_a`, `lukas_v`, `emi_c`, `hugo_b` | `<usuario>@conecta-europa.cl` | `conecta123` (seeder) | En salas en espera (código privado de *Club de Viena*: `EU-7K2P`) |

### Cómo probar una partida

Una partida necesita al menos 2 jugadores, así que conviene usar dos navegadores (o una ventana normal y otra de incógnito) con usuarios distintos de los seeders (contraseña `conecta123`):

1. En el navegador A, iniciar sesión como `benja_m` y crear una sala desde **Crear sala**.
2. En el navegador B, iniciar sesión como `joaco_r`, ir a **Buscar partida**, entrar a la sala y presionar **Estoy listo**.
3. En el navegador A, presionar **Iniciar partida**. Ambos pasan al tablero; el servidor sortea quién parte.
4. Aparece la ventana de **planificación**: al aceptarla se ve el tablero con el reloj de 3 minutos. Durante ese tiempo nadie puede jugar.
5. Terminada la planificación, jugar por turnos de 2 minutos: cada navegador ve las jugadas del otro, los turnos vencidos y el fin de la partida en tiempo real sin recargar, mediante WebSockets (`Socket.io`).
6. Al finalizar (o en cualquier momento), puedes revisar tu rendimiento individual en **Perfil** (`/perfil`) y las métricas globales de la comunidad en **Estadísticas** (`/estadisticas`).

También se puede entrar a la partida ya sembrada (sala *Rutas del Danubio*) iniciando sesión como `rocio_m`, `javi_t`, `feli_o` o `martin_z`.

---

## 2. Decisiones Técnicas y Arquitectura

- **React con JavaScript Puro (ES6+):** Se utiliza exclusivamente JavaScript estándar moderno, prescindiendo totalmente de TypeScript, interfaces o tipados estáticos.
- **Calidad de Código (`ESLint` Airbnb):** Configuración estricta basada en `eslint-config-airbnb` (`.eslintrc.cjs` y `.eslintignore`), con `0` errores y `0` advertencias al ejecutar `npm run lint`.
- **CSS por componente (0% de estilos inline):** Cada componente y vista tiene su propia hoja de estilos. Se prohíbe el uso de frameworks externos como Tailwind CSS o Bootstrap, así como estilos inline (`style={{...}}`). Los colores de los jugadores se aplican con clases (`relleno-jugador--verde`, `trazo-jugador--verde`) definidas en `index.css`, y los indicadores/gráficos comparativos del dashboard (`/estadisticas`) utilizan etiquetas HTML nativas `<progress>` estilizadas por clases CSS.
- **Maquetación con HTML Semántico:** Estructura basada en significado y accesibilidad (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<form>`, `<fieldset>`, `<label>`, `<progress>`, etc.).
- **Distribución de Layouts con Flexbox y CSS Grid.**
- **Estética Dark Mode (Ambientación de Posguerra):** Paleta oscura (`#0d1014`, `#161b21`, `#2a313b`) con acentos ámbar/naranja (`#f5a524`) para los elementos interactivos.
- **Enrutamiento SPA:** `react-router-dom` (`Routes`, `Route`, `Link`, `useNavigate`, `Navigate`) y reescritura hacia `/index.html` en Vercel (`vercel.json`). La sesión (usuario y token JWT) se guarda en `localStorage` desde `src/services/sesion.js`, así que sobrevive a una recarga de la página; al cargar se descarta si el token ya venció, y si el servidor responde `401` o `403 CUENTA_SANCIONADA`, la sesión se cierra automáticamente. El token se adjunta en `Authorization: Bearer <token>` desde `src/services/api.js` (cuya URL base normaliza barras finales de `VITE_API_URL`) y en el handshake de Socket.io. Las rutas privadas (`/perfil`, `/crear-sala`, `/sala/:salaId`, `/juego`) están envueltas en `RutaPrivada`, y los paneles por rol en `RutaAdministrador` (`/admin`) y `RutaModerador` (`/moderacion`), redirigiendo a `/login` sin sesión o denegando el acceso si el rol no alcanza. Las vistas públicas incluyen `/`, `/reglas`, `/nosotros`, `/buscar-partida`, `/estadisticas`, `/login`, `/signup` y `/registro`.
- **Sin datos simulados:** Todo lo que se muestra viene del backend por HTTP (`src/services/api.js`, con `fetch`): usuarios, salas, el tablero completo (ciudades, rutas y su dibujo), el estado de cada partida, historial personal, moderación y estadísticas globales. El servidor es el árbitro del juego: el cliente solo envía la jugada que el usuario eligió y muestra el estado que el servidor devuelve.
- **Tiempo real con WebSockets (`Socket.io`), sin polling:** `src/services/socket.js` conecta `socket.io-client` al servidor backend autenticándose en el handshake mediante `{ auth: { token } }` (sin sesión se conecta como anónimo, solo para el canal `lobby`). `BuscarPartida.jsx` y `Estadisticas.jsx` se suscriben a `lobby` (`salas:actualizadas`), `Sala.jsx` a `sala_${salaId}` (`sala:actualizada`, `partida:iniciada`), `Juego.jsx` a `partida_${partidaId}` (`partida:actualizada`) y `App.jsx` escucha eventos personales en `usuario_${usuarioId}` (`cuenta:sancionada`). Ninguna vista consulta periódicamente al servidor: los turnos vencidos los procesa el reloj de turnos del backend y llegan como eventos. Cada vez que el servidor confirma una suscripción (ack), también tras una reconexión, la vista pide el estado por HTTP una vez para no perder cambios ocurridos mientras el socket no escuchaba.
- **Ubicación de los jugadores:** el jugador local se dibuja abajo y los rivales alrededor del tablero en el orden de turno (sentido horario): izquierda, arriba y derecha.

### 2.1 Estructura Modular del Proyecto

```text
abj-Frontend-S2-26-2/
├── docs/                                  # Documentación técnica y anexos de entregas
│   ├── capturas/                          # Evidencias visuales de uso de IA y avances
│   ├── Declaracion_ia.md                  # Declaración de uso de herramientas de IA
│   ├── Modelo_ER_Final.svg                # Diagrama Entidad-Relación final (14 tablas)
│   └── protocolo.md                       # Especificación del protocolo JSON y WebSockets
├── public/                                # Activos estáticos públicos (favicon, íconos, logo)
├── src/
│   ├── assets/                            # Imágenes del tablero y pilas de carreteras por color
│   ├── components/                        # Componentes modulares de interfaz y tablero
│   │   ├── AvisoPlanificacion/            # Modal informativo de la fase inicial de planificación
│   │   ├── Bitacora/                      # Historial de jugadas y eventos de la partida
│   │   ├── CartaCarretera/                # Cartas de color y comodines
│   │   ├── CartaDesafio/                  # Tarjeta de desafíos cortos y largos
│   │   ├── CartaReverso/                  # Reverso del mazo de cartas
│   │   ├── DesafiosJugador/               # Desafíos secretos del jugador
│   │   ├── FichaCarretera/                # Ficha sobre los tramos del mapa
│   │   ├── ManoJugador/                   # Mano de cartas agrupadas por color
│   │   ├── MesaCartas/                    # Mazo de robo, descarte y las 5 cartas visibles
│   │   ├── PanelControl/                  # Turno, tiempo restante, recursos y abandono
│   │   ├── PanelRival/                    # Resumen público de cada rival
│   │   ├── PanelRuta/                     # Pago para construir rutas, puentes y permisos
│   │   ├── PartidaCancelada/              # Aviso y salida de una partida cancelada por moderación
│   │   ├── PilaCarreteras/                # Carreteras restantes de un jugador
│   │   ├── PilaDescarte/                  # Últimas cartas descartadas
│   │   ├── RelojPartida/                  # Cronómetro visual de planificación y turno
│   │   ├── ResultadosPartida/             # Posiciones y desglose de puntajes finales
│   │   ├── Tablero/                       # Mapa SVG, geometría y trazado de rutas
│   │   ├── Barra.jsx / Barra.css          # Barra de navegación principal (incluye accesos por rol)
│   │   ├── RutaAdministrador.jsx          # Guardián de ruta exclusivo para rol administrador (/admin)
│   │   ├── RutaModerador.jsx              # Guardián de ruta para moderadores y administradores (/moderacion)
│   │   └── RutaPrivada.jsx                # Guardián de rutas protegidas con retorno tras login
│   ├── hooks/
│   │   └── useReloj.js                    # Temporizador sincronizado con timestamps del servidor
│   ├── pages/                             # Vistas asociadas a las rutas SPA
│   │   ├── Juego/                         # Partida en curso: tablero, mesa, rivales y paneles
│   │   ├── Admin.jsx / .css               # Paneles de administración (/admin) y moderación (/moderacion)
│   │   ├── Auth.module.css                # Estilos compartidos de Login y Signup
│   │   ├── BuscarPartida.jsx / .css       # Salas públicas y búsqueda por código (canal lobby)
│   │   ├── CrearSala.jsx / .css           # Formulario de creación de sala
│   │   ├── Estadisticas.jsx / .css        # Dashboard estadístico global (canal lobby) y Top 10
│   │   ├── Inicio.jsx / .css              # Landing page
│   │   ├── Login.jsx                      # Inicio de sesión (incluye avisos de sanción)
│   │   ├── Nosotros.jsx / .css            # Presentación del equipo
│   │   ├── Perfil.jsx / .css              # Historial personal de partidas y bitácora del usuario
│   │   ├── Reglas.jsx / .css              # Reglas del juego
│   │   ├── Sala.jsx / .css                # Sala de espera previa a la partida
│   │   └── Signup.jsx                     # Registro de usuarios
│   ├── services/
│   │   ├── api.js                         # Cliente HTTP (fetch) con Authorization Bearer JWT
│   │   ├── sesion.js                      # Persistencia y expiración JWT en localStorage
│   │   └── socket.js                      # Cliente WebSocket (socket.io-client) autenticado por JWT
│   ├── App.jsx                            # Rutas, listener de sanciones y estado de sesión
│   ├── index.css                          # Variables CSS globales (tema y colores de jugador)
│   └── main.jsx                           # Punto de entrada de React DOM
├── .env.example                           # Variables de entorno requeridas
├── .eslintignore                          # Exclusiones de linting (dist/)
├── .eslintrc.cjs                          # Reglas ESLint Airbnb + React + Hooks + JSX-A11y
├── index.html
├── package.json
├── vercel.json                            # Reescritura SPA para el despliegue en Vercel
└── vite.config.js
```

---

## 3. Especificación del Protocolo JSON

Esta sección es la misma especificación de [`docs/protocolo.md`](docs/protocolo.md). Los cambios respecto a la Entrega 2 están resumidos en la sección 4.

### 3.1 Convenciones Generales

- API REST bajo el prefijo `/api` (en producción: `https://abj-backend-s2-26-2.onrender.com/api`). Todos los cuerpos van en JSON (`Content-Type: application/json`).
- **Recursos, no acciones:** las URLs nombran entidades (`salas`, `participantes`, `partidas`, `jugadores`, `jugadas`) y el método HTTP indica la operación (`GET` consulta, `POST` crea, `PATCH` actualiza parcialmente, `DELETE` elimina).
- Las rutas protegidas (🔒) autentican al usuario mediante un token JWT enviado en la cabecera `Authorization: Bearer <token>` (obtenido en `POST /api/auth/registro` o `POST /api/auth/login`). Las rutas de moderación (`/api/admin/*`) exigen rol `moderador` o `administrador` (`403 Forbidden` si tiene rol `jugador`, `401 Unauthorized` si falta el token o es inválido), y el cambio de roles o baja de cuentas exige rol `administrador`.
- Claves en `snake_case`, coherentes con el modelo ER. Fechas en formato ISO 8601 (UTC).
- Colores de carta válidos: `morado`, `azul`, `naranja`, `blanco`, `verde`, `amarillo`, `negro`, `rojo`, `comodin`. Las rutas usan esos 8 colores más `gris`.
- Colores de jugador: `verde`, `negro`, `azul`, `rojo`, `amarillo` (uno por asiento en la mesa).
- Las cartas en mano y los pagos se representan como un mapa `{ [color]: cantidad }`, por ejemplo `{ "azul": 3, "comodin": 1 }`.
- Todas las respuestas de error tienen la forma `{ "error": "CODIGO", "message": "Descripción" }` (ver sección 3.5).

---

### 3.2 Resumen de Endpoints

| Método | Ruta | Descripción | Éxito |
|---|---|---|---|
| `POST` | `/api/auth/registro` | Registrar usuario | `201` |
| `POST` | `/api/auth/login` | Iniciar sesión | `200` |
| `GET` | `/api/usuarios/:id` | Perfil público (el correo solo lo ve su dueño) | `200` |
| `GET` | `/api/usuarios/:nombre_usuario/sala` | Sala en espera o en curso del usuario (o `null`) | `200` |
| `GET` 🔒 | `/api/usuarios/:id/historial` | Historial personal de partidas y métricas de rendimiento (solo dueño) | `200` |
| `GET` 🔒 | `/api/usuarios/:id/bitacora` | Últimas 100 acciones personales (filtro opcional `?partida_id=`) | `200` |
| `PATCH` 🔒 | `/api/usuarios/:id` | Actualizar la propia cuenta | `200` |
| `DELETE` 🔒 | `/api/usuarios/:id` | Eliminar la propia cuenta | `200` |
| `GET` | `/api/salas` | Salas públicas en espera o en curso | `200` |
| `GET` | `/api/salas?codigo=EU-7K2P` | Buscar sala (pública o privada) por código de invitación | `200` |
| `GET` | `/api/salas/:id` | Detalle de una sala | `200` |
| `POST` 🔒 | `/api/salas` | Crear sala (el creador entra como dueño y listo) | `201` |
| `DELETE` 🔒 | `/api/salas/:id` | Eliminar sala (solo el dueño, mientras espera) | `200` |
| `POST` 🔒 | `/api/salas/:id/participantes` | Entrar a la sala (`{ codigo }` si es privada) | `201` (`200` si ya estaba) |
| `PATCH` 🔒 | `/api/salas/:id/participantes/:nombre_usuario` | Marcarse listo `{ listo }` | `200` |
| `DELETE` 🔒 | `/api/salas/:id/participantes/:nombre_usuario` | Salir de la sala o expulsar (dueño) | `200` |
| `POST` 🔒 | `/api/salas/:id/partidas` | Crear la partida de la sala (solo el dueño) | `201` |
| `GET` | `/api/partidas?estado=en_curso` | Listar partidas (filtro opcional por estado) | `200` |
| `GET` | `/api/partidas/:id` | `EstadoPartida` (con `privado` si quien pregunta juega) | `200` |
| `PATCH` 🔒 | `/api/partidas/:id/jugadores/:jugador_id` | Abandonar la partida `{ "estado": "abandonado" }` | `200` |
| `GET` | `/api/partidas/:id/jugadas` | Historial de jugadas de la partida | `200` |
| `POST` 🔒 | `/api/partidas/:id/jugadas` | Hacer una jugada en el turno propio | `201` |
| `GET` | `/api/tablero` | Ciudades, rutas y puntos por longitud | `200` |
| `GET` | `/api/estadisticas/global` | Métricas de la comunidad, leaderboard Top 10, distribución y actividad | `200` |
| `GET` | `/api/estado` | Verificar que el servidor responde | `200` |
| `GET` 🔒 | `/api/admin/resumen` | Resumen de métricas globales del sistema (rol `moderador`) | `200` |
| `GET` 🔒 | `/api/admin/usuarios` | Listado de usuarios y sanciones (filtros `?buscar=`, `?rol=`, `?estado=`) | `200` |
| `GET` 🔒 | `/api/admin/usuarios/:id` | Ficha detallada de una cuenta y sus acciones de moderación | `200` |
| `POST` 🔒 | `/api/admin/usuarios/:id/sancion` | Aplicar suspensión temporal o baneo (`{ tipo, horas?, motivo }`) | `201` |
| `DELETE` 🔒 | `/api/admin/usuarios/:id/sancion` | Levantar sanción vigente (`{ motivo }`) | `200` |
| `PATCH` 🔒 | `/api/admin/usuarios/:id/rol` | Cambiar rol `jugador` ↔ `moderador` (solo `administrador`) | `200` |
| `DELETE` 🔒 | `/api/admin/usuarios/:id` | Dar de baja cuenta sin borrar partidas (solo `administrador`) | `200` |
| `GET` 🔒 | `/api/admin/partidas` | Listado administrativo de partidas (filtro `?estado=`) | `200` |
| `PATCH` 🔒 | `/api/admin/partidas/:id` | Cancelar una partida en curso (`{ estado: "cancelada", motivo }`) | `200` |
| `DELETE` 🔒 | `/api/admin/salas/:id` | Cerrar una sala en espera (`{ motivo }`) | `200` |
| `GET` 🔒 | `/api/admin/moderacion` | Bitácora de las últimas 100 acciones de moderación | `200` |

---

### 3.3 Estructuras de Datos

#### 3.3.1 Sala

```json
{
  "sala_id": 4,
  "nombre": "Mar Negro",
  "dueno": "lukas_v",
  "es_privada": false,
  "codigo_invitacion": null,
  "max_jugadores": 3,
  "estado": "en_espera",
  "partida_id": null,
  "jugadores": [
    { "nombre_usuario": "lukas_v", "listo": true },
    { "nombre_usuario": "emi_c", "listo": true },
    { "nombre_usuario": "ale_mora", "listo": false }
  ]
}
```

| Campo | Descripción |
|---|---|
| `estado` | `en_espera`, `en_curso` (ya tiene partida) o `cerrada` (su partida terminó). |
| `codigo_invitacion` | Solo visible para quienes están en la sala; `null` para el resto. |
| `partida_id` | La partida que nació de la sala. Una sala tiene **una sola** partida. |
| `jugadores` | Participantes en orden de llegada, con su estado de "listo". |

#### 3.3.2 Estado de la Partida (`EstadoPartida`)

Se obtiene con `GET /api/partidas/:id` y se retorna también al crear la partida, tras cada jugada y al abandonar. Separa lo público de lo privado del jugador que consulta:

```json
{
  "partida_id": 2,
  "sala_id": 4,
  "nombre_sala": "Mar Negro",
  "estado": "en_curso",
  "fase": "turnos",
  "planificacion_termina_en": "2026-11-12T14:04:00.000Z",
  "es_ronda_final": false,
  "turno": {
    "numero": 3,
    "jugador_id": 6,
    "iniciado_en": "2026-11-12T14:04:10.000Z",
    "expira_en": "2026-11-12T14:06:10.000Z"
  },
  "cartas_visibles": ["rojo", "verde", "comodin", "azul", "naranja"],
  "cartas_en_mazo": 89,
  "cartas_en_descarte": 2,
  "descarte_superior": ["azul", "azul"],
  "jugadores": [
    {
      "jugador_id": 5,
      "nombre_usuario": "ale_mora",
      "color_jugador": "negro",
      "orden_turno": 1,
      "estado": "activo",
      "carreteras_restantes": 43,
      "cantidad_cartas_mano": 2,
      "permisos_usados": 0,
      "tiene_mejora_desafio_largo": false
    },
    {
      "jugador_id": 6,
      "nombre_usuario": "lukas_v",
      "color_jugador": "azul",
      "orden_turno": 2,
      "estado": "activo",
      "carreteras_restantes": 45,
      "cantidad_cartas_mano": 6,
      "permisos_usados": 0,
      "tiene_mejora_desafio_largo": false
    }
  ],
  "rutas_reclamadas": [
    { "ruta_id": 3, "jugador_id": 5 }
  ],
  "permisos_circulacion": [],
  "bitacora": [
    { "numero_turno": 1, "jugador_id": 5, "tipo_accion": "inicio_partida", "descripcion": "Comienza la partida con 3 jugadores. Parte ale_mora" },
    { "numero_turno": 2, "jugador_id": 5, "tipo_accion": "construir_ruta", "descripcion": "ale_mora construyó Londres – Dieppe" }
  ],
  "ganador_jugador_id": null,
  "creada_en": "2026-11-12T14:03:00.000Z",
  "finalizada_en": null,
  "privado": {
    "jugador_id": 6,
    "puntaje": 0,
    "mano": { "azul": 2, "verde": 1, "comodin": 3 },
    "desafios": [
      {
        "desafio_id": 5,
        "tipo": "largo",
        "ciudad_a_id": 10,
        "ciudad_b_id": 21,
        "ciudad_a": "Lisboa",
        "ciudad_b": "Danzig",
        "puntos": 20,
        "completado": false
      }
    ],
    "accion_pendiente": null
  }
}
```

| Campo | Descripción |
|---|---|
| `estado` | `en_curso` o `finalizada` (`abandonada` solo en partidas antiguas). |
| `fase` | `planificacion` (los 3 minutos iniciales, en los que nadie puede jugar), `turnos` o `finalizada`. |
| `planificacion_termina_en` | Fin de la planificación; el primer turno empieza en ese momento. |
| `turno.expira_en` | Momento en que el turno pasa al siguiente jugador (120 segundos desde `turno.iniciado_en`). Durante la planificación, el primer turno ya figura con `iniciado_en` igual al fin de la planificación. Cuando vence, el servidor procesa el turno perdido y avisa por WebSocket. |
| `jugadores` | En orden de turno: es la vuelta a la mesa en sentido horario partiendo por el jugador sorteado. `color_jugador` corresponde a su asiento. |
| `jugadores[].estado` | `activo` o `abandonado`. |
| `jugadores[].cantidad_cartas_mano` | Total de cartas de cada jugador (los colores son privados). |
| `es_ronda_final` | `true` cuando un jugador termina su turno con 2 carreteras o menos: todos juegan un último turno, incluido él. |
| `bitacora` | Últimas 40 entradas del historial (`GET /api/partidas/:id/jugadas` entrega el historial completo). |
| `privado` | Solo si quien consulta es jugador de la partida; `null` en otro caso. |
| `privado.puntaje` | Puntos por rutas construidas. Desafíos, ruta más larga y permisos se suman al final. |
| `privado.accion_pendiente` | Puente esperando confirmación del sobrecosto (solo para el jugador en turno). |

Cuando la partida termina, cada jugador incluye además su resultado (ver sección 3.6).

#### 3.3.3 Tablero — `GET /api/tablero`

Datos fijos guardados en PostgreSQL (seeders `ciudades`, `rutas`), incluido cómo se dibuja cada elemento:

```json
{
  "ciudades": [
    { "id": 7, "nombre": "París", "codigo": "PAR", "coord_x": 665, "coord_y": 795, "etiqueta": { "x": 794, "y": 813, "alineacion": "end" } }
  ],
  "rutas": [
    {
      "id": 20,
      "ciudad_a_id": 7,
      "ciudad_b_id": 14,
      "longitud": 3,
      "color": "gris",
      "es_puente": true,
      "trazado": { "curva": 0, "desplazamiento": 0, "waypoints": null, "fija": false, "maritima": false }
    }
  ],
  "puntos_por_longitud": { "1": 1, "2": 2, "3": 4, "4": 7, "5": 10, "6": 15, "8": 21 }
}
```

---

### 3.4 Contratos

#### A. Registro — `POST /api/auth/registro`
```json
{ "nombre_usuario": "comandante_26", "email": "operador@conecta-europa.cl", "password": "conecta123", "confirmPassword": "conecta123" }
```
`201 Created`:
```json
{
  "usuario": { "id": 17, "nombre_usuario": "comandante_26", "email": "operador@conecta-europa.cl", "rol": "jugador" },
  "token": "<JWT>"
}
```
Errores: `400 VALIDACION_FALLIDA`, `409 USUARIO_EN_USO`.

#### B. Inicio de Sesión — `POST /api/auth/login`
```json
{ "identificador": "ale_mora", "password": "conecta123" }
```
`200 OK`: `{ "usuario": { "id": 3, "nombre_usuario": "ale_mora", "email": "ale_mora@conecta-europa.cl", "rol": "jugador" }, "token": "<JWT>" }`. Error: `401 CREDENCIALES_INVALIDAS`.

#### C. Crear Sala — `POST /api/salas` 🔒
```json
{ "nombre": "Expreso de Oriente", "es_privada": false, "max_jugadores": 4 }
```
`201 Created` con la `Sala` y el header `Location: /api/salas/7`. Las salas privadas reciben un `codigo_invitacion` generado por el servidor. Errores: `400 VALIDACION_FALLIDA`, `409 YA_EN_PARTIDA`.

#### D. Buscar Sala por Código — `GET /api/salas?codigo=EU-7K2P`
`200 OK` con un arreglo de `Sala` (vacío si el código no existe).

#### E. Entrar a una Sala — `POST /api/salas/:id/participantes` 🔒
Cuerpo vacío, o `{ "codigo": "EU-7K2P" }` si la sala es privada. `201 Created` con la `Sala` actualizada (`200 OK` si el usuario ya estaba adentro). Errores: `403 CODIGO_INVALIDO`, `404 RECURSO_NO_ENCONTRADO`, `409 SALA_EN_CURSO`, `409 SALA_LLENA`, `409 YA_EN_PARTIDA`.

#### F. Marcarse Listo — `PATCH /api/salas/:id/participantes/:nombre_usuario` 🔒
```json
{ "listo": true }
```
`200 OK` con la `Sala`. Cada participante solo cambia su propio estado. Errores: `400 VALIDACION_FALLIDA`, `403 NO_AUTORIZADO`, `409 SALA_EN_CURSO`.

#### G. Salir o Expulsar — `DELETE /api/salas/:id/participantes/:nombre_usuario` 🔒
`200 OK` con la `Sala`. Un participante puede salir; el dueño además puede expulsar. Errores: `403 NO_ES_DUENO`, `404 RECURSO_NO_ENCONTRADO`, `409 DUENO_EN_SALA` (el dueño debe eliminar la sala).

#### H. Crear la Partida de una Sala — `POST /api/salas/:id/partidas` 🔒
Sin cuerpo. Solo el dueño, con al menos 2 participantes y todos listos. El servidor:
1. Sienta a los jugadores al azar alrededor del tablero; cada asiento tiene un color.
2. Sortea quién parte; desde ahí los turnos avanzan en sentido horario (`orden_turno`).
3. Baraja el mazo (8 colores × 12 + 14 comodines), reparte 4 cartas a cada jugador, deja 5 visibles y entrega 1 desafío largo y 3 cortos a cada uno.
4. Abre **3 minutos de planificación** (`fase: "planificacion"`): todos ven el tablero, su mano y sus desafíos, pero ninguna jugada se acepta. Al terminar empieza el primer turno.

`201 Created` con el `EstadoPartida` inicial y `Location: /api/partidas/2`. La sala pasa a `en_curso`. Errores: `403 NO_ES_DUENO`, `409 SALA_EN_CURSO` (la sala ya tiene su partida), `409 JUGADORES_NO_LISTOS`, `422 JUGADORES_INSUFICIENTES`.

#### I. Hacer una Jugada — `POST /api/partidas/:id/jugadas` 🔒

Cada jugada es un registro del historial de la partida. El cuerpo indica el `tipo` y sus datos. El servidor valida que la partida siga en curso, que haya terminado la planificación, que sea el turno del jugador y que la jugada cumpla las reglas; si todo está bien aplica sus efectos, los guarda en PostgreSQL, pasa el turno al siguiente jugador y responde `201 Created`:

```json
{
  "resultado": { "...": "depende del tipo de jugada" },
  "estado": { "...": "EstadoPartida actualizado" }
}
```

| `tipo` | Cuerpo | `resultado` |
|---|---|---|
| `robar_cartas` | `{ "origen": "mazo" }` | `{ "cartas_obtenidas": ["azul", "verde"] }` (3 con la mejora del desafío largo) |
| `robar_cartas` | `{ "origen": "visible", "indices": [0, 3] }` | `{ "cartas_obtenidas": [...] }`. 2 cartas que no sean comodín, o 1 comodín. |
| `construir_ruta` | `{ "ruta_id": 15, "cartas_a_pagar": { "azul": 3, "comodin": 1 } }` | `{ "ruta_id", "puntos_obtenidos", "carreteras_restantes", "desafios_completados_nuevos" }` |
| `construir_puente` | `{ "ruta_id": 20, "color_declarado": "rojo", "cartas_a_pagar": { "rojo": 3 } }` | `{ "ruta_id", "cartas_reveladas", "costo_adicional", "estado_construccion" }` |
| `confirmar_puente` | `{ "ruta_id": 20, "aceptar": true, "cartas_adicionales": { "rojo": 1, "comodin": 1 } }` | `{ "ruta_id", "estado_construccion", "puntos_obtenidos", "desafios_completados_nuevos" }` |
| `comprar_permiso` | `{ "ruta_id": 3 }` (`cartas_a_pagar` opcional) | `{ "ruta_id", "permisos_restantes", "desafios_completados_nuevos" }` |

**Puentes (dos pasos):** al construir un puente se revelan 3 cartas del mazo; cada una del color declarado o comodín suma una carta al costo. `estado_construccion` puede ser:
- `completada`: no hubo sobrecosto, el puente queda construido.
- `fallida`: no alcanzan las cartas para el sobrecosto; el jugador pierde el turno y conserva sus cartas.
- `pendiente_confirmacion`: el turno sigue siendo del jugador, que debe enviar `confirmar_puente` aceptando (paga base + sobrecosto) o rechazando (pierde el turno). Mientras tanto cualquier otra jugada responde `422 ACCION_PENDIENTE`.

**Permisos de circulación:** solo sobre rutas construidas por un rival; cuestan 1, 2 y 3 comodines (máximo 3 por jugador). Sirven para completar desafíos, no para la ruta más larga.

Errores: `400 VALIDACION_FALLIDA` (cuerpo mal formado: tipo, origen, colores o cantidades inválidas), `403 NO_ES_JUGADOR`, `404 RECURSO_NO_ENCONTRADO` (partida o ruta), y `422` cuando la jugada viola las reglas: `PLANIFICACION_EN_CURSO`, `NO_ES_TU_TURNO`, `PARTIDA_FINALIZADA`, `JUGADOR_RETIRADO`, `ACCION_PENDIENTE`, `NO_HAY_PUENTE_PENDIENTE`, `SELECCION_CARTAS_INVALIDA`, `MAZO_AGOTADO`, `RUTA_OCUPADA`, `RUTA_ES_PUENTE`, `RUTA_NO_ES_PUENTE`, `CARRETERAS_INSUFICIENTES`, `CARTAS_INSUFICIENTES`, `PAGO_INVALIDO`, `PERMISOS_AGOTADOS`, `PERMISO_DUPLICADO`, `RUTA_NO_RECLAMADA`, `RUTA_PROPIA`.

#### J. Abandonar la Partida — `PATCH /api/partidas/:id/jugadores/:jugador_id` 🔒
```json
{ "estado": "abandonado" }
```
`200 OK`:
```json
{ "mensaje": "Abandonaste la partida.", "estado": { "...": "EstadoPartida actualizado" } }
```
Cada jugador solo puede retirarse a sí mismo. Sus cartas van al descarte y sus rutas quedan libres (los permisos que otros tenían sobre ellas se pierden). Si era su turno, pasa al siguiente. Si queda un solo jugador activo, la partida termina y él gana. Errores: `400 VALIDACION_FALLIDA`, `403 NO_AUTORIZADO`, `404 RECURSO_NO_ENCONTRADO`, `409 PARTIDA_FINALIZADA`, `409 JUGADOR_RETIRADO`.

#### K. Historial de Jugadas — `GET /api/partidas/:id/jugadas`
```json
[
  { "jugada_id": 7, "numero_turno": 1, "jugador_id": 5, "nombre_usuario": "ale_mora", "tipo_accion": "inicio_partida", "descripcion": "Comienza la partida con 3 jugadores. Parte ale_mora", "creada_en": "2026-11-12T14:03:00.000Z" }
]
```
`tipo_accion`: `inicio_partida`, `robar_cartas`, `construir_ruta`, `construir_puente`, `puente_pendiente`, `puente_fallido`, `comprar_permiso`, `mejora_desafio_largo`, `inicio_ronda_final`, `turno_agotado`, `abandonar`, `partida_finalizada`.

---

### 3.5 Catálogo de Errores

| Código HTTP | Código interno | Motivo |
|---|---|---|
| `400` | `VALIDACION_FALLIDA` | JSON mal formado, campos requeridos ausentes o con formato inválido. |
| `401` | `NO_AUTENTICADO` | Falta identificar al usuario en una ruta protegida. |
| `401` | `CREDENCIALES_INVALIDAS` | Identificador o contraseña incorrectos al iniciar sesión. |
| `403` | `NO_AUTORIZADO` | Intento de modificar la cuenta, el estado o el jugador de otra persona. |
| `403` | `CUENTA_SANCIONADA` | La cuenta está suspendida, baneada o dada de baja. La respuesta incluye `sancion: { tipo, hasta, motivo }` y el `message` explica el motivo y hasta cuándo dura. |
| `403` | `NO_ES_DUENO` | Solo el dueño de la sala puede iniciar, expulsar o eliminar. |
| `403` | `CODIGO_INVALIDO` | Código de invitación incorrecto para una sala privada. |
| `403` | `NO_ES_JUGADOR` | El usuario no participa en la partida. |
| `404` | `RECURSO_NO_ENCONTRADO` | La ruta HTTP, usuario, sala, participante, partida, jugador o ruta del tablero no existe. |
| `409` | `USUARIO_EN_USO` / `REGISTRO_DUPLICADO` | Nombre de usuario o correo ya registrado. |
| `409` | `YA_EN_PARTIDA` | El usuario ya está en otra sala o partida. |
| `409` | `SALA_LLENA` | La sala alcanzó su cupo máximo. |
| `409` | `SALA_EN_CURSO` | La sala ya no está en espera (ya tiene su partida). |
| `409` | `JUGADORES_NO_LISTOS` | Hay participantes que no están listos. |
| `409` | `DUENO_EN_SALA` | El dueño no puede salir de su sala; debe eliminarla. |
| `409` | `PARTIDA_FINALIZADA` / `JUGADOR_RETIRADO` | No se puede abandonar una partida terminada o ya abandonada. |
| `422` | `JUGADORES_INSUFICIENTES` | Se necesitan al menos 2 jugadores para crear la partida. |
| `422` | `PLANIFICACION_EN_CURSO` | Jugada durante los 3 minutos de planificación del inicio. |
| `422` | `NO_ES_TU_TURNO` | Jugada fuera de turno. |
| `422` | `PARTIDA_FINALIZADA` | Jugada en una partida terminada. |
| `422` | `JUGADOR_RETIRADO` | Jugada de un jugador que abandonó. |
| `422` | `ACCION_PENDIENTE` | Hay un puente esperando confirmación: solo se acepta `confirmar_puente`. |
| `422` | `NO_HAY_PUENTE_PENDIENTE` | `confirmar_puente` sin un puente pendiente para esa ruta. |
| `422` | `SELECCION_CARTAS_INVALIDA` | Selección antirreglamentaria de cartas visibles. |
| `422` | `MAZO_AGOTADO` | No quedan cartas en el mazo ni en el descarte. |
| `422` | `RUTA_OCUPADA` | La ruta ya fue construida. |
| `422` | `RUTA_ES_PUENTE` / `RUTA_NO_ES_PUENTE` | Tipo de jugada que no corresponde a la ruta. |
| `422` | `CARRETERAS_INSUFICIENTES` | No quedan carreteras suficientes para la longitud de la ruta. |
| `422` | `CARTAS_INSUFICIENTES` | La mano no cubre el pago declarado. |
| `422` | `PAGO_INVALIDO` | El pago mezcla colores, no corresponde al color de la ruta o no suma lo que debe. |
| `422` | `PERMISOS_AGOTADOS` | El jugador ya usó sus 3 permisos. |
| `422` | `PERMISO_DUPLICADO` | El jugador ya tiene un permiso sobre esa ruta. |
| `422` | `RUTA_NO_RECLAMADA` / `RUTA_PROPIA` | El permiso solo se compra sobre rutas construidas por un rival. |
| `500` | `ERROR_INTERNO` | Error no controlado en el servidor. |

---

### 3.6 Fin de Partida y Desglose de Puntajes

Cuando termina la ronda final (o queda un solo jugador activo), el servidor calcula el resultado, cierra la partida y su sala, y el `EstadoPartida` pasa a `"estado": "finalizada"`. Cada jugador incluye entonces su resultado y sus desafíos revelados:

```json
{
  "jugador_id": 5,
  "nombre_usuario": "ale_mora",
  "color_jugador": "negro",
  "orden_turno": 1,
  "estado": "activo",
  "puntaje": 52,
  "posicion": 1,
  "desglose": {
    "rutas": 52,
    "desafios_completados": 35,
    "desafios_fallidos": -5,
    "ruta_mas_larga": 10,
    "permisos_no_usados": 4,
    "total": 96
  },
  "longitud_ruta_mas_larga": 17,
  "desafios": [
    { "desafio_id": 5, "tipo": "largo", "ciudad_a_id": 10, "ciudad_b_id": 21, "ciudad_a": "Lisboa", "ciudad_b": "Danzig", "puntos": 20, "completado": true }
  ]
}
```

| Campo de `desglose` | Cálculo |
|---|---|
| `rutas` | Suma de puntos por longitud de las rutas construidas. |
| `desafios_completados` / `desafios_fallidos` | Puntos de los desafíos cumplidos (positivo) y no cumplidos (negativo). |
| `ruta_mas_larga` | 10 puntos para quien tenga el camino continuo más largo (los permisos no cuentan). |
| `permisos_no_usados` | `(3 − permisos_usados) × 4`. |

**Posición:** los jugadores activos van antes que los que abandonaron. Entre ellos se ordena por `total`; en caso de empate gana quien completó más desafíos, luego quien usó menos permisos y finalmente quien terminó con menos cartas en la mano.

### 3.7 Comunicación en Tiempo Real (WebSockets — Socket.io)

El cliente establece conexión WebSocket desde `src/services/socket.js` usando `socket.io-client` hacia el origen del servidor (`VITE_API_URL` sin el sufijo `/api`; en producción `https://abj-backend-s2-26-2.onrender.com`), enviando `{ auth: { token } }` en el handshake. No hay *polling*: todas las actualizaciones llegan por estos eventos sobre los 4 canales del protocolo (`lobby`, `sala_<id>`, `partida_<id>` y el canal personal automático `usuario_<id>`), validados con `NO_AUTENTICADO` / `CUENTA_SANCIONADA` y confirmaciones `ack` (`{ ok }`). El detalle completo de contratos y payloads figura en [`docs/protocolo.md`](docs/protocolo.md).

| Dirección | Evento | Carga útil / `ack` | Canal | Descripción |
|---|---|---|---|---|
| Cliente → Servidor | `lobby:unirse` | `_datos` + ack `{ ok: true }` | `lobby` | Suscribe `BuscarPartida.jsx` y `Estadisticas.jsx` al canal `lobby` (también sin sesión) |
| Cliente → Servidor | `lobby:salir` | — | `lobby` | Desuscribe al salir de las vistas del canal `lobby` |
| Cliente → Servidor | `sala:unirse` | `salaId` o `{ salaId \| sala_id }` + ack `{ ok }` | `sala_<id>` | Suscribe la vista `Sala.jsx` al canal `sala_${salaId}`; el servidor confirma con `{ ok }` |
| Cliente → Servidor | `sala:salir` | `salaId` o `{ salaId \| sala_id }` | `sala_<id>` | Desuscribe al salir de la sala de espera |
| Cliente → Servidor | `partida:unirse` | `partidaId` o `{ partidaId \| partida_id }` + ack `{ ok }` | `partida_<id>` | Suscribe la vista `Juego.jsx` al canal `partida_${partidaId}`; el servidor confirma con `{ ok }` |
| Cliente → Servidor | `partida:salir` | `partidaId` o `{ partidaId \| partida_id }` | `partida_<id>` | Desuscribe al desmontar la vista del tablero |
| Servidor → Cliente | `sala:actualizada` | Objeto público de sala o estado `en_curso` / `cerrada` (`eliminada: true`) | `sala_<id>` | Sincroniza participantes y estado `listo` en tiempo real |
| Servidor → Cliente | `partida:iniciada` | `{ sala_id, partida_id }` | `sala_<id>` | Navega automáticamente a `/juego` al iniciar partida |
| Servidor → Cliente | `partida:actualizada` | `{ partida_id, estado, fase?, es_ronda_final?, turno, ganador_jugador_id, tipo_accion }` | `partida_<id>` | Recarga al instante `EstadoPartida` tras jugadas, abandono, turno vencido (`turno_agotado`) o fin/cancelación de partida |
| Servidor → Cliente | `salas:actualizadas` | `{}` | `lobby` | Recarga el listado de salas (`GET /api/salas`) y actualiza las métricas globales en `Estadisticas.jsx` (`GET /api/estadisticas/global`) |
| Servidor → Cliente | `cuenta:sancionada` | `{ sancion, message }` | `usuario_<id>` | La cuenta fue sancionada: `App.jsx` cierra la sesión y `/login` muestra el motivo. El servidor desconecta el socket justo después |

---

## 4. Cambios respecto a las Entregas 2, 3 y 4

### 4.1 Correcciones de la Entrega 3

- **Eliminación de los datos simulados:** se eliminaron `src/services/servidorSimulado.js` y toda la carpeta `src/data/` (`mockTablero.json`, `mockDesafios.json`, `mockPartidas.json`, `coloresJugador.json` y `disenoTablero.json`). Esos datos ahora viven en PostgreSQL y se cargan con los seeders del backend:
  - Ciudades, rutas y desafíos: seeders `ciudades`, `rutas` y `desafios` (las ciudades y rutas incluyen también su dibujo: `codigo`, `etiqueta` y `trazado`).
  - La lógica del juego (mazo, reparto, turnos, construcción, puentes, permisos, ronda final y puntaje) la ejecuta el backend, que guarda cada cambio en la base de datos.
  - El color de cada jugador lo asigna el servidor según su asiento en la mesa y se envía por nombre (`"verde"`, `"azul"`, ...). El frontend solo decide cómo se pinta cada nombre (CSS).
- **Se eliminó el modo "Probar juego"** (partida de prueba contra rivales que no jugaban): ahora solo existen partidas reales que nacen de una sala.
- **Endpoints REST orientados a recursos:** las acciones dejaron de ser verbos en la URL.

| Antes | Ahora |
|---|---|
| `GET /api/salas/codigo/:codigo` | `GET /api/salas?codigo=:codigo` |
| `POST /api/salas/:id/unirse` | `POST /api/salas/:id/participantes` |
| `PATCH /api/salas/:id/listo` | `PATCH /api/salas/:id/participantes/:nombre_usuario` |
| `DELETE /api/salas/:id/jugadores/:nombre_usuario` | `DELETE /api/salas/:id/participantes/:nombre_usuario` |
| `POST /api/salas/:id/iniciar` | `POST /api/salas/:id/partidas` |
| `GET /api/partidas/:id/estado` | `GET /api/partidas/:id` |
| `POST /api/partidas/:id/acciones/robar-cartas` (y demás acciones) | `POST /api/partidas/:id/jugadas` con `{ "tipo": "robar_cartas", ... }` |
| `POST /api/partidas/:id/acciones/confirmar-puente` | `POST /api/partidas/:id/jugadas` con `{ "tipo": "confirmar_puente", ... }` |
| `POST /api/partidas/:id/abandonar` | `PATCH /api/partidas/:id/jugadores/:jugador_id` con `{ "estado": "abandonado" }` |
| `POST /api/partidas/:id/turno/finalizar` | Eliminado: el turno pasa solo después de cada jugada o cuando se acaban los 120 segundos |

### 4.2 Otros ajustes del protocolo

- Las jugadas que violan las reglas (incluida la jugada fuera de turno, `NO_ES_TU_TURNO`) responden `422 Unprocessable Entity`, y las de cuerpo mal formado `400 Bad Request`.
- `color_jugador` pasó de un código hexadecimal a un nombre de color.
- `EstadoPartida` agrega `sala_id`, `nombre_sala`, `turno.iniciado_en`, `jugadores[].estado`, `creada_en`, `finalizada_en` y, en cada desafío, `ciudad_a_id`/`ciudad_b_id`.
- **Asientos y turnos:** los jugadores se sientan al azar alrededor del tablero, se sortea quién parte y los turnos avanzan en sentido horario.
- **Planificación inicial:** al crear la partida hay 3 minutos en los que todos pueden estudiar el tablero, su mano y sus desafíos sin jugar. `EstadoPartida` agrega `fase` y `planificacion_termina_en`, y las jugadas en ese tiempo responden `422 PLANIFICACION_EN_CURSO`. En la vista aparece una ventana que lo explica y un reloj grande en la cabecera, que después cuenta los 2 minutos de cada turno.
- **Abandono:** las rutas del jugador que abandona quedan libres y, si queda un solo jugador, la partida termina y él gana.

### 4.3 Novedades de la Entrega 4

- **Autenticación con JWT (`Authorization: Bearer <token>`):** reemplazo definitivo de `X-Usuario-Id` manteniendo intactos los contratos REST y agregando soporte en `src/services/api.js` y en el handshake WebSocket.
- **Capa en tiempo real con `socket.io-client` (`src/services/socket.js`):** actualización instantánea en `Sala.jsx` y `Juego.jsx` mediante eventos bidireccionales.

### 4.4 Correcciones de la Entrega 4 (en la Entrega 5)

- **Sesión persistente:** la sesión se guarda en `localStorage` (`src/services/sesion.js`) y sobrevive a recargar la página.
- **Rutas protegidas:** `RutaPrivada` protege `/crear-sala`, `/sala/:salaId` y `/juego`.
- **Tiempo real confiable:** se corrigió un doble `connect()` del socket que cortaba la conexión y perdía eventos (por ejemplo, jugadores entrando a la sala o marcándose listos). Cada suscripción se confirma con un ack, tras el cual se pide el estado actual.
- **Sin polling:** sala, tablero y listado de salas se actualizan solo por WebSocket; el backend avisa también los turnos vencidos mediante su reloj de turnos.

### 4.5 Cuentas sancionadas (Entrega 5)

- Si una petición responde `403 CUENTA_SANCIONADA`, `src/services/api.js` borra la sesión guardada y `App.jsx` manda al login, que muestra el motivo de la sanción y hasta cuándo dura.
- La sanción también llega por WebSocket (`cuenta:sancionada`) en el momento en que un moderador la aplica, así que el jugador sale aunque no esté haciendo nada. Si vuelve con una sesión guardada, el servidor rechaza la conexión del socket con el mismo motivo.
- El aviso vive en el estado de `App.jsx` y no en el de la navegación: así no se pierde cuando `RutaPrivada` también redirige al login.

### 4.6 Paneles de Administración/Moderación, Perfil, Dashboard Global y ESLint Airbnb (Entrega 5)

- **Paneles de administración y moderación (`/admin` y `/moderacion`):** `Admin.jsx` / `Admin.css`, `RutaAdministrador.jsx`, `RutaModerador.jsx` y las operaciones `/api/admin/*` en `src/services/api.js` habilitan las acciones de moderación por jerarquía de rol (suspensión temporal, baneo, levantamiento, cancelación de partidas en curso, cambio de rol y baja definitiva para administradores), además de métricas generales y bitácora de moderación.
- **Perfil e historial personal (`/perfil`):** `Perfil.jsx` consulta `GET /api/usuarios/:id/historial` y `GET /api/usuarios/:id/bitacora`, presentando estadísticas personales, tabla de partidas disputadas y bitácora de las últimas 100 acciones del usuario.
- **Dashboard estadístico global (`/estadisticas`):** `Estadisticas.jsx` y `Estadisticas.css` consumen `GET /api/estadisticas/global` (con recarga automática en tiempo real vía `salas:actualizadas` en el canal `lobby` y botón manual) para desplegar tarjetas KPI de la comunidad, tabla Leaderboard Top 10, gráficos comparativos (`Puntaje vs. líder`, `Tasa de victoria` y distribución por estado) usando etiquetas HTML nativas `<progress>` con **0% de estilos inline**, y listado de actividad reciente.
- **Calidad de código (ESLint Airbnb):** migración de linting a `.eslintrc.cjs` (`eslint-config-airbnb`) verificable mediante `npm run lint` con `0` errores y `0` advertencias.
- **Cierre de despliegue en Vercel (`https://conecta-europa.vercel.app`):** normalización de barras finales de `VITE_API_URL` en `src/services/api.js`, configuración `.env.example` documentada y reescritura SPA garantizada mediante `vercel.json`.
- **Declaración de uso de IA actualizada:** documentada en [docs/Declaracion_ia.md](docs/Declaracion_ia.md).
