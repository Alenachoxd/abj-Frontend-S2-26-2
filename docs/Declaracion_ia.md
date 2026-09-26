# Declaración de uso de IA — Entrega 2

**Conecta Europa** · IIC2513 · Sección 2 · 2° semestre 2026

## Trabajo del equipo

El diseño del juego, sus reglas, el modelo de datos y la base del protocolo JSON son del equipo (Entrega 1). También la configuración del proyecto React, la navegación y las páginas de Inicio, Reglas, Nosotros, Login y Registro. El equipo definió qué debía hacer la partida de prueba y cómo debía verse, revisó cada resultado y pidió los cambios necesarios.

## Herramientas de IA utilizadas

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