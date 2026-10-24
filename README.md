# Conecta Europa - Frontend
## IIC2513 - Tecnologías y Aplicaciones Web

### Integrantes del Equipo
- **Benjamín Masson**
- **Joaquín Rubio**
- **Alejandro Mora**

### Enlace al Despliegue
- **Producción (Vercel):** [https://testeo-pi.vercel.app/]
### Enlace al Tablero Kanban
- **Trello:** [https://trello.com/b/rAcPrUsP/grupo-abj]

---

## 1. Instalación y Ejecución

Sigue estos comandos en tu terminal para clonar el repositorio, instalar dependencias y ejecutar la aplicación en el entorno de desarrollo local:

```bash
# 1. Clonar el repositorio
git clone <url-del-repositorio>

# 2. Entrar al directorio del proyecto
cd abj-Frontend-S2-26-2

# 3. Instalar las dependencias de Node
npm install

# 4. Iniciar el entorno de desarrollo con Vite
npm run dev
```

El servidor estará accesible en `http://localhost:5173`. Para compilar y verificar el build listo para producción:

```bash
# Compilar bundle de producción
npm run build

# Previsualizar el build compilado localmente
npm run preview
```

---

## 2. Decisiones Técnicas y Arquitectura

- **React con JavaScript Puro (ES6+):** Se utiliza exclusivamente JavaScript estándar moderno, prescindiendo totalmente de TypeScript, interfaces o tipados estáticos.
- **CSS Modular Nativo (`*.module.css`):** Estilización con aislamiento por componente para evitar fugas de estilos globales. Se prohíbe el uso de frameworks externos como Tailwind CSS o Bootstrap, así como estilos inline (`style={{...}}`).
- **Maquetación con HTML Semántico:** Estructura basada estrictamente en significado y accesibilidad, utilizando etiquetas como `<header>`, `<nav>`, `<main>`, `<section>`, `<form>`, `<fieldset>`, `<legend>`, `<label>` y `<span role="alert">`, descartando el uso de `<div>` cuando exista una alternativa semántica.
- **Distribución de Layouts con Flexbox y CSS Grid:** Alineación, centrado de tarjetas y flujo vertical de formularios mediante Flexbox con espaciado consistente (`gap`), complementado con CSS Grid para tableros y tarjetas.
- **Estética Dark Mode (Ambientación de Posguerra):** Paleta visual oscura y sobria inspirada en la reconstrucción comercial tras la Tercera Guerra Mundial (`#0d1014`, `#161b21`, `#2a313b`), contrastada con acentos vibrantes ámbar/naranja (`#f5a524`) para elementos interactivos y botones de acción principal, garantizando alto contraste y accesibilidad.
- **Enrutamiento SPA y Estado de Sesión en Memoria:** Navegación fluida del lado del cliente mediante `react-router-dom` (`BrowserRouter`, `Routes`, `Route`, `Link`, `useNavigate`) y soporte de producción para Vercel (`vercel.json` con reescritura hacia `/index.html`). La sesión se gestiona actualmente mediante elevación del estado (*lifting state up*) en `App.jsx`, manteniendo usuarios registrados y sesión activa de forma efímera en memoria con datos simulados (*mocks*), a la espera de la integración del backend definitivo.

---

## 3. Especificación del Protocolo JSON

Esta sección documenta los contratos de datos acordados para la comunicación entre el frontend y el backend mediante una API REST basada en JSON.

### 3.1 Convenciones Generales
- API REST. Todos los cuerpos van en JSON (`Content-Type: application/json`).
- Las rutas protegidas (🔒) requieren el header `Authorization: Bearer <JWT>`. El servidor identifica al jugador a partir del token, por lo que el cliente nunca envía su propio id en las acciones.
- Claves en `snake_case`, coherentes con el modelo ER. Fechas en formato ISO 8601 (UTC).
- Colores de carta válidos: `morado`, `azul`, `naranja`, `blanco`, `verde`, `amarillo`, `negro`, `rojo`, `comodin`. Las rutas usan esos 8 colores más `gris`.
- Las cartas en mano y los pagos se representan como un mapa asociativo `{ [color]: cantidad }`, por ejemplo `{ "azul": 3, "comodin": 1 }`.

---

### 3.2 Estructura del Estado del Juego (`EstadoPartida`)

Se obtiene mediante `GET /api/partidas/:id` 🔒 y se retorna tras cada acción exitosa. Separa los datos públicos de los datos privados del jugador en turno:

```json
{
  "partida_id": 17,
  "estado": "en_curso",
  "es_ronda_final": false,
  "turno": {
    "numero": 23,
    "jugador_id": 41,
    "expira_en": "2026-09-20T18:42:00Z"
  },
  "cartas_visibles": ["rojo", "verde", "comodin", "azul", "naranja"],
  "cartas_en_mazo": 58,
  "cartas_en_descarte": 12,
  "descarte_superior": ["azul", "azul", "comodin", "negro", "negro", "negro"],
  "jugadores": [
    {
      "jugador_id": 41,
      "nombre_usuario": "benja_m",
      "color_jugador": "#D64545",
      "orden_turno": 1,
      "carreteras_restantes": 38,
      "cantidad_cartas_mano": 6,
      "permisos_usados": 1,
      "tiene_mejora_desafio_largo": false
    },
    {
      "jugador_id": 42,
      "nombre_usuario": "joaco_r",
      "color_jugador": "#3B7DD8",
      "orden_turno": 2,
      "carreteras_restantes": 40,
      "cantidad_cartas_mano": 9,
      "permisos_usados": 0,
      "tiene_mejora_desafio_largo": true
    }
  ],
  "rutas_reclamadas": [
    { "ruta_id": 12, "jugador_id": 42 },
    { "ruta_id": 30, "jugador_id": 41 }
  ],
  "permisos_circulacion": [
    { "ruta_id": 12, "jugador_id": 41 }
  ],
  "bitacora": [
    {
      "numero_turno": 22,
      "jugador_id": 42,
      "tipo_accion": "construir_ruta",
      "descripcion": "joaco_r construyó París – Frankfurt"
    }
  ],
  "ganador_jugador_id": null,
  "privado": {
    "jugador_id": 41,
    "puntaje": 7,
    "mano": {
      "azul": 3,
      "blanco": 1,
      "verde": 2
    },
    "desafios": [
      {
        "desafio_id": 5,
        "tipo": "largo",
        "ciudad_a": "París",
        "ciudad_b": "Constantinopla",
        "puntos": 20,
        "completado": false
      },
      {
        "desafio_id": 11,
        "tipo": "corto",
        "ciudad_a": "París",
        "ciudad_b": "Frankfurt",
        "puntos": 5,
        "completado": true
      }
    ],
    "accion_pendiente": null
  }
}
```

| Campo | Descripción |
|---|---|
| `estado` | `en_curso`, `finalizada` o `abandonada`. |
| `es_ronda_final` | `true` cuando un jugador termina su turno con 2 carreteras o menos. |
| `turno.expira_en` | Momento en que el turno pasa automáticamente al siguiente jugador (120 segundos). Es `null` en partidas de prueba sin límite de tiempo. |
| `cartas_en_descarte` | Cartas en el descarte. Al acabarse el mazo, el descarte se baraja y pasa a ser el mazo. |
| `descarte_superior` | Últimas cartas descartadas (hasta 6). Son públicas para permitir visualizar el montón boca arriba. |
| `jugadores[].cantidad_cartas_mano` | Cantidad total de cartas en mano de cada rival (los colores son privados). |
| `jugadores[].tiene_mejora_desafio_largo` | Pública; señala si un rival completó su desafío largo. |
| `privado.puntaje` | Puntos del jugador por rutas construidas. Los desafíos, ruta más larga y permisos se suman al finalizar la partida. |
| `permisos_circulacion` | Rutas prestadas, marcadas en el tablero sin transferir su propiedad. |
| `bitacora` | Registro histórico de jugadas recientes para el panel de bitácora. |
| `privado.accion_pendiente` | Objeto activo cuando hay un puente pendiente de confirmación de sobrecargo. |

#### Configuración del Tablero — `GET /api/tablero`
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

### 3.3 Contratos de Autenticación, Salas y Juego

#### A. Registro de Usuario — `POST /api/auth/registro`
- **Request:**
```json
{
  "nombre_usuario": "comandante_26",
  "email": "operador@conecta-europa.eu",
  "password": "PasswordSegura123!",
  "confirmPassword": "PasswordSegura123!"
}
```
- **Response Exitosa (`201 Created`):**
```json
{
  "usuario": {
    "id": 15,
    "nombre_usuario": "comandante_26",
    "email": "operador@conecta-europa.eu",
    "rol": "Jugador"
  }
}
```
- **Response de Error (`400 Bad Request` o `409 Conflict`):**
```json
{
  "error": "USUARIO_EN_USO",
  "message": "El nombre de usuario o correo ya se encuentra registrado."
}
```

---

#### B. Inicio de Sesión — `POST /api/auth/login`
- **Request:**
```json
{
  "identificador": "comandante_26",
  "password": "PasswordSegura123!"
}
```
- **Response Exitosa (`200 OK`):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "usuario": {
    "id": 15,
    "nombre_usuario": "comandante_26",
    "email": "operador@conecta-europa.eu",
    "rol": "Jugador"
  },
  "partida_activa_id": null
}
```
- **Response de Error (`401 Unauthorized`):**
```json
{
  "error": "CREDENCIALES_INVALIDAS",
  "message": "Usuario o contraseña incorrectos."
}
```

---

#### C. Recolectar / Robar Cartas — `POST /api/partidas/:id/acciones/robar-cartas` 🔒
- **Request (Robo de Mazo Ciego):**
```json
{
  "origen": "mazo"
}
```
- **Request (Robo de Cartas Visibles):**
```json
{
  "origen": "visible",
  "indices": [0, 3]
}
```
- **Response Exitosa (`200 OK`):**
```json
{
  "resultado": {
    "cartas_obtenidas": ["azul", "verde"]
  },
  "estado": {
    "partida_id": 17,
    "estado": "en_curso"
  }
}
```
- **Response de Error (`422 Unprocessable Entity`):**
```json
{
  "error": "SELECCION_CARTAS_INVALIDA",
  "message": "No puedes tomar más de un comodín ni combinar cartas visibles con el mazo."
}
```

---

#### D. Construir Ruta — `POST /api/partidas/:id/acciones/construir-ruta` 🔒
- **Request:**
```json
{
  "ruta_id": 15,
  "cartas_a_pagar": {
    "azul": 3,
    "comodin": 1
  }
}
```
- **Response Exitosa (`200 OK`):**
```json
{
  "resultado": {
    "ruta_id": 15,
    "puntos_obtenidos": 7,
    "carreteras_restantes": 34,
    "desafios_completados_nuevos": [11]
  },
  "estado": {
    "partida_id": 17,
    "estado": "en_curso"
  }
}
```
- **Response de Error (`409 Conflict` o `422 Unprocessable Entity`):**
```json
{
  "error": "CARTAS_INSUFICIENTES",
  "message": "No tienes las cartas necesarias para costear la longitud de esta ruta."
}
```

---

#### E. Comprar Permiso de Circulación — `POST /api/partidas/:id/acciones/comprar-permiso` 🔒
- **Request:**
```json
{
  "ruta_id": 45
}
```
- **Response Exitosa (`200 OK`):**
```json
{
  "resultado": {
    "permiso_adquirido": true,
    "ruta_id": 45
  },
  "estado": {
    "partida_id": 17,
    "estado": "en_curso"
  }
}
```

---

#### F. Entidad Sala (Lobby y Sala de Espera) — `/api/salas` 🔒
- **Listar salas disponibles:** `GET /api/salas`
- **Crear Sala:** `POST /api/salas`
  - **Request:**
  ```json
  {
    "nombre": "Partida de Alejandro",
    "dueno": "ale_mora",
    "es_privada": false,
    "max_jugadores": 4
  }
  ```
  - **Response Exitosa (`201 Created`):**
  ```json
  {
    "sala_id": 101,
    "nombre": "Partida de Alejandro",
    "dueno": "ale_mora",
    "es_privada": false,
    "codigo_invitacion": null,
    "max_jugadores": 4,
    "estado": "en_espera",
    "jugadores": [{ "nombre_usuario": "ale_mora", "listo": true }]
  }
  ```
- **Unirse a Sala:** `POST /api/salas/:id/unirse`
- **Iniciar Partida desde Sala:** `POST /api/salas/:id/iniciar`
  - **Response Exitosa (`200 OK`):**
  ```json
  {
    "partida_id": 18,
    "sala_id": 101,
    "estado": {
      "partida_id": 18,
      "estado": "en_curso"
    }
  }
  ```

---

#### G. Finalizar Turno y Abandonar Partida — `/api/partidas/:id` 🔒
- **Finalizar Turno:** `POST /api/partidas/:id/turno/finalizar`
- **Abandonar Partida:** `POST /api/partidas/:id/abandonar`
- **Request:**
```json
{}
```
- **Response Exitosa (`200 OK`):**
```json
{
  "resultado": {
    "abandono": true
  },
  "estado": {
    "partida_id": 17,
    "estado": "abandonada"
  }
}
```

---

#### H. Construir Puente (Mecánica en Dos Pasos) 🔒

**Paso 1 — Declarar Puente — `POST /api/partidas/:id/acciones/construir-puente`:**
- **Request:**
```json
{
  "ruta_id": 22,
  "color_declarado": "verde",
  "cartas_a_pagar": { "verde": 2 }
}
```
- **Response (`200 OK` con acción pendiente si hay sobrecargo):**
```json
{
  "resultado": {
    "ruta_id": 22,
    "cartas_reveladas": ["verde", "rojo", "comodin"],
    "costo_adicional": 2,
    "estado_construccion": "pendiente_confirmacion"
  },
  "estado": {
    "partida_id": 17,
    "estado": "en_curso"
  }
}
```

**Paso 2 — Confirmar o Rechazar Sobrecargo — `POST /api/partidas/:id/acciones/confirmar-puente`:**
- **Request:**
```json
{
  "ruta_id": 22,
  "aceptar": true,
  "cartas_adicionales": { "verde": 1, "comodin": 1 }
}
```
- **Response Exitosa (`200 OK`):**
```json
{
  "resultado": {
    "ruta_id": 22,
    "estado_construccion": "completada",
    "puntos_obtenidos": 4,
    "desafios_completados_nuevos": []
  },
  "estado": {
    "partida_id": 17,
    "estado": "en_curso"
  }
}
```

---

### 3.4 Catálogo de Errores del Protocolo

Todas las respuestas de error en la API presentan una estructura estandarizada:

```json
{
  "error": "CODIGO_ERROR",
  "message": "Descripción detallada del error."
}
```

| Código HTTP | Código Interno | Motivo / Causa |
|---|---|---|
| `400` | `VALIDACION_FALLIDA` | Formato JSON incorrecto o campos requeridos ausentes. |
| `401` | `NO_AUTENTICADO` | Token JWT ausente, expirado o malformado. |
| `401` | `CREDENCIALES_INVALIDAS` | Identificador o contraseña errónea en inicio de sesión. |
| `403` | `NO_ES_TU_TURNO` | El jugador intentó realizar una acción fuera de su turno. |
| `403` | `NO_ES_DUENO` | Solo el creador de la sala puede iniciar la partida. |
| `404` | `RECURSO_NO_ENCONTRADO` | La sala, partida o ruta indicada no existe. |
| `409` | `USUARIO_EN_USO` | Nombre de usuario o correo ya registrado. |
| `409` | `SALA_LLENA` | La sala alcanzó su cupo máximo de jugadores. |
| `409` | `YA_EN_PARTIDA` | El usuario ya se encuentra activo en otra partida. |
| `409` | `RUTA_OCUPADA` | La ruta ya fue reclamada previamente por otro competidor. |
| `409` | `ACCION_PENDIENTE` | Hay un puente esperando confirmación: solo se acepta `confirmar-puente`. |
| `409` | `NO_HAY_PUENTE_PENDIENTE`| Invocación de `confirmar-puente` sin existir un puente pendiente. |
| `409` | `PERMISO_DUPLICADO` | El jugador ya posee un permiso de circulación en esa ruta. |
| `409` | `PARTIDA_FINALIZADA` | Intento de enviar una acción a una partida terminada. |
| `422` | `CARTAS_INSUFICIENTES` | La mano del jugador no cubre las cartas del pago declarado. |
| `422` | `PAGO_INVALIDO` | Color de pago no coincide con el de la ruta o mezcla colores. |
| `422` | `SELECCION_CARTAS_INVALIDA` | Selección antirreglamentaria al robar cartas visibles. |
| `422` | `CARRETERAS_INSUFICIENTES`| Al jugador no le quedan suficientes fichas para cubrir la longitud. |
| `422` | `PERMISOS_AGOTADOS` | El jugador ya consumió sus 3 permisos de circulación permitidos. |
| `422` | `MAZO_AGOTADO` | No quedan cartas en el mazo ni en el montón de descarte. |
| `422` | `JUGADORES_INSUFICIENTES`| Intento de iniciar la partida con menos de 2 jugadores en sala. |
| `422` | `RUTA_ES_PUENTE` | Uso de `construir-ruta` sobre un tramo clasificado como puente. |
| `422` | `RUTA_NO_ES_PUENTE` | Uso de `construir-puente` sobre una ruta normal. |
| `422` | `RUTA_NO_RECLAMADA` | Intento de comprar permiso sobre una ruta que nadie ha construido. |
| `422` | `RUTA_PROPIA` | Intento de comprar permiso sobre una ruta construida por el propio jugador. |
| `500` | `ERROR_INTERNO` | Error no controlado en el servidor. |

---

### 3.5 Fin de Partida y Desglose de Puntajes

Al concluir la ronda final, el servidor evalúa los puntajes finales y retorna el estado con `"estado": "finalizada"`, revelando a todos los jugadores el desglose público y la posición final:

```json
{
  "jugador_id": 41,
  "nombre_usuario": "benja_m",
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
    {
      "desafio_id": 5,
      "tipo": "largo",
      "ciudad_a": "París",
      "ciudad_b": "Constantinopla",
      "puntos": 20,
      "completado": true
    }
  ]
}
```

| Campo de `desglose` | Cálculo |
|---|---|
| `rutas` | Suma de puntos por longitud de las rutas construidas. |
| `desafios_completados` / `desafios_fallidos` | Puntos de los desafíos cumplidos (positivo) y no cumplidos (negativo). |
| `ruta_mas_larga` | 10 puntos de bonificación al jugador con el camino continuo más largo. |
| `permisos_no_usados` | `(3 − permisos_usados) × 4` puntos adicionales. |
| **Criterio de Desempate** | Mayor cantidad de desafíos completados, luego menor cantidad de permisos usados y finalmente menor cantidad de cartas restantes en mano. |

En caso de empate en `total`, la `posicion` se decide por más desafíos completados, luego menos permisos usados y luego menos cartas en la mano.
