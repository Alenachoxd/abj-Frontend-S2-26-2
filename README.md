# Protocolo de Comunicación Cliente-Servidor (JSON)


## 1. Convenciones generales

- API REST. Todos los cuerpos van en JSON (`Content-Type: application/json`).
- Las rutas protegidas (🔒) requieren el header `Authorization: Bearer <JWT>`. El servidor identifica al jugador a partir del token, por lo que el cliente nunca envía su propio id en las acciones.
- Claves en `snake_case`, coherentes con el modelo ER. Fechas en formato ISO 8601 (UTC).
- Colores de carta: `morado`, `azul`, `naranja`, `blanco`, `verde`, `amarillo`, `negro`, `rojo`, `comodin`. Las rutas usan esos 8 colores más `gris`.
- Las cartas en mano y los pagos se representan como un mapa `color → cantidad`, por ejemplo `{ "azul": 3, "comodin": 1 }`.

## 2. Respuestas

### 2.1 Éxito

- Lecturas: `200 OK` con el recurso solicitado.
- Creación: `201 Created` con el recurso creado.
- Acciones de juego: `200 OK` con el resultado de la acción y el nuevo estado de la partida.

```json
{
  "resultado": { "...": "detalle de la acción" },
  "estado": { "...": "EstadoPartida actualizado (sección 3)" }
}
```

### 2.2 Error

Todas las respuestas de error tienen la misma estructura:

```json
{
  "error": "CARTAS_INSUFICIENTES",
  "message": "No tienes suficientes cartas para pagar esta ruta."
}
```

| HTTP | Uso | Códigos de error |
|---|---|---|
| 400 | Request mal formada o campos inválidos | `VALIDACION_FALLIDA` |
| 401 | Sin token o credenciales incorrectas | `NO_AUTENTICADO`, `CREDENCIALES_INVALIDAS` |
| 403 | Acción no permitida para el usuario | `NO_ES_TU_TURNO`, `NO_ES_DUENO` |
| 404 | Recurso inexistente | `RECURSO_NO_ENCONTRADO` |
| 409 | Conflicto con el estado actual | `USUARIO_EN_USO`, `SALA_LLENA`, `YA_EN_PARTIDA`, `RUTA_OCUPADA` |
| 422 | Jugada que viola las reglas del juego | `CARTAS_INSUFICIENTES`, `PAGO_INVALIDO`, `SELECCION_CARTAS_INVALIDA`, `CARRETERAS_INSUFICIENTES`, `PERMISOS_AGOTADOS`, `MAZO_AGOTADO`, `JUGADORES_INSUFICIENTES` |
| 500 | Error inesperado del servidor | `ERROR_INTERNO` |

Una acción rechazada no consume el turno: el jugador puede intentar otra dentro del tiempo restante.

## 3. Objeto Estado del Juego (`EstadoPartida`)

Se obtiene con `GET /api/partidas/{id}/estado` 🔒 y se devuelve también después de cada acción. Se divide en una parte pública, igual para todos, y una parte privada, que solo contiene la información del jugador que hace la consulta. El servidor nunca envía la mano ni los desafíos de otros jugadores.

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
  "jugadores": [
    {
      "jugador_id": 41,
      "nombre_usuario": "benja_m",
      "color_jugador": "#D64545",
      "orden_turno": 1,
      "carreteras_restantes": 38,
      "cantidad_cartas_mano": 6,
      "permisos_usados": 1,
      "tiene_mejora_desafio_largo": false,
      "puntaje": 7
    },
    {
      "jugador_id": 42,
      "nombre_usuario": "joaco_r",
      "color_jugador": "#3B7DD8",
      "orden_turno": 2,
      "carreteras_restantes": 40,
      "cantidad_cartas_mano": 9,
      "permisos_usados": 0,
      "tiene_mejora_desafio_largo": true,
      "puntaje": 6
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
    { "numero_turno": 22, "jugador_id": 42, "tipo_accion": "construir_ruta", "descripcion": "joaco_r construyó París – Frankfurt (+4 pts)" }
  ],
  "ganador_jugador_id": null,
  "privado": {
    "jugador_id": 41,
    "mano": { "azul": 3, "blanco": 1, "verde": 2 },
    "desafios": [
      { "desafio_id": 5, "tipo": "largo", "ciudad_a": "París", "ciudad_b": "Constantinopla", "puntos": 20, "completado": false },
      { "desafio_id": 11, "tipo": "corto", "ciudad_a": "París", "ciudad_b": "Frankfurt", "puntos": 5, "completado": true }
    ],
    "accion_pendiente": null
  }
}
```

| Campo | Descripción |
|---|---|
| `estado` | `en_curso` o `finalizada` |
| `es_ronda_final` | `true` cuando un jugador termina su turno con 2 carreteras o menos |
| `turno.expira_en` | Momento en que el turno pasa automáticamente al siguiente jugador (120 segundos desde su inicio) |
| `jugadores[].cantidad_cartas_mano` | Solo la cantidad; los colores son privados |
| `jugadores[].tiene_mejora_desafio_largo` | Es pública porque es la única señal de que un rival completó su desafío largo |
| `jugadores[].puntaje` | Puntos por rutas construidas. Desafíos, ruta más larga y permisos se suman al final de la partida |
| `permisos_circulacion` | Rutas prestadas, que se marcan en el tablero sin cambiar su dueño |
| `bitacora` | Últimas acciones de la partida, para el componente Historial |
| `privado.accion_pendiente` | Distinto de `null` solo cuando hay un puente esperando confirmación (sección 4.6) |

### 3.1 Configuración del tablero — `GET /api/tablero`

La configuración fija del mapa se obtiene por separado, ya que no cambia durante la partida. Los `ruta_id` de `rutas_reclamadas` y `permisos_circulacion` hacen referencia a los `id` de `rutas`.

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

| Campo | Descripción |
|---|---|
| `ciudades[].coord_x`, `coord_y` | Posición de la ciudad en el mapa base |
| `ciudades[].etiqueta` | Posición y alineación (`start`, `middle`, `end`) del nombre de la ciudad |
| `rutas[].color` | Uno de los 8 colores de carta o `gris` |
| `rutas[].trazado` | Datos solo de dibujo: curvatura, separación de rutas dobles (`desplazamiento`), puntos intermedios (`waypoints`), si la curva no se ajusta automáticamente (`fija`) y si cruza el mar (`maritima`). No afectan las reglas |
| `puntos_por_longitud` | Puntos que otorga una ruta según su longitud; se muestra en la tabla del tablero |

## 4. Acciones

### 4.1 Registro — `POST /api/auth/registro`

```json
{
  "nombre_usuario": "benja_m",
  "email": "benja@uc.cl",
  "password": "Conecta2026!",
  "password_confirmacion": "Conecta2026!"
}
```

- **201:** `{ "usuario": { "id": 3, "nombre_usuario": "benja_m", "email": "benja@uc.cl" } }`
- **Errores:** `400 VALIDACION_FALLIDA` (campo vacío, correo inválido o contraseñas distintas), `409 USUARIO_EN_USO`.

### 4.2 Inicio de sesión — `POST /api/auth/login`

```json
{ "identificador": "benja_m", "password": "Conecta2026!" }
```

`identificador` acepta nombre de usuario o correo.

- **200:** `{ "token": "eyJhbGciOi...", "usuario": { "id": 3, "nombre_usuario": "benja_m" }, "partida_activa_id": null }`. Si `partida_activa_id` tiene un valor, el cliente redirige directamente al tablero.
- **Errores:** `401 CREDENCIALES_INVALIDAS`, con un mensaje genérico que no indica qué dato falló.

### 4.3 Salas y creación de partida

| Método y ruta | Request | Response |
|---|---|---|
| `GET /api/salas` | — | `200` con la lista de salas públicas: `[{ "id": 8, "nombre": "Rutas del Danubio", "dueno": "benja_m", "jugadores_actuales": 2, "max_jugadores": 4 }]` |
| `POST /api/salas` 🔒 | `{ "nombre": "Rutas del Danubio", "es_privada": false, "max_jugadores": 4 }` | `201` con la sala creada (incluye `codigo_invitacion` si es privada) |
| `POST /api/salas/{id}/unirse` 🔒 | — (en salas privadas: `{ "codigo_invitacion": "EU-7K2P" }`) | `200` con la sala |
| `POST /api/salas/{id}/iniciar` 🔒 | — | `201` con `{ "partida_id": 17, "estado": EstadoPartida }` |

- `max_jugadores` debe estar entre 2 y 5.
- Al iniciar, el servidor sortea el orden de turnos y reparte a cada jugador 4 cartas, 1 desafío largo y 3 cortos.
- **Errores:** `409 YA_EN_PARTIDA`, `409 SALA_LLENA`, `403 NO_ES_DUENO` (solo el dueño puede iniciar), `422 JUGADORES_INSUFICIENTES` (menos de 2 jugadores al iniciar).

Todas las acciones de juego siguientes (4.4 a 4.8) son 🔒, usan el prefijo `/api/partidas/{id}/acciones` y fallan con `403 NO_ES_TU_TURNO` si no es el turno del jugador.

### 4.4 Robar cartas — `POST .../robar-cartas`

Se roba de **un solo origen**: el mazo oculto o las cartas visibles, nunca una combinación de ambos.

```json
{ "origen": "mazo" }
```

```json
{ "origen": "visible", "indices": [1, 4] }
```

- **Mazo:** entrega 2 cartas, o 3 si el jugador tiene la mejora del desafío largo.
- **Visibles:** se eligen 2 cartas que no sean comodín, o 1 sola si es un comodín. La mejora no aplica a las cartas visibles. Los `indices` corresponden a posiciones (0 a 4) en `cartas_visibles`.
- **200:** `{ "resultado": { "cartas_obtenidas": ["verde", "azul"] }, "estado": { ... } }`
- **Errores:** `422 SELECCION_CARTAS_INVALIDA` (combinación no permitida), `422 MAZO_AGOTADO` (no quedan cartas en el mazo ni en el descarte).

### 4.5 Construir ruta normal o gris — `POST .../construir-ruta`

```json
{ "ruta_id": 15, "cartas_a_pagar": { "azul": 3, "comodin": 1 } }
```

- El total de cartas debe ser igual a la longitud de la ruta. En rutas de color solo se aceptan cartas de ese color y comodines; en rutas grises, un único color y comodines.
- **200:** `{ "resultado": { "ruta_id": 15, "puntos_obtenidos": 7, "carreteras_restantes": 34 }, "estado": { ... } }`
- **Errores:** `409 RUTA_OCUPADA`, `422 PAGO_INVALIDO`, `422 CARTAS_INSUFICIENTES`, `422 CARRETERAS_INSUFICIENTES`.

### 4.6 Construir puente (dos pasos)

**Paso 1 — `POST .../construir-puente`:** el jugador declara el puente y el pago base.

```json
{ "ruta_id": 22, "color_declarado": "verde", "cartas_a_pagar": { "verde": 2 } }
```

El servidor revela 3 cartas del mazo. Cada carta revelada del color declarado, o comodín, suma una carta adicional al costo.

```json
{
  "resultado": {
    "cartas_reveladas": ["verde", "rojo", "comodin"],
    "costo_adicional": 2,
    "estado_construccion": "pendiente_confirmacion"
  },
  "estado": { "...": "EstadoPartida con accion_pendiente" }
}
```

- Si `costo_adicional` es 0, el puente se construye de inmediato (`"completada"`).
- Si el jugador no tiene las cartas para cubrir el sobrecargo, la construcción falla (`"fallida"`): pierde el turno y conserva sus cartas.

**Paso 2 — `POST .../confirmar-puente`:** el jugador acepta o rechaza el sobrecargo.

```json
{ "ruta_id": 22, "aceptar": true, "cartas_adicionales": { "verde": 1, "comodin": 1 } }
```

- Si acepta, se cobra el pago total y el puente queda construido.
- Si rechaza (`"aceptar": false`) o se acaba el tiempo del turno, pierde el turno y conserva sus cartas.

### 4.7 Comprar permiso de circulación — `POST .../comprar-permiso`

```json
{ "ruta_id": 12, "cartas_a_pagar": { "comodin": 2 } }
```

- La ruta debe estar construida por otro jugador. El costo es 1, 2 o 3 comodines según los permisos ya usados.
- La ruta cuenta como propia solo para completar desafíos; **no** cuenta para la ruta más larga.
- **200:** `{ "resultado": { "ruta_id": 12, "permisos_restantes": 1 }, "estado": { ... } }`
- **Errores:** `422 PERMISOS_AGOTADOS`, `422 PAGO_INVALIDO` (pago distinto de solo comodines o cantidad incorrecta).

### 4.8 Abandonar partida — `POST /api/partidas/{id}/abandonar` 🔒

Sin cuerpo. Puede hacerse en cualquier momento, no solo en el turno propio. Las rutas del jugador permanecen en el tablero y, si era su turno, este pasa al siguiente jugador.

- **200:** `{ "resultado": { "abandono": true } }`

### 4.9 Pasar turno

No existe una acción para pasar el turno voluntariamente, porque las reglas exigen realizar una acción en cada turno. El turno avanza al ejecutar una acción válida o, de forma automática, al cumplirse los 120 segundos. Si un jugador pierde 3 turnos seguidos por tiempo, el servidor lo expulsa de la partida.

## 5. Fin de partida

Cuando termina la ronda final, el servidor calcula los puntajes y devuelve el estado con `"estado": "finalizada"` y `ganador_jugador_id` completo. En ese momento, cada jugador en `jugadores` incluye además:

- `desglose` de su puntaje: rutas, desafíos (completados y fallidos), ruta más larga y permisos no usados.
- Sus `desafios`, que se revelan a todos los jugadores al finalizar.