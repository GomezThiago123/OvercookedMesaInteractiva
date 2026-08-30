import { findMatchingRecipe } from '../RecipeValidator.js';
import Dish from '../../entities/Dish.js';

const STAGING_OFFSET_X = 22;

// US "Embalaje de Ingredientes y creacion de plato terminado". Estacion
// compartida: cualquiera de los dos jugadores puede soltar y retirar
// ingredientes aca, y cualquiera puede tocar el boton de armado.
export default class PackagingStation {
  constructor(scene, station) {
    this.scene = scene;
    this.station = station;
    this.stagedIngredients = [];
  }

  onDrop(ingredient) {
    this.stagedIngredients.push(ingredient);
    this.repositionStaged();
    return { result: 'tracked' };
  }

  onPickup(ingredient) {
    this.stagedIngredients = this.stagedIngredients.filter((i) => i !== ingredient);
    this.repositionStaged();
  }

  // Puramente cosmetico: separa un poco los ingredientes apilados para que
  // no queden exactamente superpuestos dentro de la estacion.
  repositionStaged() {
    const baseX = this.station.x - (this.stagedIngredients.length - 1) * (STAGING_OFFSET_X / 2);
    this.stagedIngredients.forEach((ingredient, index) => {
      ingredient.x = baseX + index * STAGING_OFFSET_X;
      ingredient.y = this.station.y;
    });
  }

  isVegetableReady(ingredient) {
    return !ingredient.isVegetable || ingredient.cutState === 'chopped';
  }

  isMeatReady(ingredient) {
    return !ingredient.isMeat || ingredient.isValidlyCooked === true;
  }

  // Criterios de aceptacion 2 y 3: boton de armado. Si la pila matchea una
  // receta (Criterio 1 exige que todo pase por Empaquetado) se consumen los
  // ingredientes y nace un Dish; si no, alarma y todo queda como estaba.
  attemptAssembly() {
    const allReady = this.stagedIngredients.every(
      (ingredient) => this.isVegetableReady(ingredient) && this.isMeatReady(ingredient)
    );

    const ingredientTypes = this.stagedIngredients.map((ingredient) => ingredient.type);
    const recipeId = allReady ? findMatchingRecipe(ingredientTypes) : null;

    if (!recipeId) {
      this.rejectAssembly();
      return null;
    }

    this.stagedIngredients.forEach((ingredient) => ingredient.destroy());
    this.stagedIngredients = [];

    return new Dish(this.scene, this.station.x, this.station.y, recipeId);
  }

  rejectAssembly() {
    // Alarma placeholder: sin asset de audio todavia, se deja constancia en
    // consola y un flash visual sobre la propia estacion.
    console.log('[empaquetado] Receta invalida, sonando alarma.');
    this.scene.cameras.main.flash(150, 200, 40, 40);
  }
}
