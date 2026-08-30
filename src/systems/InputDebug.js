// Diagnostico de input crudo del DOM, previo a que Phaser tome el control
// del puntero. Se mantiene despues del Hito 1 como red de verificacion: si
// algun dia esto deja de loguearse en un entorno legacy, sabemos que el
// problema esta en el nivel del navegador/OS y no en la logica del juego.
export function installInputDebug() {
  function logInputEvent(type, event) {
    const point = event.touches && event.touches[0] ? event.touches[0] : event;
    console.log(`[input] ${type} detectado en (${point.clientX}, ${point.clientY})`);
  }

  window.addEventListener('touchstart', (event) => logInputEvent('touchstart', event));
  window.addEventListener('click', (event) => logInputEvent('click', event));
}
