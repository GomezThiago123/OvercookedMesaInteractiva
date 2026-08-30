import Phaser from 'phaser';
import { RECIPES } from '../config/recipes.js';

const SIZE = 80;

// Plato ya empaquetado (US 06). A diferencia de Ingredient no tiene estados
// de coccion/corte: es el resultado final, listo para viajar a la
// Ventanilla (US 07) y compararse contra las ordenes activas.
export default class Dish extends Phaser.GameObjects.Container {
  constructor(scene, x, y, recipeId) {
    super(scene, x, y);
    this.recipeId = recipeId;

    this.background = scene.add.rectangle(0, 0, SIZE, SIZE, 0xffd54f, 0.95);
    this.background.setStrokeStyle(3, 0xffffff, 0.9);

    this.label = scene.add
      .text(0, 0, RECIPES[recipeId].label, {
        fontSize: '13px',
        color: '#1a1a1a',
        align: 'center',
        wordWrap: { width: SIZE - 10 }
      })
      .setOrigin(0.5);

    this.add([this.background, this.label]);

    this.setSize(SIZE, SIZE);
    this.setInteractive();
    scene.input.setDraggable(this);

    scene.add.existing(this);
  }
}
