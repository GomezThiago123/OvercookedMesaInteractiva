import { STATIONS } from '../config/layout.js';
import CuttingBoard from './stations/CuttingBoard.js';
import GrillStation from './stations/GrillStation.js';
import FryerStation from './stations/FryerStation.js';
import PackagingStation from './stations/PackagingStation.js';
import DeliveryWindow from './stations/DeliveryWindow.js';
import TrashBin from './stations/TrashBin.js';

// Fachada unica entre KitchenScene y las estaciones individuales. No conoce
// reglas de negocio de ninguna en particular: solo dirige trafico (drop,
// pickup, tap, tick) hacia el handler correcto y lleva el registro de que
// item quedo "en poder" de que estacion (occupantStation), para poder
// liberarlo cuando el jugador lo vuelve a levantar.
export default class StationManager {
  constructor(scene, { orderManager, scoreManager }) {
    this.handlers = {
      [STATIONS.mesaDeCorte.id]: new CuttingBoard(),
      [STATIONS.plancha.id]: new GrillStation(scene),
      [STATIONS.freidora.id]: new FryerStation(),
      [STATIONS.empaquetado.id]: new PackagingStation(scene, STATIONS.empaquetado),
      [STATIONS.ventanilla.id]: new DeliveryWindow(orderManager, scoreManager),
      [STATIONS.tacho.id]: new TrashBin()
    };
    this.occupantStation = new Map();
  }

  getPackagingStation() {
    return this.handlers[STATIONS.empaquetado.id];
  }

  handleDrop(stationId, item) {
    const handler = this.handlers[stationId];
    if (!handler) {
      return { result: 'ok' };
    }

    const outcome = handler.onDrop(item);
    if (outcome.result === 'tracked') {
      this.occupantStation.set(item, stationId);
    }
    return outcome;
  }

  // Se llama siempre al empezar a arrastrar un item: si estaba en poder de
  // alguna estacion (cocinandose, friendose, apilado en Empaquetado), la
  // estacion lo libera antes de que se mueva.
  handlePickup(item) {
    const stationId = this.occupantStation.get(item);
    if (!stationId) {
      return;
    }
    this.occupantStation.delete(item);
    this.handlers[stationId].onPickup?.(item);
  }

  handleTap(item) {
    const stationId = this.occupantStation.get(item);
    this.handlers[stationId]?.onTap?.(item);
  }

  update(deltaMs) {
    Object.values(this.handlers).forEach((handler) => handler.update?.(deltaMs));
  }
}
