import { MEAT_ACCEPTABLE_STAGES } from '../../config/ingredientStates.js';

const DOUBLE_TAP_WINDOW_MS = 300;

// US "Coccion de Hamburguesas en la Plancha".
export default class GrillStation {
  constructor(scene) {
    this.scene = scene;
    this.occupants = new Set();
  }

  onDrop(ingredient) {
    if (!ingredient.isMeat) {
      // La Plancha solo cocina carne; el resto de los ingredientes no son
      // asunto suyo (no se destruyen, el jugador los sigue moviendo).
      return { result: 'ok' };
    }

    this.occupants.add(ingredient);
    return { result: 'tracked' };
  }

  onPickup(ingredient) {
    this.occupants.delete(ingredient);
    // Criterio de aceptacion 4: la validez se calcula en el momento de
    // retirarla, para que Empaquetado sepa si esta hamburguesa sirve o no.
    ingredient.isValidlyCooked = ingredient.isCookedWithinAcceptableRange(MEAT_ACCEPTABLE_STAGES);
  }

  // Criterio de aceptacion 1: temporizador logico de coccion mientras el
  // ingrediente permanezca sobre la Plancha.
  update(deltaMs) {
    this.occupants.forEach((ingredient) => ingredient.addCookTime(deltaMs));
  }

  // Criterio de aceptacion 3: doble tap sobre la hamburguesa la da vuelta.
  onTap(ingredient) {
    const now = this.scene.time.now;
    if (now - ingredient.lastTapAt <= DOUBLE_TAP_WINDOW_MS) {
      ingredient.flipSide();
      ingredient.lastTapAt = 0;
    } else {
      ingredient.lastTapAt = now;
    }
  }
}
