// Proceso Main de Electron.
//
// Hito Tecnico Obligatorio: levantar una ventana en blanco compatible con el
// Chromium legacy embebido en Electron 4.x (el ultimo mayor del rango
// 1.8.x-4.x que todavia consigue binarios instalables en un entorno moderno,
// ver docs/electron-version.md para la justificacion completa).
'use strict';

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

// En Electron 4 la carga de modulos ES nativa del renderer aun no existe,
// por eso el build de produccion (Vite + plugin-legacy) se sirve como
// archivo estatico y no como servidor de desarrollo.
//
// `app.isPackaged` solo es true despues de un empaquetado real (electron-
// builder/packager generando el .exe/.asar). Para poder probar el bundle de
// dist/ (el que de verdad corre en Chromium legacy) SIN pasar por ese
// empaquetado completo, KITCHEN_CHAOS_FORCE_DIST=1 fuerza el modo
// "produccion" sobre un `electron .` normal. Lo usa el driver headless de
// .claude/skills/run-desktop/ para las pruebas.
const isDev = !app.isPackaged && !process.env.KITCHEN_CHAOS_FORCE_DIST;
const DEV_SERVER_URL = 'http://localhost:5173';

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1920,
    height: 1080,
    // Las mesas interactivas suelen ejecutar el software en modo kiosko.
    fullscreen: !isDev,
    webPreferences: {
      // contextIsolation todavia no existia de forma estable en Electron 4,
      // por eso la comunicacion segura Main <-> Renderer se hace con un
      // preload clasico que expone un puente minimo por window.
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false
    }
  });

  if (isDev) {
    mainWindow.loadURL(DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Canal IPC de referencia para la Pregunta A2: el Renderer avisa al Main
// cuando una orden del panel superior se agoto, para que quede registrado
// fuera del hilo grafico (utilizable a futuro para logging/persistencia).
ipcMain.on('order:expired', (_event, orderId) => {
  console.log(`[main] Orden expirada recibida desde el renderer: ${orderId}`);
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});
