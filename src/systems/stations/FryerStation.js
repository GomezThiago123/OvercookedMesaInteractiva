import { FRYER_TIME_MS } from '../../config/ingredientStates.js';

// US "Fritura de Papas Cortadas".
export default class FryerStation {
  constructor() {
    this.occupants = new Set();
  }

  onDrop(ingredient) {
    if (ingredient.type !== 'papa') {
      return { result: 'ok' };
    }

    if (ingredient.cutState !== 'chopped') {
      // Criterio de aceptacion 1: una papa entera no se puede depositar en
      // la Freidora. Se rechaza y vuelve a la posicion previa al arrastre.
      return { result: 'rejected' };
    }

    ingredient.fryState = 'frying';
    ingredient.fryMs = 0;
    ingredient.updateVisual();
    this.occupants.add(ingredient);
    return { result: 'tracked' };
  }

  onPickup(ingredient) {
    this.occupants.delete(ingredient);
  }

  // Criterio de aceptacion 2: al cumplirse el tiempo de fritura, cambia el
  // sprite/estado a "listas" (la "alerta grafica" es el cambio de color +
  // el pulso que dispara flashReady; con arte final aca iria un icono).
  update(deltaMs) {
    this.occupants.forEach((ingredient) => {
      if (ingredient.fryState !== 'frying') {
        return;
      }
      ingredient.fryMs += deltaMs;
      if (ingredient.fryMs >= FRYER_TIME_MS) {
        ingredient.fryState = 'ready';
        ingredient.updateVisual();
        this.flashReady(ingredient);
      }
    });
  }

  flashReady(ingredient) {
    ingredient.scene.tweens.add({
      targets: ingredient,
      scale: { from: 1, to: 1.25 },
      yoyo: true,
      duration: 150,
      repeat: 2
    });
  }
}
