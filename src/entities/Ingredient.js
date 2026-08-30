import Phaser from 'phaser';
import { INGREDIENT_CONTAINERS } from '../config/layout.js';
import { VEGETABLE_STATES, MEAT_COOK_STAGES, FRYER_STATES } from '../config/ingredientStates.js';

const SIZE = 70;
const VEGETABLE_TYPES = new Set(['tomate', 'lechuga', 'papa']);

function stageForElapsedMs(elapsedMs) {
  return MEAT_COOK_STAGES.find((stage) => elapsedMs >= stage.minMs && elapsedMs < stage.maxMs) ?? MEAT_COOK_STAGES[0];
}

// Instancia jugable de un ingrediente sobre el tablero (a diferencia de los
// dispensadores de src/config/layout.js, que son infinitos y fijos). Es un
// Container arrastrable: la logica de que pasa al soltarlo vive en las
// estaciones (GrillStation, CuttingBoard, etc.), no aca.
export default class Ingredient extends Phaser.GameObjects.Container {
  constructor(scene, x, y, type) {
    super(scene, x, y);
    this.type = type;
    this.isVegetable = VEGETABLE_TYPES.has(type);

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

    this.background = scene.add.rectangle(0, 0, SIZE, SIZE, 0x2f8f4e, 0.95);
    this.background.setStrokeStyle(3, 0xffffff, 0.9);

    this.mainLabel = scene.add
      .text(0, -8, INGREDIENT_CONTAINERS[type]?.label ?? type, { fontSize: '18px', color: '#ffffff' })
      .setOrigin(0.5);

    this.stateLabel = scene.add
      .text(0, 16, '', { fontSize: '11px', color: '#ffffff' })
      .setOrigin(0.5);

    this.add([this.background, this.mainLabel, this.stateLabel]);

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
      this.background.fillColor = visual.color;
      this.stateLabel.setText(visual.label);
      return;
    }

    if (this.isVegetable) {
      const visual = VEGETABLE_STATES[this.cutState] ?? VEGETABLE_STATES.raw;
      this.background.fillColor = visual.color;
      this.stateLabel.setText(visual.label);
      return;
    }

    if (this.isMeat) {
      const stage = this.getStage();
      this.background.fillColor = stage.color;
      const sideLabel = this.currentSide === 'front' ? 'A' : 'B';
      this.stateLabel.setText(`${stage.label} (${sideLabel})`);
    }
  }
}
