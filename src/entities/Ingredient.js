import Phaser from 'phaser';
import { INGREDIENT_CONTAINERS } from '../config/layout.js';
import { VEGETABLE_STATES } from '../config/ingredientStates.js';

const SIZE = 70;
const VEGETABLE_TYPES = new Set(['tomate', 'lechuga', 'papa']);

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

  updateVisual() {
    if (this.isVegetable) {
      const visual = VEGETABLE_STATES[this.cutState] ?? VEGETABLE_STATES.raw;
      this.background.fillColor = visual.color;
      this.stateLabel.setText(visual.label);
    }
  }
}
