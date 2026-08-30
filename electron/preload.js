// Preload script: puente minimo y explicito entre Main y Renderer.
// Se evita exponer todo el objeto `electron`/`require` al juego para no
// abrir superficie de ataque innecesaria, aun sin contextIsolation moderno.
'use strict';

const { ipcRenderer } = require('electron');

window.kitchenChaosBridge = {
  notifyOrderExpired(orderId) {
    ipcRenderer.send('order:expired', orderId);
  }
};
