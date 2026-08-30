// Catalogo de recetas. Cada receta es una LISTA ORDENADA de ingredientes,
// no un conjunto: la validacion de la US 05/06 compara arrays elemento a
// elemento (ver src/systems/RecipeValidator.js), por eso ['tomate', 'huevo']
// y ['huevo', 'tomate'] son, a proposito, recetas distintas (Pregunta B2).
export const RECIPES = {
  hamburguesaSimple: {
    id: 'hamburguesaSimple',
    label: 'Hamburguesa Simple',
    ingredients: ['pan', 'carne', 'pan']
  },
  hamburguesaCompleta: {
    id: 'hamburguesaCompleta',
    label: 'Hamburguesa Completa',
    ingredients: ['pan', 'carne', 'queso', 'lechuga', 'tomate', 'pan']
  },
  papasFritas: {
    id: 'papasFritas',
    label: 'Papas Fritas',
    ingredients: ['papa']
  }
};

export const RECIPE_TIME_MS = {
  hamburguesaSimple: 45000,
  hamburguesaCompleta: 70000,
  papasFritas: 30000
};
