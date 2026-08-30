// Disposicion de la mesa interactiva.
//
// IMPORTANTE (ver REF-01 en la guia de defensa): las posiciones NO estan
// hardcodeadas sueltas dentro de las escenas. Viven todas en este unico
// objeto de configuracion para que renderizar el mapa, mover una estacion o
// intercambiar dos elementos sea un cambio de datos, no de logica.
//
// La mesa es horizontal (1920x1080) y esta dividida por una linea punteada
// vertical en x = CENTER_X: el Jugador 1 ocupa la mitad izquierda (Plancha +
// Freidora) y el Jugador 2 la mitad derecha (Mesa de corte). Los contenedores
// de verduras crudas quedan del lado del Jugador 1, mientras que la unica
// Mesa para picarlas esta del lado del Jugador 2: para que una hamburguesa
// avance, el ingrediente cruza la linea dos veces (crudo hacia la Mesa,
// picado de vuelta hacia la Plancha), forzando la cooperacion tactil descrita
// en la consigna.
export const BOARD_WIDTH = 1920;
export const BOARD_HEIGHT = 1080;
export const CENTER_X = BOARD_WIDTH / 2;

export const ORDERS_PANEL = {
  x: CENTER_X,
  y: 70,
  width: 600,
  height: 140
};

// Estaciones fijas de cocina.
export const STATIONS = {
  plancha: { id: 'plancha', label: 'Plancha', x: 320, y: 560, width: 160, height: 160, side: 'p1' },
  freidora: { id: 'freidora', label: 'Freidora', x: 560, y: 560, width: 160, height: 160, side: 'p1' },
  mesaDeCorte: { id: 'mesaDeCorte', label: 'Mesa', x: 1360, y: 560, width: 160, height: 160, side: 'p2' },
  empaquetado: { id: 'empaquetado', label: 'Empaquetado', x: CENTER_X, y: 820, width: 200, height: 140, side: 'shared' },
  ventanilla: { id: 'ventanilla', label: 'Ventanilla', x: 1800, y: 980, width: 180, height: 120, side: 'p2' },
  tacho: { id: 'tacho', label: 'Descarte', x: 120, y: 980, width: 140, height: 120, side: 'p1' }
};

// Contenedores de ingredientes crudos (dispensadores). Todos del lado del
// Jugador 1, junto a la Plancha/Freidora, tal como exige el layout.
//
// REF-01 pide poder intercambiar Papas (Pp) y Queso (Q): al vivir ambos en
// este mismo objeto con la misma forma { x, y }, el intercambio es literal:
// se pisan las coordenadas de una entrada con la otra, sin tocar ninguna
// escena ni sistema de renderizado.
export const INGREDIENT_CONTAINERS = {
  tomate: { id: 'tomate', label: 'T', kind: 'vegetable', x: 150, y: 220 },
  lechuga: { id: 'lechuga', label: 'L', kind: 'vegetable', x: 300, y: 220 },
  papa: { id: 'papa', label: 'Pp', kind: 'vegetable', x: 450, y: 220 },
  pan: { id: 'pan', label: 'P', kind: 'dry', x: 650, y: 220 },
  queso: { id: 'queso', label: 'Q', kind: 'dry', x: 800, y: 220 },
  carne: { id: 'carne', label: 'H', kind: 'dry', x: 950, y: 220 }
};
