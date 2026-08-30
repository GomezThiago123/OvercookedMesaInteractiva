import Phaser from 'phaser';
import {
  BOARD_WIDTH,
  BOARD_HEIGHT,
  CENTER_X,
  ORDERS_PANEL,
  STATIONS,
  INGREDIENT_CONTAINERS
} from '../config/layout.js';
import Ingredient from '../entities/Ingredient.js';
import StationManager from '../systems/StationManager.js';
import { findStationAt } from '../systems/DropZones.js';

const SIDE_COLORS = {
  p1: 0x1f3b57,
  p2: 0x3b1f57,
  shared: 0x3b3b3b
};

// Escena principal del tablero. En este primer corte solo dibuja el mapa
// estatico a partir de src/config/layout.js: ninguna posicion se decide aca,
// esta escena unicamente interpreta la configuracion (ver Pregunta B1:
// las zonas tactiles de cada estacion son Rectangulos interactivos de Phaser,
// posicionados con esos mismos datos, asi el hit-test de "se solto en la
// Mesa correcta" es responsabilidad del motor y no de coordenadas sueltas).
export default class KitchenScene extends Phaser.Scene {
  constructor() {
    super('KitchenScene');
  }

  create() {
    this.cameras.main.setBackgroundColor('#1a1a1a');

    this.drawHalves();
    this.drawCenterDivider();
    this.drawOrdersPanelPlaceholder();
    this.drawStations();
    this.drawIngredientContainers();

    this.orderManager = this.registry.get('orderManager');
    this.scoreManager = this.registry.get('scoreManager');
    this.stationManager = new StationManager(this, {
      orderManager: this.orderManager,
      scoreManager: this.scoreManager
    });

    this.setupDragHandling();
    this.setupPackagingButton();
    this.scene.launch('UIScene');
  }

  update(time, deltaMs) {
    this.orderManager.update(deltaMs);
    this.stationManager.update(deltaMs);
  }

  // Cablea el ciclo agarrar/arrastrar/soltar una unica vez para toda la
  // escena: cualquier Ingredient o Dish que se declare draggable en su
  // propio constructor queda cubierto sin wiring adicional.
  setupDragHandling() {
    this.input.on('dragstart', (pointer, gameObject) => {
      gameObject.preDragX = gameObject.x;
      gameObject.preDragY = gameObject.y;
      this.stationManager.handlePickup(gameObject);
      this.children.bringToTop(gameObject);
    });

    this.input.on('drag', (pointer, gameObject, dragX, dragY) => {
      gameObject.x = dragX;
      gameObject.y = dragY;
    });

    this.input.on('dragend', (pointer, gameObject) => {
      const station = findStationAt(gameObject.x, gameObject.y);
      if (!station) {
        return;
      }

      const outcome = this.stationManager.handleDrop(station.id, gameObject);
      if (outcome.result === 'rejected') {
        gameObject.x = gameObject.preDragX;
        gameObject.y = gameObject.preDragY;
      }
    });
  }

  // US Empaquetado, criterio 2: boton compartido que intenta armar la
  // receta con lo que este apilado en la estacion en ese momento.
  setupPackagingButton() {
    const station = STATIONS.empaquetado;
    const buttonY = station.y + station.height / 2 + 30;

    const button = this.add.rectangle(station.x, buttonY, 120, 46, 0x444444, 0.95);
    button.setStrokeStyle(2, 0xffffff, 0.9);
    button.setInteractive({ useHandCursor: false });
    button.on('pointerdown', () => this.stationManager.getPackagingStation().attemptAssembly());

    this.add.text(station.x, buttonY, 'Armar', { fontSize: '16px', color: '#ffffff' }).setOrigin(0.5);
  }

  drawHalves() {
    const half = this.add.rectangle(0, 0, CENTER_X, BOARD_HEIGHT, SIDE_COLORS.p1, 0.35);
    half.setOrigin(0, 0);

    const half2 = this.add.rectangle(CENTER_X, 0, CENTER_X, BOARD_HEIGHT, SIDE_COLORS.p2, 0.35);
    half2.setOrigin(0, 0);
  }

  // Linea discontinua central: separa las dos mitades tactiles y es la
  // referencia visual de "tu lado / mi lado" para ambos jugadores.
  drawCenterDivider() {
    const graphics = this.add.graphics();
    graphics.lineStyle(4, 0xffffff, 0.8);

    const dashHeight = 24;
    const gapHeight = 16;
    let y = 0;
    while (y < BOARD_HEIGHT) {
      graphics.lineBetween(CENTER_X, y, CENTER_X, Math.min(y + dashHeight, BOARD_HEIGHT));
      y += dashHeight + gapHeight;
    }
  }

  // El contenido dinamico (barras de tiempo por pedido) lo dibuja UIScene
  // encima de este marco; aca solo va el fondo fijo del panel.
  drawOrdersPanelPlaceholder() {
    const { x, y, width, height } = ORDERS_PANEL;
    const panel = this.add.rectangle(x, y, width, height, 0x000000, 0.5);
    panel.setStrokeStyle(2, 0xffffff, 0.6);

    this.add
      .text(x, y - height / 2 + 16, 'Ordenes', { fontSize: '18px', color: '#ffffff' })
      .setOrigin(0.5);
  }

  drawStations() {
    Object.values(STATIONS).forEach((station) => {
      const color = SIDE_COLORS[station.side] ?? SIDE_COLORS.shared;
      const rect = this.add.rectangle(station.x, station.y, station.width, station.height, color, 0.9);
      rect.setStrokeStyle(3, 0xffffff, 0.9);
      // Zona tactil real de la estacion, del mismo tamano que su dibujo: la
      // logica de "solto un ingrediente sobre esta estacion" se resuelve
      // contra este rectangulo interactivo, no contra coordenadas ad-hoc.
      rect.setInteractive({ useHandCursor: false });
      rect.name = station.id;

      this.add
        .text(station.x, station.y, station.label, { fontSize: '18px', color: '#ffffff' })
        .setOrigin(0.5);
    });
  }

  drawIngredientContainers() {
    Object.values(INGREDIENT_CONTAINERS).forEach((container) => {
      const circle = this.add.circle(container.x, container.y, 40, 0x2f8f4e, 0.9);
      circle.setStrokeStyle(3, 0xffffff, 0.9);
      circle.setInteractive({ useHandCursor: false });
      circle.name = container.id;
      // Los contenedores son dispensadores infinitos: cada toque saca una
      // unidad nueva de ingrediente crudo, lista para arrastrarse.
      circle.on('pointerdown', () => this.spawnIngredient(container));

      this.add
        .text(container.x, container.y, container.label, { fontSize: '20px', color: '#ffffff' })
        .setOrigin(0.5);
    });
  }

  spawnIngredient(container) {
    const offsetX = Phaser.Math.Between(-24, 24);
    const ingredient = new Ingredient(this, container.x + offsetX, container.y + 70, container.id);
    ingredient.on('pointerdown', () => this.stationManager.handleTap(ingredient));
    return ingredient;
  }
}
