import Phaser from 'phaser';
import { RECIPES } from '../config/recipes.js';
import { RECIPE_ICON, textStyle } from '../config/theme.js';
import { drawIconOn } from '../systems/Icons.js';

const SIZE = 88;
const PLATE_COLOR = 0xf4ecd8;
const RIM_COLOR = 0xdba24a;
const ICON_COLOR = 0xc47a2f;

// Plato ya empaquetado (US 06). A diferencia de Ingredient no tiene estados
// de coccion/corte: es el resultado final, listo para viajar a la
// Ventanilla (US 07) y compararse contra las ordenes activas. Se dibuja como
// un "plato" (disco claro) con el icono de la receta encima, para que se
// distinga de un simple ingrediente sin tener que leer el texto.
export default class Dish extends Phaser.GameObjects.Container {
  constructor(scene, x, y, recipeId) {
    super(scene, x, y);
    this.recipeId = recipeId;
    const recipe = RECIPES[recipeId];

    this.plate = scene.add.circle(0, 0, SIZE / 2, PLATE_COLOR, 0.98);
    this.plate.setStrokeStyle(4, RIM_COLOR, 0.9);

    this.icon = scene.add.graphics();
    drawIconOn(this.icon, RECIPE_ICON[recipeId] ?? 'burger', SIZE * 0.62, ICON_COLOR);

    this.label = scene.add
      .text(0, SIZE / 2 + 14, recipe.label, textStyle({ fontSize: '12px', align: 'center', wordWrap: { width: SIZE + 30 } }))
      .setOrigin(0.5, 0);

    this.add([this.plate, this.icon, this.label]);

    this.setSize(SIZE, SIZE);
    this.setInteractive();
    scene.input.setDraggable(this);

    scene.add.existing(this);
  }
}
