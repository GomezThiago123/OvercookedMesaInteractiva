import Dish from '../../entities/Dish.js';

const POINTS_PER_DELIVERY = 25;

// US "Despacho de Pedidos en Ventanilla".
export default class DeliveryWindow {
  constructor(orderManager, scoreManager) {
    this.orderManager = orderManager;
    this.scoreManager = scoreManager;
  }

  onDrop(item) {
    if (!(item instanceof Dish)) {
      // Solo los platos empaquetados se despachan por la ventanilla.
      return { result: 'ok' };
    }

    const matchingOrder = this.orderManager.activeOrders.find((order) => order.recipeId === item.recipeId);

    if (!matchingOrder) {
      // No hay ninguna orden activa pidiendo este plato: vuelve a la mesa.
      return { result: 'rejected' };
    }

    // Criterio de aceptacion 1: coincide con una orden activa -> se suma
    // puntaje y esa orden se marca como completada.
    this.orderManager.completeOrder(matchingOrder.id);
    this.scoreManager.addPoints(POINTS_PER_DELIVERY);

    // Criterio de aceptacion 2: el plato desaparece de la mesa tras pasar
    // por la ventanilla, liberando el espacio de juego.
    item.destroy();
    return { result: 'destroyed' };
  }
}
