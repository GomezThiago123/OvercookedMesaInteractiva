---
name: run-desktop
description: Build, run, and drive Kitchen Chaos (el juego Electron+Phaser) headless. Usar cuando pidan levantar la app, sacarle screenshot, o verificar que una historia de usuario funciona en el juego real.
---

Kitchen Chaos es Electron 4.2.12 (Chromium 69) + Vite + Phaser 3. Para uso
por agente/CI se maneja con el driver CDP crudo en
`.claude/skills/run-desktop/driver.mjs` bajo xvfb.

Todos los paths son relativos a la raiz del repo.

## Prerequisitos (una sola vez)

```bash
sudo apt-get install -y xvfb libnss3 libgbm1 libasound2t64 libgtk-3-0 \
  libxss1 libxkbcommon0 libatk-bridge2.0-0 libcups2 libdrm2
npm install
```

## IMPORTANTE: siempre probar contra `dist/`, nunca contra `npm run dev`

`npm run dev` (el dev server de Vite) sirve el codigo fuente TAL CUAL, sin
pasar por `@vitejs/plugin-legacy` — esa transformacion solo corre en
`vite build`. Chromium 69 no tiene `globalThis` ni optional chaining
(`?.`), asi que abrir el dev server en el Electron real revienta con
`ReferenceError: globalThis is not defined` (en el propio cliente de Vite)
y `SyntaxError: Unexpected token .` en nuestro codigo — el juego ni
siquiera llega a crear el canvas.

El build de produccion si funciona: genera un chunk moderno (ESM) y uno
"legacy" (ES5 + polyfills, `nomodule`); en Chromium 69 el chunk moderno
falla a cargar y el navegador cae al legacy automaticamente (vas a ver
"vite: loading legacy chunks, syntax error above ... should be ignored" en
consola - es el mecanismo funcionando, no un bug).

```bash
npm run build   # SIEMPRE antes de levantar el driver
```

## Correr (camino agente)

Son DOS procesos separados a proposito: Electron corre como su propio job
de shell en background, y el driver solo se *conecta* a su puerto de
remote debugging. **No hagas que un proceso Node spawnee Electron como
hijo directo** (`child_process.spawn`) — en la practica eso lo mata un
limite del sandbox/contenedor (fan-out de zygote+gpu-process de Chromium)
incluso con `--no-sandbox`. Arrancarlo como job de shell propio, en
cambio, anduvo siempre.

```bash
Xvfb :99 -screen 0 1920x1080x24 &
npm run build

# Electron como su propio job de shell, backgroundeado y "disowned":
unset ELECTRON_RUN_AS_NODE ELECTRON_NO_ATTACH_CONSOLE   # ver Gotchas
KITCHEN_CHAOS_FORCE_DIST=1 DISPLAY=:99 \
  node_modules/electron/dist/electron --no-sandbox --remote-debugging-port=9222 . \
  > /tmp/electron.log 2>&1 &
disown

# Confirmar que el CDP responde antes de seguir:
curl -s http://127.0.0.1:9222/json/list

# Ahora si, el driver (solo conecta, no lanza nada):
node .claude/skills/run-desktop/driver.mjs
```

`KITCHEN_CHAOS_FORCE_DIST=1` es necesario: sin esa variable,
`electron/main.js` carga siempre el dev server (`localhost:5173`) en un
`electron .` sin empaquetar, y ese codigo sin transpilar rompe en
Chromium 69 (ver seccion de arriba). Con la variable fuerza a cargar
`dist/index.html`.

Sin `tmux` disponible para la sesion interactiva del driver, mandale
comandos escribiendo directamente al named pipe de su stdin desde otra
terminal, o corre el driver dentro de tu propia sesion interactiva (es
para eso que existe el REPL).

### Comandos

| comando | que hace |
|---|---|
| `launch` | conecta por WebSocket a un Electron YA corriendo (no lo lanza) |
| `ss [nombre]` | screenshot -> `/tmp/shots/<nombre>.png` |
| `tap <x,y>` | pointerdown+up en esa coordenada del canvas |
| `drag <x1,y1,x2,y2>` | drag simulado (mousedown, move en pasos, mouseup) |
| `eval <js>` | evalua JS en la pagina, imprime el resultado en JSON |
| `wait <ms>` | espera esa cantidad de milisegundos |
| `quit` | cierra la conexion CDP (Electron sigue corriendo, matalo aparte) |

Los `console.log`/excepciones del juego se imprimen solos con prefijo
`[page]`/`[pageerror]` apenas conectado.

Coordenadas utiles (de `src/config/layout.js`, mapa 1920x1080):
contenedores de ingredientes en y=220 (`tomate` x=150, `lechuga` x=300,
`papa` x=450, `pan` x=650, `queso` x=800, `carne` x=950 — un ingrediente
nuevo aparece ~70px mas abajo del contenedor); Plancha (320,560), Freidora
(560,560), Mesa de corte (1360,560), Empaquetado+boton Armar (960,820 /
960,896), Ventanilla (1800,980), Descarte (120,980).

## Correr (camino humano)

```bash
npm run build
npm run electron   # abre la ventana real (produccion)
# o, para iterar UI en un navegador moderno sabiendo que NO es el target real:
npm run dev         # terminal 1
npm run electron    # terminal 2 - carga localhost:5173, funciona en Electron
                     # moderno pero NO en el Electron 4 legacy de este repo
```

## Gotchas

- **playwright-core NO sirve aca.** `_electron.launch()` de cualquier
  version reciente de Playwright se cuelga esperando el evento "window"
  contra el CDP protocol version 1.3 de Chromium 69 (demasiado viejo para
  el handshake de Target domain que usa Playwright moderno). Por eso el
  driver habla CDP a mano con el `WebSocket`/`fetch` nativos de Node, no
  con Playwright.
- **Un proceso Node no puede spawnear Electron como hijo directo aca.**
  `child_process.spawn('.../electron', ...)` termina con el proceso Node
  padre muerto sin rastro (nada de stdout, exit code raro) en cuanto
  Electron intenta lanzar su zygote/gpu-process, incluso con
  `--no-sandbox`. Arrancarlo como job de shell propio (`... &`, `disown`)
  SI funciona de forma confiable — por eso el driver solo se conecta, y el
  comando de arriba lanza Electron desde bash, no desde Node.
- **`ELECTRON_RUN_AS_NODE` filtrado del entorno rompe todo.** Si la shell
  donde corres esto es a su vez un proceso Electron (p.ej. VS Code, Claude
  Code de escritorio) puede heredar `ELECTRON_RUN_AS_NODE=1`, y entonces
  `node_modules/electron/dist/electron` corre como Node puro (sin `app`,
  `BrowserWindow`, etc. — pinta errores enganosos tipo "Cannot read
  property 'isPackaged' of undefined"). `unset`ealo antes de lanzar
  Electron a mano (ver comando de arriba).
- **Foreground `sleep` puede estar bloqueado en tu shell/sandbox.** Si vas
  a scriptear una secuencia de pasos con esperas, usa loops `until ... ;
  sleep 0.5; done` en background en vez de `sleep N` en foreground, o
  espera adentro de un unico proceso Node de larga vida (como hace el
  driver con su comando `wait`).
- Los ingredientes/platos son `Phaser.GameObjects.Container`, no hay DOM
  por objeto: nada de selectores CSS, todo se toca con `tap`/`drag` por
  coordenadas de canvas (ver tabla arriba).
- `--no-sandbox` es obligatorio en contenedores/CI sin `CAP_SYS_ADMIN`.

## Troubleshooting

- **`launch` no encuentra nada en `:9222`**: confirma que el `curl
  .../json/list` del paso anterior ya devolvia la pagina antes de correr
  el driver; si no, revisa `/tmp/electron.log` (`dist/` sin buildear,
  puerto ocupado por un electron viejo -> `pkill -f dist/electron`).
- **"Missing X server"**: falta `Xvfb :99 ...` corriendo, o `DISPLAY` mal
  seteado.
- **Xvfb lock viejo:** `rm -f /tmp/.X99-lock; pkill Xvfb`
