import Phaser from 'phaser';
import { installInputDebug } from './systems/InputDebug.js';
import { BOARD_WIDTH, BOARD_HEIGHT } from './config/layout.js';
import KitchenScene from './scenes/KitchenScene.js';
import UIScene from './scenes/UIScene.js';
import OrderManager from './systems/OrderManager.js';
import ScoreManager from './systems/ScoreManager.js';

installInputDebug();
console.log('[boot] Kitchen Chaos - ventana del renderer lista.');

const orderManager = new OrderManager();
const scoreManager = new ScoreManager();

// Pregunta A2 de la defensa: cuando una orden se agota, el Renderer no solo
// penaliza el puntaje localmente, tambien avisa al proceso Main por el
// puente IPC del preload, dejando registro fuera del hilo grafico.
orderManager.on('orderExpired', (order) => {
  scoreManager.applyOrderExpiredPenalty();
  window.kitchenChaosBridge?.notifyOrderExpired(order.id);
});

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-root',
  width: BOARD_WIDTH,
  height: BOARD_HEIGHT,
  // Arcade Physics alcanza para colisiones de ingredientes/estaciones; no
  // hace falta un motor de fisicas pesado para una mesa 2D top-down.
  physics: {
    default: 'arcade',
    arcade: { debug: false }
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [KitchenScene, UIScene]
});

// Registry global de Phaser: forma sencilla de compartir los sistemas de
// juego (sin escena propia) entre KitchenScene y UIScene.
game.registry.set('orderManager', orderManager);
game.registry.set('scoreManager', scoreManager);
