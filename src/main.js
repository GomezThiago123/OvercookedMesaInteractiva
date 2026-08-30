import Phaser from 'phaser';
import { installInputDebug } from './systems/InputDebug.js';
import { BOARD_WIDTH, BOARD_HEIGHT } from './config/layout.js';
import KitchenScene from './scenes/KitchenScene.js';

installInputDebug();
console.log('[boot] Kitchen Chaos - ventana del renderer lista.');

// eslint-disable-next-line no-new
new Phaser.Game({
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
  scene: [KitchenScene]
});
