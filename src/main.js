// Punto de entrada del Renderer.
//
// Hito Tecnico Obligatorio: por ahora solo confirmamos que la ventana levanta
// y que un evento de entrada (touchstart en la mesa, click en desarrollo con
// mouse) llega correctamente a la consola. La logica de juego (Phaser) se
// incorpora en un commit posterior, una vez aprobado este hito.
function logInputEvent(type, event) {
  const point = event.touches && event.touches[0] ? event.touches[0] : event;
  console.log(`[input] ${type} detectado en (${point.clientX}, ${point.clientY})`);
}

window.addEventListener('touchstart', (event) => logInputEvent('touchstart', event));
window.addEventListener('click', (event) => logInputEvent('click', event));

console.log('[boot] Kitchen Chaos - ventana del renderer lista.');
