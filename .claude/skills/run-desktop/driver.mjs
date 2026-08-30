// REPL driver for Kitchen Chaos (Electron 4 + Phaser). Run under xvfb on
// headless Linux. Designed for agents: wrap in tmux (or poll a log file, if
// tmux isn't installed), send-keys commands, capture-pane output.
//
// Speaks the Chrome DevTools Protocol DIRECTLY over a native WebSocket.
// playwright-core (any recent version) CANNOT drive this app: Electron 4
// embeds Chromium 69 (2018, CDP protocol version 1.3), and playwright's
// `_electron.launch()` hangs forever waiting for a "window" event that its
// modern Target-domain handshake never gets from such an old CDP. Talking
// the protocol by hand with a plain `fetch`/`WebSocket` (native in Node 18+)
// avoids that mismatch entirely and is what actually works here.
//
// IMPORTANT: this driver does NOT spawn Electron itself. In some sandboxed
// shells, a Node process starting Electron as a direct child gets killed
// outright (Electron's own zygote/GPU-process fan-out seems to trip some
// container's process/tracing limits). Starting Electron as its own
// detached shell job first (`... & disown`, see SKILL.md) and then only
// *connecting* to its CDP port from here has been reliable in practice -
// so `launch` here means "attach", not "spawn".
import * as readline from 'node:readline';
import * as fs from 'node:fs';
import * as path from 'node:path';

const SHOT_DIR = process.env.SCREENSHOT_DIR || '/tmp/shots';
const CDP_PORT = process.env.CDP_PORT || '9222';
const CDP_HTTP = `http://127.0.0.1:${CDP_PORT}`;
fs.mkdirSync(SHOT_DIR, { recursive: true });

let ws = null;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    if (!ws) return reject(new Error('not connected, run "launch" first'));
    const id = Math.floor(Math.random() * 1e9);
    const handler = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id === id) {
        ws.removeEventListener('message', handler);
        resolve(msg.result);
      }
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

const COMMANDS = {
  // Se conecta al Electron que YA esta corriendo (arrancado aparte, ver
  // SKILL.md) via su puerto de remote debugging. No lo lanza: hacerlo desde
  // aca mismo se vio matado por el sandbox en la practica.
  async launch() {
    let target = null;
    for (let i = 0; i < 20 && !target; i++) {
      try {
        const res = await fetch(`${CDP_HTTP}/json/list`);
        const targets = await res.json();
        target = targets.find((t) => t.type === 'page');
      } catch {
        /* CDP todavia no responde, reintentar */
      }
      if (!target) await sleep(500);
    }
    if (!target) {
      console.log(
        `ERROR: no hay Electron escuchando en ${CDP_HTTP}. Arrancalo primero (ver SKILL.md, seccion "Correr").`
      );
      return;
    }

    ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve) => ws.addEventListener('open', resolve));
    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.method === 'Runtime.consoleAPICalled') {
        console.log('[page]', msg.params.args.map((a) => a.value ?? a.description).join(' '));
      }
      if (msg.method === 'Runtime.exceptionThrown') {
        console.log('[pageerror]', msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text);
      }
    });
    await send('Runtime.enable');
    await send('Page.enable');

    console.log('launched.', target.title, target.url);
  },

  async ss(name) {
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    const f = path.join(SHOT_DIR, (name || `ss-${Date.now()}`) + '.png');
    fs.writeFileSync(f, Buffer.from(data, 'base64'));
    console.log('screenshot:', f);
  },

  // pointerdown+up en una coordenada del canvas (los ingredientes son
  // Phaser.GameObjects.Container, no hay <div> por objeto -> nada de
  // selectores CSS, todo se toca por coordenadas).
  async tap(coords) {
    const [x, y] = coords.split(',').map(Number);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    console.log('tap', x, y);
  },

  async drag(coords) {
    const [x1, y1, x2, y2] = coords.split(',').map(Number);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x1, y: y1 });
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: x1, y: y1, button: 'left', clickCount: 1 });
    for (let i = 1; i <= 8; i++) {
      const x = x1 + ((x2 - x1) * i) / 8;
      const y = y1 + ((y2 - y1) * i) / 8;
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, buttons: 1 });
      await sleep(20);
    }
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x2, y: y2, button: 'left', clickCount: 1 });
    console.log('drag', x1, y1, '->', x2, y2);
  },

  async eval(expr) {
    try {
      const result = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
      console.log(JSON.stringify(result.result.value));
    } catch (e) {
      console.log('ERROR:', e.message);
    }
  },

  async wait(ms) {
    await sleep(Number(ms) || 1000);
  },

  // Cierra la conexion CDP. Electron sigue corriendo (lo arranco otro
  // proceso): matalo aparte si hace falta, ej. `pkill -f dist/electron`.
  async quit() {
    if (ws) ws.close();
    ws = null;
  },
  help() {
    console.log('commands:', Object.keys(COMMANDS).join(', '));
  }
};

// A diferencia del skeleton generico del skill "run", este driver no
// lanza Electron como hijo (ver nota arriba), asi que no hay riesgo de que
// Electron le robe la entrada estandar a este proceso: alcanza con
// `process.stdin` de toda la vida.
const rl = readline.createInterface({ input: process.stdin, output: process.stdout, prompt: 'driver> ' });

rl.on('line', async (line) => {
  const [cmd, ...rest] = line.trim().split(/\s+/);
  if (!cmd) return rl.prompt();
  const fn = COMMANDS[cmd];
  if (!fn) {
    console.log('unknown:', cmd, ' - try: help');
    return rl.prompt();
  }
  try {
    await fn(rest.join(' '));
  } catch (e) {
    console.log('ERROR:', e.message);
  }
  if (cmd === 'quit') {
    rl.close();
    process.exit(0);
  }
  rl.prompt();
});
rl.on('close', async () => {
  await COMMANDS.quit();
  process.exit(0);
});

console.log('Kitchen Chaos driver - "help" for commands, "launch" to start (build dist/ first)');
rl.prompt();
