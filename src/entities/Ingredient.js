import Phaser from 'phaser';
import { INGREDIENT_THEME, drawRoundedPanel, textStyle } from '../config/theme.js';
import { drawIconOn } from '../systems/Icons.js';
import { VEGETABLE_STATES, MEAT_COOK_STAGES, FRYER_STATES } from '../config/ingredientStates.js';

const SIZE = 74;
const VEGETABLE_TYPES = new Set(['tomate', 'lechuga', 'papa']);
const CHOPPED_ICON = { tomate: 'tomato', lechuga: 'lettuceChopped' };

function stageForElapsedMs(elapsedMs) {
  return MEAT_COOK_STAGES.find((stage) => elapsedMs >= stage.minMs && elapsedMs < stage.maxMs) ?? MEAT_COOK_STAGES[0];
}

// Instancia jugable de un ingrediente sobre el tablero (a diferencia de los
// dispensadores de src/config/layout.js, que son infinitos y fijos). Es un
// Container arrastrable: la logica de que pasa al soltarlo vive en las
// estaciones (GrillStation, CuttingBoard, etc.), no aca.
//
// La identidad visual (que ingrediente es) viene siempre de su icono propio
// (src/systems/Icons.js + INGREDIENT_THEME); el color de ese icono es lo
// unico que cambia con el estado (cortado, coccion, fritura), asi un jugador
// reconoce "esto es un tomate" aunque nunca haya visto ese estado antes.
export default class Ingredient extends Phaser.GameObjects.Container {
  constructor(scene, x, y, type) {
    super(scene, x, y);
    this.type = type;
    this.isVegetable = VEGETABLE_TYPES.has(type);
    this.theme = INGREDIENT_THEME[type] ?? { color: 0xbbbbbb, icon: 'potato' };

    // Estado de corte: solo aplica a verduras; el resto queda en 'n/a' y se
    // ignora en toda validacion de la Mesa/Freidora.
    this.cutState = this.isVegetable ? 'raw' : 'n/a';

    // Estado de coccion: solo se usa para 'carne', pero vive siempre en la
    // instancia para no tener que ramificar por tipo en la Plancha.
    this.isMeat = type === 'carne';
    this.currentSide = 'front';
    this.cookMs = { front: 0, back: 0 };
    this.lastTapAt = 0;

    // Estado de fritura: solo relevante para 'papa' dentro de la Freidora.
    this.fryState = null; // null | 'frying' | 'ready'
    this.fryMs = 0;

    this.panel = drawRoundedPanel(scene, {
      x: 0,
      y: 0,
      width: SIZE,
      height: SIZE,
      radius: 14,
      fill: 0x241f19,
      fillAlpha: 0.55,
      stroke: 0xffffff,
      strokeAlpha: 0.5,
      strokeWidth: 2
    });

    this.icon = scene.add.graphics();

    this.stateLabel = scene.add
      .text(0, SIZE / 2 - 12, '', textStyle({ fontSize: '11px' }))
      .setOrigin(0.5);

    this.add([this.panel, this.icon, this.stateLabel]);

    this.setSize(SIZE, SIZE);
    this.setInteractive();
    scene.input.setDraggable(this);

    scene.add.existing(this);
    this.updateVisual();
  }

  setCutState(cutState) {
    this.cutState = cutState;
    this.updateVisual();
  }

  // Cocina la cara activa. Llamado desde GrillStation.update() mientras el
  // ingrediente este sobre la Plancha.
  addCookTime(deltaMs) {
    this.cookMs[this.currentSide] += deltaMs;
    this.updateVisual();
  }

  flipSide() {
    this.currentSide = this.currentSide === 'front' ? 'back' : 'front';
    this.updateVisual();
  }

  getStage(side = this.currentSide) {
    return stageForElapsedMs(this.cookMs[side]);
  }

  // Criterio de aceptacion 4 de la US Plancha: ambas caras deben estar en un
  // rango de coccion aceptable para poder retirar la hamburguesa.
  isCookedWithinAcceptableRange(acceptableStageIds) {
    const frontStage = this.getStage('front').id;
    const backStage = this.getStage('back').id;
    return acceptableStageIds.includes(frontStage) && acceptableStageIds.includes(backStage);
  }

  updateVisual() {
    if (this.fryState) {
      const visual = FRYER_STATES[this.fryState];
      drawIconOn(this.icon, 'fries', SIZE * 0.86, this.theme.color, this.fryState === 'ready');
      this.stateLabel.setText(visual.label);
      return;
    }

    if (this.isVegetable) {
      const visual = VEGETABLE_STATES[this.cutState] ?? VEGETABLE_STATES.raw;
      const chopped = this.cutState === 'chopped';
      if (chopped && this.type === 'papa') {
        // Papa cortada: bastones de papa, todavia sin el brillo de "lista"
        // que solo aparece cuando sale de la Freidora (ver rama fryState).
        drawIconOn(this.icon, 'fries', SIZE * 0.86, this.theme.color, false);
      } else {
        const iconKey = chopped ? CHOPPED_ICON[this.type] ?? this.theme.icon : this.theme.icon;
        drawIconOn(this.icon, iconKey, SIZE * 0.86, this.theme.color, chopped);
      }
      this.stateLabel.setText(visual.label);
      return;
    }

    if (this.isMeat) {
      const stage = this.getStage();
      drawIconOn(this.icon, 'meat', SIZE * 0.86, stage.color);
      const sideLabel = this.currentSide === 'front' ? 'A' : 'B';
      this.stateLabel.setText(`${stage.label} (${sideLabel})`);
      return;
    }

    // Pan y queso no tienen estados propios: su unico "estado" es existir,
    // asi que siempre muestran su color/icono de identidad.
    drawIconOn(this.icon, this.theme.icon, SIZE * 0.86, this.theme.color);
    this.stateLabel.setText('');
  }
}
