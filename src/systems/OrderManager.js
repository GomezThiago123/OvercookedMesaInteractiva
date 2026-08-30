import Phaser from 'phaser';
import { RECIPES, RECIPE_TIME_MS } from '../config/recipes.js';

const MAX_ACTIVE_ORDERS = 3;
const SPAWN_INTERVAL_MS = 12000;
const RECIPE_IDS = Object.keys(RECIPES);

let nextOrderId = 1;

// Ciclo de vida de las ordenes del panel superior (US "Visualizacion y Flujo
// Simultaneo de Ordenes"). No dibuja nada: solo mantiene el estado y emite
// eventos, para que UIScene (la vista) y ScoreManager (el puntaje) puedan
// reaccionar sin acoplarse entre si.
//
// Eventos emitidos:
//   'orderAdded'   (order)              -> se agrego una orden nueva
//   'orderTick'    (order)              -> el tiempo restante de una orden cambio
//   'orderExpired' (order)              -> el tiempo llego a cero sin entregarse
//   'orderCompleted' (order)            -> se entrego a tiempo (US Ventanilla)
export default class OrderManager extends Phaser.Events.EventEmitter {
  constructor() {
    super();
    this.activeOrders = [];
    this.timeSinceLastSpawn = 0;
  }

  update(deltaMs) {
    this.tickOrders(deltaMs);
    this.maybeSpawnOrder(deltaMs);
  }

  tickOrders(deltaMs) {
    // Se recorre una copia porque expireOrder muta this.activeOrders.
    [...this.activeOrders].forEach((order) => {
      order.remainingMs = Math.max(0, order.remainingMs - deltaMs);
      this.emit('orderTick', order);

      if (order.remainingMs === 0) {
        this.expireOrder(order);
      }
    });
  }

  maybeSpawnOrder(deltaMs) {
    if (this.activeOrders.length >= MAX_ACTIVE_ORDERS) {
      this.timeSinceLastSpawn = 0;
      return;
    }

    this.timeSinceLastSpawn += deltaMs;
    if (this.timeSinceLastSpawn < SPAWN_INTERVAL_MS) {
      return;
    }

    this.timeSinceLastSpawn = 0;
    this.spawnOrder();
  }

  spawnOrder() {
    const recipeId = Phaser.Utils.Array.GetRandom(RECIPE_IDS);
    const totalMs = RECIPE_TIME_MS[recipeId];

    const order = {
      id: nextOrderId++,
      recipeId,
      totalMs,
      remainingMs: totalMs
    };

    this.activeOrders.push(order);
    this.emit('orderAdded', order);
    return order;
  }

  expireOrder(order) {
    this.activeOrders = this.activeOrders.filter((o) => o.id !== order.id);
    this.emit('orderExpired', order);
  }

  completeOrder(orderId) {
    const order = this.activeOrders.find((o) => o.id === orderId);
    if (!order) {
      return null;
    }
    this.activeOrders = this.activeOrders.filter((o) => o.id !== orderId);
    this.emit('orderCompleted', order);
    return order;
  }
}
