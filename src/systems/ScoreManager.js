import Phaser from 'phaser';

const ORDER_EXPIRED_PENALTY = 15;

// Puntaje del equipo. Es un EventEmitter propio para que la UI (barra de
// puntaje) se actualice reaccionando a eventos en vez de sondear el valor
// cada frame.
export default class ScoreManager extends Phaser.Events.EventEmitter {
  constructor() {
    super();
    this.score = 0;
  }

  addPoints(amount) {
    this.score += amount;
    this.emit('changed', this.score);
  }

  applyOrderExpiredPenalty() {
    this.score = Math.max(0, this.score - ORDER_EXPIRED_PENALTY);
    this.emit('changed', this.score);
  }
}
