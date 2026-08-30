import Phaser from 'phaser';
import { ORDERS_PANEL } from '../config/layout.js';
import { RECIPES } from '../config/recipes.js';
import { RECIPE_ICON, drawRoundedPanel, textStyle } from '../config/theme.js';
import { createIcon } from '../systems/Icons.js';

const MAX_SLOTS = 3;
const SLOT_GAP = 12;
const SLOT_WIDTH = (ORDERS_PANEL.width - SLOT_GAP * (MAX_SLOTS + 1)) / MAX_SLOTS;
const SLOT_HEIGHT = ORDERS_PANEL.height - 56;
const BAR_HEIGHT = 10;
const ICON_COLOR = 0xdba24a;

// Vista del panel de ordenes. No decide cuando aparece o vence una orden:
// solo escucha los eventos de OrderManager (via el registry compartido) y
// dibuja hasta 3 slots con su barra de tiempo, corriendo por encima de
// KitchenScene.
export default class UIScene extends Phaser.Scene {
  constructor() {
    super({ key: 'UIScene', active: false });
    this.slotsById = new Map();
  }

  create() {
    this.orderManager = this.registry.get('orderManager');
    this.scoreManager = this.registry.get('scoreManager');

    this.orderManager.on('orderAdded', this.renderActiveOrders, this);
    this.orderManager.on('orderExpired', this.renderActiveOrders, this);
    this.orderManager.on('orderCompleted', this.renderActiveOrders, this);
    this.orderManager.on('orderTick', this.updateOrderBar, this);
    this.scoreManager.on('changed', this.renderScore, this);

    this.events.on('shutdown', () => {
      this.orderManager.off('orderAdded', this.renderActiveOrders, this);
      this.orderManager.off('orderExpired', this.renderActiveOrders, this);
      this.orderManager.off('orderCompleted', this.renderActiveOrders, this);
      this.orderManager.off('orderTick', this.updateOrderBar, this);
      this.scoreManager.off('changed', this.renderScore, this);
    });

    this.drawScoreBadge();
  }

  // ScoreManager existia pero nada lo mostraba en pantalla: sin esto ningun
  // jugador podia saber si le estaba yendo bien.
  drawScoreBadge() {
    drawRoundedPanel(this, {
      x: 90,
      y: 40,
      width: 150,
      height: 56,
      radius: 12,
      fill: 0x0f0d0a,
      fillAlpha: 0.7,
      stroke: 0xdba24a,
      strokeAlpha: 0.8,
      strokeWidth: 2
    });
    this.add.text(90, 24, 'PUNTAJE', textStyle({ fontSize: '11px', color: '#dba24a' })).setOrigin(0.5);
    this.scoreText = this.add
      .text(90, 46, String(this.scoreManager.score), textStyle({ fontSize: '22px', fontStyle: 'bold' }))
      .setOrigin(0.5);
  }

  renderScore(score) {
    this.scoreText.setText(String(score));
  }

  slotPosition(index) {
    const startX = ORDERS_PANEL.x - ORDERS_PANEL.width / 2 + SLOT_GAP + SLOT_WIDTH / 2;
    return {
      x: startX + index * (SLOT_WIDTH + SLOT_GAP),
      y: ORDERS_PANEL.y + 22
    };
  }

  renderActiveOrders() {
    // Redibujo completo y simple de los slots: al maximo hay 3, es barato y
    // evita desincronizar el orden visual con this.orderManager.activeOrders.
    this.slotsById.forEach((slot) => slot.container.destroy());
    this.slotsById.clear();

    this.orderManager.activeOrders.forEach((order, index) => {
      const { x, y } = this.slotPosition(index);
      const recipe = RECIPES[order.recipeId];

      const container = this.add.container(x, y);

      const background = drawRoundedPanel(this, {
        x: 0,
        y: 0,
        width: SLOT_WIDTH,
        height: SLOT_HEIGHT,
        radius: 10,
        fill: 0x0f0d0a,
        fillAlpha: 0.55,
        stroke: 0xf4f1ea,
        strokeAlpha: 0.35,
        strokeWidth: 1.5
      });

      const icon = createIcon(this, RECIPE_ICON[order.recipeId] ?? 'burger', 34, ICON_COLOR);
      icon.setPosition(0, -SLOT_HEIGHT / 2 + 26);

      const label = this.add
        .text(0, -SLOT_HEIGHT / 2 + 46, recipe.label, textStyle({ fontSize: '11px' }))
        .setOrigin(0.5);

      const barY = SLOT_HEIGHT / 2 - 16;
      const barBackground = this.add.rectangle(0, barY, SLOT_WIDTH - 16, BAR_HEIGHT, 0x3a3532);
      const barForeground = this.add.rectangle(
        -(SLOT_WIDTH - 16) / 2,
        barY,
        SLOT_WIDTH - 16,
        BAR_HEIGHT,
        0x4caf50
      );
      barForeground.setOrigin(0, 0.5);

      container.add([background, icon, label, barBackground, barForeground]);

      this.slotsById.set(order.id, { container, barForeground, maxWidth: SLOT_WIDTH - 16 });
    });
  }

  updateOrderBar(order) {
    const slot = this.slotsById.get(order.id);
    if (!slot) {
      return;
    }
    const ratio = Phaser.Math.Clamp(order.remainingMs / order.totalMs, 0, 1);
    slot.barForeground.width = slot.maxWidth * ratio;
    slot.barForeground.fillColor = ratio < 0.25 ? 0xd32f2f : ratio < 0.5 ? 0xf9a825 : 0x4caf50;
  }
}
