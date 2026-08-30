# Kitchen Chaos — Overcooked para Mesa Interactiva

Reversion cooperativa de *Overcooked* pensada para correr en una mesa
interactiva tactil de gran formato (pantalla horizontal, dos jugadores en
lados opuestos), sobre un entorno legacy (Windows Vista / Electron viejo).

Ver [docs/electron-version.md](docs/electron-version.md) para la
justificacion de por que se fijo Electron en `4.2.12` en vez de `1.8.x`.

## Stack

- **Electron 4.2.12** — proceso Main/Renderer, empaquetado de escritorio.
- **Vite + @vitejs/plugin-legacy** (`vite.config.js`) — el bundle final es
  siempre ES5 + polyfills (target `chrome 58`), sin importar si corre sobre
  Electron 4 o eventualmente Electron 1.8.x.
- **Phaser 3** — render 2D, Arcade Physics, input tactil.

Todos los graficos actuales son **placeholders** (rectangulos/circulos de
color + texto): no hay arte final todavia. Reemplazarlos no requiere tocar
logica de juego, solo `src/entities/Ingredient.js`, `src/entities/Dish.js`
y las funciones `draw*` de `src/scenes/KitchenScene.js`.

## Requisitos

- Node.js y npm (se probo con Node 24 / npm 11; alcanza con cualquier Node
  moderno para desarrollar, el runtime final lo pone Electron).

## Como correrlo en desarrollo

```bash
npm install

# Terminal 1: levanta Vite en http://localhost:5173
npm run dev

# Terminal 2: abre la ventana de Electron apuntando al dev server
npm run electron
```

Al levantar la ventana, la consola del proceso Renderer (DevTools) debe
mostrar `[boot] Kitchen Chaos - ventana del renderer lista.` y loguear cada
`touchstart`/`click` (Hito Tecnico Obligatorio).

## Como generar el build de produccion

```bash
npm run build     # genera dist/ (bundle ES5 + polyfills vía plugin-legacy)
npm run electron  # ahora carga dist/index.html en vez del dev server
```

`npm start` encadena ambos pasos.

> **Pendiente:** todavia no hay script de empaquetado a `.exe` (electron-
> builder/electron-packager). Es el siguiente paso antes de poder generar
> el entregable "Carpeta de Binarios".

## Red / multijugador

Este prototipo corre como **una sola ventana de Electron en una sola mesa**:
los dos jugadores interactuan sobre la misma pantalla fisica (mitad
izquierda / mitad derecha), no hay dos dispositivos que deban descubrirse
en red. Si el trabajo practico requiere ademas un segundo dispositivo (por
ejemplo un mando/companion app en un celular), esa funcionalidad todavia no
esta implementada — avisar para priorizarla, porque cambia la arquitectura
(necesitaria un canal de red tipo WebSocket/UDP y una pantalla de
descubrimiento de dispositivos en la misma Wi-Fi).

## Estado de las historias de usuario

Implementadas con graficos placeholder, jugables via drag&drop tactil:

- [x] Layout cruzado (verduras vs. Mesa de corte a los lados opuestos)
- [x] Panel de ordenes (hasta 3, con barra de tiempo y penalizacion)
- [x] Mesa de corte (solo verduras, cambia a "cortado")
- [x] Plancha (coccion por tiempo, vuelta con doble tap, validacion de retiro)
- [x] Freidora (solo papa cortada, aviso al terminar)
- [x] Empaquetado (boton de armado, valida receta por orden exacto)
- [x] Ventanilla (matchea contra ordenes activas, suma puntaje)
- [x] Descarte (tacho elimina cualquier cosa)

Pendiente: arte final, sonido (la alarma de receta invalida hoy es un
flash de camara + `console.log`), y empaquetado a `.exe`.
