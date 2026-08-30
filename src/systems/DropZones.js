import Phaser from 'phaser';
import { STATIONS } from '../config/layout.js';

// Resuelve "sobre que estacion se solto este objeto" comparando su centro
// contra los rectangulos de src/config/layout.js. Es la unica funcion que
// sabe geometria; las estaciones en si solo reciben un id + el objeto
// soltado (Pregunta B1: el hit-test vive en un solo lugar, no repartido).
export function findStationAt(x, y) {
  return Object.values(STATIONS).find((station) => {
    const rect = new Phaser.Geom.Rectangle(
      station.x - station.width / 2,
      station.y - station.height / 2,
      station.width,
      station.height
    );
    return Phaser.Geom.Rectangle.Contains(rect, x, y);
  });
}
