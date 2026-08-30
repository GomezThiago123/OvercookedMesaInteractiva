// US "Procesamiento de Verduras en la Mesa de Corte".
export default class CuttingBoard {
  onDrop(ingredient) {
    if (!ingredient.isVegetable) {
      // Criterio de aceptacion 2: la Mesa solo procesa verduras. Pan, queso
      // o carne se rechazan Y se quitan de la tabla.
      ingredient.destroy();
      return { result: 'destroyed' };
    }

    // Criterio de aceptacion 1/1.5: cortar cambia el estado (y el grafico
    // placeholder) de crudo a cortado. La Mesa no "posee" la verdura despues
    // de cortarla, queda libre para que el jugador la siga moviendo.
    ingredient.setCutState('chopped');
    return { result: 'ok' };
  }
}
