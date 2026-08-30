// Disposicion de la mesa interactiva.
//
// Replica el boceto de la historia "Disposicion de los elementos":
//
//   [T][Pp]      <- Ordenes ->      [Q][P]
//   Plancha                              Mesa
//     L                                   H
//   Freidora            |            Ventanilla
//
// IMPORTANTE (ver REF-01 en la guia de defensa): las posiciones NO estan
// hardcodeadas sueltas dentro de las escenas. Viven todas en este unico
// objeto de configuracion para que renderizar el mapa, mover una estacion o
// intercambiar dos elementos sea un cambio de datos, no de logica.
//
// La mesa es horizontal (1920x1080) y esta dividida por una linea punteada
// vertical en x = CENTER_X. Jugador 1 = mitad izquierda: Plancha, Freidora,
// y los contenedores de verduras crudas T/L/Pp. Jugador 2 = mitad derecha:
// la Mesa de corte, la Ventanilla, y los contenedores de Q/P/H. La unica
// Mesa para picar verduras queda del lado OPUESTO a las verduras mismas
// (Criterio del layout): para armar una hamburguesa, el tomate/lechuga/papa
// crudos tienen que cruzar la linea hacia la Mesa, y volver ya cortados -
// y a la inversa, la carne (H) esta del lado de la Mesa pero se cocina en
// la Plancha, del otro lado. Ninguno de los dos jugadores puede armar un
// plato completo sin pasarle cosas al otro.
export const BOARD_WIDTH = 1920;
export const BOARD_HEIGHT = 1080;
export const CENTER_X = BOARD_WIDTH / 2;

export const ORDERS_PANEL = {
  x: CENTER_X,
  y: 110,
  width: 480,
  height: 140
};

// Estaciones fijas de cocina. Empaquetado y Descarte no estan dibujadas en
// el boceto de la historia (que solo marca Plancha/Freidora/Mesa/Ventanilla)
// pero las exigen otras historias de usuario ("Embalaje..." y "Quitar
// desperdicios..."); se ubican en la franja central compartida, que en el
// boceto queda vacia.
export const STATIONS = {
  plancha: { id: 'plancha', label: 'Plancha', x: 130, y: 460, width: 160, height: 420, side: 'p1' },
  freidora: { id: 'freidora', label: 'Freidora', x: 300, y: 970, width: 300, height: 120, side: 'p1' },
  mesaDeCorte: { id: 'mesaDeCorte', label: 'Mesa', x: 1790, y: 460, width: 160, height: 420, side: 'p2' },
  ventanilla: { id: 'ventanilla', label: 'Ventanilla', x: 1620, y: 970, width: 300, height: 120, side: 'p2' },
  empaquetado: { id: 'empaquetado', label: 'Empaquetado', x: CENTER_X, y: 620, width: 200, height: 140, side: 'shared' },
  tacho: { id: 'tacho', label: 'Descarte', x: CENTER_X, y: 850, width: 160, height: 110, side: 'shared' }
};

// Contenedores de ingredientes crudos (dispensadores), en las esquinas
// superiores tal como marca el boceto: T/Pp arriba a la izquierda (lado del
// Jugador 1, junto a la Plancha), Q/P arriba a la derecha (lado del
// Jugador 2, junto a la Mesa). L (Lechuga) va sobre el borde izquierdo,
// debajo de la Plancha; H (carne) sobre el borde derecho, debajo de la Mesa.
//
// REF-01 pide poder intercambiar Papas (Pp) y Queso (Q): al vivir ambos en
// este mismo objeto con la misma forma { x, y }, el intercambio es literal:
// se pisan las coordenadas de una entrada con la otra, sin tocar ninguna
// escena ni sistema de renderizado (aunque en este layout real quedan en
// lados opuestos de la mesa, asi que intercambiarlas es un cambio bien
// visible - perfecto para el desafio de refactor en vivo).
export const INGREDIENT_CONTAINERS = {
  tomate: { id: 'tomate', label: 'T', kind: 'vegetable', x: 150, y: 130 },
  papa: { id: 'papa', label: 'Pp', kind: 'vegetable', x: 270, y: 130 },
  lechuga: { id: 'lechuga', label: 'L', kind: 'vegetable', x: 130, y: 780 },
  queso: { id: 'queso', label: 'Q', kind: 'dry', x: 1650, y: 130 },
  pan: { id: 'pan', label: 'P', kind: 'dry', x: 1770, y: 130 },
  carne: { id: 'carne', label: 'H', kind: 'dry', x: 1790, y: 780 }
};
