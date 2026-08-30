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

## ⚠️ `npm run dev` NO representa el entorno legacy real

Verificado corriendo la app de verdad dentro de Electron 4 (Chromium 69):
el dev server de Vite sirve el codigo fuente **sin pasar por
`@vitejs/plugin-legacy`** (esa transformacion solo corre en `vite build`).
Chromium 69 no tiene `globalThis` ni optional chaining (`?.`), asi que
abrir `npm run dev` dentro del Electron real revienta en el boot con
`ReferenceError: globalThis is not defined` (en el propio cliente de Vite)
y ni siquiera llega a crear el canvas del juego.

**Para probar contra el runtime legacy real, siempre hay que pasar por el
build:**

```bash
npm install
npm run build     # SIEMPRE antes de abrir en el Electron real
npm run electron  # carga dist/index.html
```

`npm run electron` (y por lo tanto `npm start`) siempre fuerza a cargar
`dist/` via la variable `KITCHEN_CHAOS_FORCE_DIST` — corrida sin haber
hecho `npm run build` antes, o con un `dist/` viejo, simplemente no va a
tener nada nuevo que mostrar (pantalla en blanco). Para iterar mas rapido
la logica de UI en un Electron/navegador **moderno** (sin pasar por build
en cada cambio) esta `npm run dev` + `npm run dev:electron` -> apunta a
`localhost:5173`, pero no prueba nada sobre compatibilidad con el target
real, usarlo solo sabiendo eso.

Al abrir la ventana contra el build, la consola del proceso Renderer
(DevTools) debe mostrar `[boot] Kitchen Chaos - ventana del renderer
lista.` y loguear cada `touchstart`/`click` (Hito Tecnico Obligatorio). El
mensaje `vite: loading legacy chunks, syntax error above ... should be
ignored` es el propio mecanismo de `plugin-legacy` funcionando (Chromium
69 descarta el chunk moderno y cae al chunk `nomodule`), no un error real.

`npm start` encadena build + electron.

> **Pendiente:** todavia no hay script de empaquetado a `.exe` (electron-
> builder/electron-packager). Es el siguiente paso antes de poder generar
> el entregable "Carpeta de Binarios".

## Probarlo headless (sin pantalla)

Ver [.claude/skills/run-desktop/SKILL.md](.claude/skills/run-desktop/SKILL.md):
Electron 4 es demasiado viejo para que Playwright lo automatice (protocolo
CDP 1.3), asi que hay un driver que habla CDP a mano por WebSocket. Con el
se verifico en la practica que el mapa, el spawn de ingredientes, cortar,
cocinar y el panel de ordenes funcionan de punta a punta dentro del
Chromium real.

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
