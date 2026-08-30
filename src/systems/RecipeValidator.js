import { RECIPES } from '../config/recipes.js';

// Pregunta B2 de la defensa: la receta se guarda como ARRAY ordenado (ver
// config/recipes.js) y se compara posicion a posicion. Por eso
// ['pan','carne','queso'] y ['pan','queso','carne'] NUNCA matchean entre si
// aunque tengan los mismos ingredientes: el orden de armado importa.
function sameOrder(ingredientTypes, recipeIngredients) {
  if (ingredientTypes.length !== recipeIngredients.length) {
    return false;
  }
  return ingredientTypes.every((type, index) => type === recipeIngredients[index]);
}

// Devuelve la receta (id) que matchea exactamente la pila de ingredientes
// entregada, o null si ninguna coincide.
export function findMatchingRecipe(ingredientTypes) {
  const match = Object.values(RECIPES).find((recipe) => sameOrder(ingredientTypes, recipe.ingredients));
  return match ? match.id : null;
}
