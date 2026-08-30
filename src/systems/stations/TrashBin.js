// US "Quitar desperdicios del area de trabajo".
export default class TrashBin {
  onDrop(item) {
    // Criterio de aceptacion 1: cualquier cosa soltada en el tacho
    // (ingrediente crudo, cortado, quemado, o incluso un plato) se elimina.
    item.destroy();
    return { result: 'destroyed' };
  }
}
