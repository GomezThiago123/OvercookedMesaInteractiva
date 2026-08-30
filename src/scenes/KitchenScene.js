import Phaser from 'phaser';
import {
  BOARD_WIDTH,
  BOARD_HEIGHT,
  CENTER_X,
  ORDERS_PANEL,
  STATIONS,
  INGREDIENT_CONTAINERS
} from '../config/layout.js';
import { SIDE_COLORS, SIDE_ACCENT, STATION_THEME, INGREDIENT_THEME, drawRoundedPanel, textStyle } from '../config/theme.js';
import { createIcon } from '../systems/Icons.js';
import Ingredient from '../entities/Ingredient.js';
import StationManager from '../systems/StationManager.js';
import { findStationAt } from '../systems/DropZones.js';

// Escena principal del tablero. En este primer corte solo dibuja el mapa
// estatico a partir de src/config/layout.js: ninguna posicion se decide aca,
// esta escena unicamente interpreta la configuracion (ver Pregunta B1:
// las zonas tactiles de cada estacion son Rectangulos interactivos de Phaser,
// posicionados con esos mismos datos, asi el hit-test de "se solto en la
// Mesa correcta" es responsabilidad del motor y no de coordenadas sueltas).
//
// El "look" (colores, iconos, tipografia) vive en src/config/theme.js y
// src/systems/Icons.js: esta escena solo decide DONDE va cada cosa, no CON
// QUE COLOR se pinta.
export default class KitchenScene extends Phaser.Scene {
  constructor() {
    super('KitchenScene');
  }

  create() {
    this.cameras.main.setBackgroundColor('#15120f');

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
      gameObject.setScale(1.06);
    });

    this.input.on('drag', (pointer, gameObject, dragX, dragY) => {
      gameObject.x = dragX;
      gameObject.y = dragY;
    });

    this.input.on('dragend', (pointer, gameObject) => {
      gameObject.setScale(1);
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
    const buttonY = station.y + station.height / 2 + 34;

    const button = drawRoundedPanel(this, {
      x: station.x,
      y: buttonY,
      width: 130,
      height: 48,
      radius: 12,
      fill: STATION_THEME.empaquetado.accent,
      fillAlpha: 0.9,
      stroke: 0xffffff,
      strokeAlpha: 0.7,
      strokeWidth: 2
    });
    const hitZone = this.add.rectangle(station.x, buttonY, 130, 48, 0x000000, 0.001);
    hitZone.setInteractive({ useHandCursor: false });
    hitZone.on('pointerdown', () => {
      button.setScale(0.95);
      this.stationManager.getPackagingStation().attemptAssembly();
      this.time.delayedCall(90, () => button.setScale(1));
    });

    this.add
      .text(station.x, buttonY, 'ARMAR', textStyle({ fontSize: '16px', color: '#1a1410', fontStyle: 'bold' }))
      .setOrigin(0.5);
  }

  drawHalves() {
    const half = this.add.rectangle(0, 0, CENTER_X, BOARD_HEIGHT, SIDE_COLORS.p1, 0.4);
    half.setOrigin(0, 0);

    const half2 = this.add.rectangle(CENTER_X, 0, CENTER_X, BOARD_HEIGHT, SIDE_COLORS.p2, 0.4);
    half2.setOrigin(0, 0);

    // Rotulo tenue de cada mitad: ayuda a orientarse ("de este lado estoy
    // yo") sin competir visualmente con las estaciones.
    this.add
      .text(24, BOARD_HEIGHT - 28, 'JUGADOR 1', textStyle({ fontSize: '14px', color: '#5fb4e0' }))
      .setAlpha(0.65);
    this.add
      .text(BOARD_WIDTH - 24, BOARD_HEIGHT - 28, 'JUGADOR 2', textStyle({ fontSize: '14px', color: '#c78ce8' }))
      .setOrigin(1, 0)
      .setAlpha(0.65);
  }

  // Linea discontinua central: separa las dos mitades tactiles y es la
  // referencia visual de "tu lado / mi lado" para ambos jugadores.
  drawCenterDivider() {
    const graphics = this.add.graphics();
    graphics.lineStyle(4, 0xf4f1ea, 0.7);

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
    drawRoundedPanel(this, {
      x,
      y,
      width,
      height,
      radius: 18,
      fill: 0x1b1712,
      fillAlpha: 0.85,
      stroke: 0xf4f1ea,
      strokeAlpha: 0.4,
      strokeWidth: 2
    });

    this.add
      .text(x, y - height / 2 + 18, 'ÓRDENES', textStyle({ fontSize: '16px', fontStyle: 'bold' }))
      .setOrigin(0.5)
      .setAlpha(0.85);
  }

  drawStations() {
    Object.values(STATIONS).forEach((station) => {
      const theme = STATION_THEME[station.id] ?? { color: SIDE_COLORS.shared, accent: SIDE_ACCENT.shared, icon: null };

      drawRoundedPanel(this, {
        x: station.x,
        y: station.y,
        width: station.width,
        height: station.height,
        radius: 18,
        fill: theme.color,
        fillAlpha: 0.95,
        stroke: theme.accent,
        strokeAlpha: 0.9,
        strokeWidth: 3
      });

      // Zona tactil real de la estacion, del mismo tamano que su dibujo: la
      // logica de "solto un ingrediente sobre esta estacion" se resuelve
      // contra este rectangulo interactivo, no contra coordenadas ad-hoc.
      const hitZone = this.add.rectangle(station.x, station.y, station.width, station.height, 0x000000, 0.001);
      hitZone.setInteractive({ useHandCursor: false });
      hitZone.name = station.id;

      if (theme.icon) {
        const iconSize = Math.min(station.width, station.height) * 0.42;
        const iconY = station.y - Math.min(station.height * 0.22, 60);
        const icon = createIcon(this, theme.icon, iconSize, theme.accent);
        icon.setPosition(station.x, iconY);
      }

      this.add
        .text(station.x, station.y + station.height / 2 - 24, station.label.toUpperCase(), textStyle({ fontSize: '15px', fontStyle: 'bold' }))
        .setOrigin(0.5);
    });
  }

  drawIngredientContainers() {
    Object.values(INGREDIENT_CONTAINERS).forEach((container) => {
      const theme = INGREDIENT_THEME[container.id] ?? { color: 0xbbbbbb, icon: 'potato' };

      const circle = this.add.circle(container.x, container.y, 42, 0x241f19, 0.75);
      circle.setStrokeStyle(3, theme.color, 0.95);
      circle.setInteractive({ useHandCursor: false });
      circle.name = container.id;
      // Los contenedores son dispensadores infinitos: cada toque saca una
      // unidad nueva de ingrediente crudo, lista para arrastrarse.
      circle.on('pointerdown', () => this.spawnIngredient(container));

      const icon = createIcon(this, theme.icon, 56, theme.color);
      icon.setPosition(container.x, container.y);

      this.add
        .text(container.x + 30, container.y - 30, container.label, textStyle({ fontSize: '13px', color: '#0f0d0a' }))
        .setOrigin(0.5)
        .setBackgroundColor('#f4f1ea')
        .setPadding(4, 2, 4, 2);
    });
  }

  spawnIngredient(container) {
    const offsetX = Phaser.Math.Between(-24, 24);
    const ingredient = new Ingredient(this, container.x + offsetX, container.y + 70, container.id);
    ingredient.on('pointerdown', () => this.stationManager.handleTap(ingredient));
    return ingredient;
  }
}
