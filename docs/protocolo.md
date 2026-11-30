# Especificación del Protocolo JSON — Conecta Europa

Contratos de datos entre el frontend (React) y el backend (Koa) mediante una API REST con cuerpos JSON. La colección de Postman del backend (`docs/conecta-europa.postman_collection.json` en `abj-Backend-S2-26-2`) tiene un ejemplo real de cada request y de sus respuestas de éxito y error.

---

## 1. Convenciones Generales

- API REST bajo el prefijo `/api` (en producción: `https://abj-backend-s2-26-2.onrender.com/api`). Todos los cuerpos van en JSON (`Content-Type: application/json`).
- **Recursos, no acciones:** las URLs nombran entidades (`salas`, `participantes`, `partidas`, `jugadores`, `jugadas`) y el método HTTP indica la operación (`GET` consulta, `POST` crea, `PATCH` actualiza parcialmente, `DELETE` elimina).
- Las rutas protegidas (🔒) autentican al usuario mediante un token JWT enviado en la cabecera `Authorization: Bearer <token>` (obtenido en `POST /api/auth/registro` o `POST /api/auth/login`). Las rutas de moderación (`/api/admin/*`) exigen rol `moderador` o `administrador` (`403 Forbidden` si tiene rol `jugador`, `401 Unauthorized` si falta el token o es inválido), y las acciones de cambio de rol o baja de cuentas exigen específicamente rol `administrador`.
- Claves en `snake_case`, coherentes con el modelo ER. Fechas en formato ISO 8601 (UTC).
- Colores de carta válidos: `morado`, `azul`, `naranja`, `blanco`, `verde`, `amarillo`, `negro`, `rojo`, `comodin`. Las rutas usan esos 8 colores más `gris`.
- Colores de jugador: `verde`, `negro`, `azul`, `rojo`, `amarillo` (uno por asiento en la mesa).
- Las cartas en mano y los pagos se representan como un mapa `{ [color]: cantidad }`, por ejemplo `{ "azul": 3, "comodin": 1 }`.
- Todas las respuestas de error tienen la forma `{ "error": "CODIGO", "message": "Descripción" }` (ver sección 5).

---

## 2. Resumen de Endpoints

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

## 3. Estructuras de Datos

### 3.1 Sala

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

### 3.2 Estado de la Partida (`EstadoPartida`)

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

Cuando la partida termina, cada jugador incluye además su resultado (ver sección 6).

### 3.3 Tablero — `GET /api/tablero`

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

## 4. Contratos

### A. Registro — `POST /api/auth/registro`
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

### B. Inicio de Sesión — `POST /api/auth/login`
```json
{ "identificador": "ale_mora", "password": "conecta123" }
```
`200 OK`: `{ "usuario": { "id": 3, "nombre_usuario": "ale_mora", "email": "ale_mora@conecta-europa.cl", "rol": "jugador" }, "token": "<JWT>" }`. Error: `401 CREDENCIALES_INVALIDAS`.

### C. Crear Sala — `POST /api/salas` 🔒
```json
{ "nombre": "Expreso de Oriente", "es_privada": false, "max_jugadores": 4 }
```
`201 Created` con la `Sala` y el header `Location: /api/salas/7`. Las salas privadas reciben un `codigo_invitacion` generado por el servidor. Errores: `400 VALIDACION_FALLIDA`, `409 YA_EN_PARTIDA`.

### D. Buscar Sala por Código — `GET /api/salas?codigo=EU-7K2P`
`200 OK` con un arreglo de `Sala` (vacío si el código no existe).

### E. Entrar a una Sala — `POST /api/salas/:id/participantes` 🔒
Cuerpo vacío, o `{ "codigo": "EU-7K2P" }` si la sala es privada. `201 Created` con la `Sala` actualizada (`200 OK` si el usuario ya estaba adentro). Errores: `403 CODIGO_INVALIDO`, `404 RECURSO_NO_ENCONTRADO`, `409 SALA_EN_CURSO`, `409 SALA_LLENA`, `409 YA_EN_PARTIDA`.

### F. Marcarse Listo — `PATCH /api/salas/:id/participantes/:nombre_usuario` 🔒
```json
{ "listo": true }
```
`200 OK` con la `Sala`. Cada participante solo cambia su propio estado. Errores: `400 VALIDACION_FALLIDA`, `403 NO_AUTORIZADO`, `409 SALA_EN_CURSO`.

### G. Salir o Expulsar — `DELETE /api/salas/:id/participantes/:nombre_usuario` 🔒
`200 OK` con la `Sala`. Un participante puede salir; el dueño además puede expulsar. Errores: `403 NO_ES_DUENO`, `404 RECURSO_NO_ENCONTRADO`, `409 DUENO_EN_SALA` (el dueño debe eliminar la sala).

### H. Crear la Partida de una Sala — `POST /api/salas/:id/partidas` 🔒
Sin cuerpo. Solo el dueño, con al menos 2 participantes y todos listos. El servidor:
1. Sienta a los jugadores al azar alrededor del tablero; cada asiento tiene un color.
2. Sortea quién parte; desde ahí los turnos avanzan en sentido horario (`orden_turno`).
3. Baraja el mazo (8 colores × 12 + 14 comodines), reparte 4 cartas a cada jugador, deja 5 visibles y entrega 1 desafío largo y 3 cortos a cada uno.
4. Abre **3 minutos de planificación** (`fase: "planificacion"`): todos ven el tablero, su mano y sus desafíos, pero ninguna jugada se acepta. Al terminar empieza el primer turno.

`201 Created` con el `EstadoPartida` inicial y `Location: /api/partidas/2`. La sala pasa a `en_curso`. Errores: `403 NO_ES_DUENO`, `409 SALA_EN_CURSO` (la sala ya tiene su partida), `409 JUGADORES_NO_LISTOS`, `422 JUGADORES_INSUFICIENTES`.

### I. Hacer una Jugada — `POST /api/partidas/:id/jugadas` 🔒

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

### J. Abandonar la Partida — `PATCH /api/partidas/:id/jugadores/:jugador_id` 🔒
```json
{ "estado": "abandonado" }
```
`200 OK`:
```json
{ "mensaje": "Abandonaste la partida.", "estado": { "...": "EstadoPartida actualizado" } }
```
Cada jugador solo puede retirarse a sí mismo. Sus cartas van al descarte y sus rutas quedan libres (los permisos que otros tenían sobre ellas se pierden). Si era su turno, pasa al siguiente. Si queda un solo jugador activo, la partida termina y él gana. Errores: `400 VALIDACION_FALLIDA`, `403 NO_AUTORIZADO`, `404 RECURSO_NO_ENCONTRADO`, `409 PARTIDA_FINALIZADA`, `409 JUGADOR_RETIRADO`.

### K. Historial de Jugadas — `GET /api/partidas/:id/jugadas`
```json
[
  { "jugada_id": 7, "numero_turno": 1, "jugador_id": 5, "nombre_usuario": "ale_mora", "tipo_accion": "inicio_partida", "descripcion": "Comienza la partida con 3 jugadores. Parte ale_mora", "creada_en": "2026-11-12T14:03:00.000Z" }
]
```
`tipo_accion`: `inicio_partida`, `robar_cartas`, `construir_ruta`, `construir_puente`, `puente_pendiente`, `puente_fallido`, `comprar_permiso`, `mejora_desafio_largo`, `inicio_ronda_final`, `turno_agotado`, `abandonar`, `partida_finalizada`, `partida_cancelada`.

### L. Historial y Bitácora Personal — `GET /api/usuarios/:id/historial` y `/bitacora` 🔒
Solo accesibles para el usuario dueño de la cuenta (`403 NO_AUTORIZADO` si intenta consultar otro ID):
- `GET /api/usuarios/:id/historial`: retorna `{ usuario, resumen: { partidas_jugadas, partidas_ganadas, partidas_perdidas, partidas_abandonadas, partidas_en_curso, mejor_puntaje, puntaje_promedio }, partidas }`.
- `GET /api/usuarios/:id/bitacora` (filtro opcional `?partida_id=`): retorna las últimas 100 acciones del usuario (sin `partida_cancelada`, que es de un moderador) en `{ usuario, resumen: { cartas_robadas, rutas_construidas, permisos_comprados }, entradas }`.

### M. Dashboard Estadístico Global — `GET /api/estadisticas/global`
Endpoint público que consolida métricas reales desde PostgreSQL sin datos simulados. Las partidas con estado `en_curso` **no** suman puntajes ni estadísticas de jugador en `leaderboard`, `puntos_acumulados` ni `puntaje_promedio_final` (evitando filtrar puntajes parciales de partidas activas); su conteo se refleja únicamente en `total_partidas`, `partidas_en_curso`, `distribucion_partidas` y `actividad_reciente`:
```json
{
  "resumen": {
    "jugadores_activos": 14,
    "total_usuarios": 17,
    "total_partidas": 8,
    "partidas_finalizadas": 6,
    "partidas_en_curso": 1,
    "partidas_abandonadas": 0,
    "partidas_canceladas": 1,
    "total_rutas_construidas": 94,
    "total_jugadas_registradas": 312,
    "puntos_acumulados": 1420,
    "promedio_turnos_por_partida": 26.5,
    "promedio_rutas_por_partida": 13.4,
    "puntaje_promedio_final": 84.2
  },
  "leaderboard": [
    {
      "usuario_id": 3,
      "nombre_usuario": "ale_mora",
      "partidas_jugadas": 5,
      "partidas_finalizadas": 5,
      "victorias": 4,
      "derrotas": 1,
      "abandonos": 0,
      "win_rate": 80,
      "puntaje_total": 495,
      "puntaje_promedio": 99,
      "mejor_puntaje": 124,
      "rutas_construidas": 28,
      "posicion": 1,
      "porcentaje_sobre_lider": 100
    }
  ],
  "distribucion_partidas": [
    { "estado": "finalizada", "etiqueta": "Finalizadas", "cantidad": 6, "porcentaje": 75 }
  ],
  "actividad_reciente": [],
  "generado_en": "2026-11-29T12:00:00.000Z"
}
```

---

## 5. Catálogo de Errores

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

## 6. Fin de Partida y Desglose de Puntajes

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

---

## 7. Comunicación en Tiempo Real (WebSockets — Socket.io)

A partir de la **Entrega 4**, las vistas activas de sala de espera (`Sala.jsx`) y partida en curso (`Juego.jsx`) complementan la API REST con una conexión WebSocket usando **`socket.io-client`** (`src/services/socket.js`). Desde la **Entrega 5** no hay *polling*: también el listado de salas (`BuscarPartida.jsx`) se actualiza por WebSocket, y los turnos vencidos los avisa el servidor.

### Conexión, Autenticación y Canales (*Rooms*)
- **URL base:** derivada de `VITE_API_URL` removiendo el sufijo `/api` (apuntando al mismo servidor HTTP de Koa que monta `Socket.io`, en producción `https://abj-backend-s2-26-2.onrender.com`).
- **Handshake JWT:** el cliente envía `{ auth: { token } }` (o cabecera `Authorization: Bearer <token>`) con el JWT de la sesión activa; el servidor verifica el token y rechaza credenciales inválidas con `NO_AUTENTICADO`, o cuentas suspendidas/baneadas/dadas de baja con `CUENTA_SANCIONADA` (`error.data = { sancion, message }`). Sin token la conexión es anónima (`socket.data.usuario = null`) y solo puede suscribirse a `lobby`.
- **Canales (*Rooms*) vigentes:**
  - `lobby`: listado global de salas (admite conexiones anónimas y autenticadas).
  - `sala_<id>`: sala de espera específica (exige sesión).
  - `partida_<id>`: partida en curso específica (exige sesión).
  - `usuario_<id>`: canal personal al que se une automáticamente cada socket autenticado para recibir avisos de sanción en todas sus pestañas.
- **Confirmación (`ack`) + resincronización HTTP:** cada evento `*:unirse` acepta un callback que el servidor invoca con `{ ok: true | false }`. Al recibir la confirmación positiva (incluso tras una reconexión), el cliente realiza un `GET` HTTP puntual para asegurar que no se perdió ningún cambio ocurrido durante la transición.

### Eventos Implementados

| Dirección | Evento | Carga útil / `ack` | Canal | Descripción |
|---|---|---|---|---|
| Cliente → Servidor | `lobby:unirse` | `_datos` + ack `{ ok: true }` | `lobby` | Une el socket al canal `lobby` (`BuscarPartida.jsx` y `Estadisticas.jsx`, también sin sesión) |
| Cliente → Servidor | `lobby:salir` | — | `lobby` | Retira el socket del canal `lobby` |
| Cliente → Servidor | `sala:unirse` | `salaId` o `{ salaId \| sala_id }` + ack `{ ok }` | `sala_<id>` | Une el socket al canal `sala_<id>` en la sala de espera; el servidor confirma con `{ ok }` |
| Cliente → Servidor | `sala:salir` | `salaId` o `{ salaId \| sala_id }` | `sala_<id>` | Retira el socket del canal de la sala al salir de la vista |
| Cliente → Servidor | `partida:unirse` | `partidaId` o `{ partidaId \| partida_id }` + ack `{ ok }` | `partida_<id>` | Une el socket al canal `partida_<id>` en el tablero; el servidor confirma con `{ ok }` |
| Cliente → Servidor | `partida:salir` | `partidaId` o `{ partidaId \| partida_id }` | `partida_<id>` | Retira el socket del canal de la partida al desmontar la vista |
| Servidor → Cliente | `salas:actualizadas` | `{}` | `lobby` | Dispara recarga en `BuscarPartida.jsx` (`GET /api/salas`) y en `Estadisticas.jsx` (`GET /api/estadisticas/global`) al crearse, llenarse, iniciar, finalizar, cancelarse o cerrarse una sala |
| Servidor → Cliente | `sala:actualizada` | Objeto público de sala (sin `codigo_invitacion`), `{ sala_id, estado: "en_curso", partida_id }`, o `{ sala_id, estado: "cerrada", eliminada: true, cerrada_por_moderacion?: true }` | `sala_<id>` | Sincroniza estado de la sala en tiempo real (unión, `listo`, abandono o cierre) |
| Servidor → Cliente | `partida:iniciada` | `{ sala_id, partida_id }` | `sala_<id>` | Redirige al instante a los jugadores de la sala hacia `/juego` |
| Servidor → Cliente | `partida:actualizada` | `{ partida_id, estado, fase?, es_ronda_final?, turno, ganador_jugador_id, tipo_accion }` | `partida_<id>` | Dispara recarga de `EstadoPartida` tras jugada, abandono, turno vencido (`turno_agotado` emitido por `relojTurnos.js`), sanción o cancelación (`partida_cancelada`) |
| Servidor → Cliente | `cuenta:sancionada` | `{ sancion, message }` | `usuario_<id>` | La cuenta fue sancionada: `App.jsx` cierra la sesión y `/login` muestra el motivo. El servidor desconecta todos los sockets del usuario inmediatamente después |

### Reloj de Turnos en el Servidor
Cada turno tiene una duración de **120 segundos** administrada por `relojTurnos.js` en el backend (con margen de `250 ms` y recuperación automática tras reinicios del servidor). Cuando expira un turno sin que nadie consulte la partida, el servidor procesa `turno_agotado` en una transacción y emite `partida:actualizada` (y `salas:actualizadas` si la partida finaliza).
