import Phaser from 'phaser';
import { ORDERS_PANEL } from '../config/layout.js';
import { RECIPES } from '../config/recipes.js';

const MAX_SLOTS = 3;
const SLOT_GAP = 12;
const SLOT_WIDTH = (ORDERS_PANEL.width - SLOT_GAP * (MAX_SLOTS + 1)) / MAX_SLOTS;
const SLOT_HEIGHT = ORDERS_PANEL.height - 56;
const BAR_HEIGHT = 10;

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

    this.orderManager.on('orderAdded', this.renderActiveOrders, this);
    this.orderManager.on('orderExpired', this.renderActiveOrders, this);
    this.orderManager.on('orderCompleted', this.renderActiveOrders, this);
    this.orderManager.on('orderTick', this.updateOrderBar, this);

    this.events.on('shutdown', () => {
      this.orderManager.off('orderAdded', this.renderActiveOrders, this);
      this.orderManager.off('orderExpired', this.renderActiveOrders, this);
      this.orderManager.off('orderCompleted', this.renderActiveOrders, this);
      this.orderManager.off('orderTick', this.updateOrderBar, this);
    });
  }

  slotPosition(index) {
    const startX = ORDERS_PANEL.x - ORDERS_PANEL.width / 2 + SLOT_GAP + SLOT_WIDTH / 2;
    return {
      x: startX + index * (SLOT_WIDTH + SLOT_GAP),
      y: ORDERS_PANEL.y + 18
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

      const background = this.add.rectangle(0, 0, SLOT_WIDTH, SLOT_HEIGHT, 0x222222, 0.9);
      background.setStrokeStyle(2, 0xffffff, 0.5);

      const label = this.add
        .text(0, -SLOT_HEIGHT / 2 + 14, recipe.label, { fontSize: '13px', color: '#ffffff' })
        .setOrigin(0.5);

      const barY = SLOT_HEIGHT / 2 - 18;
      const barBackground = this.add.rectangle(0, barY, SLOT_WIDTH - 16, BAR_HEIGHT, 0x555555);
      const barForeground = this.add.rectangle(
        -(SLOT_WIDTH - 16) / 2,
        barY,
        SLOT_WIDTH - 16,
        BAR_HEIGHT,
        0x4caf50
      );
      barForeground.setOrigin(0, 0.5);

      container.add([background, label, barBackground, barForeground]);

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
