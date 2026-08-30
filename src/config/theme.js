// Paleta y tipografia compartidas por toda la mesa. Antes cada escena
// definia sus propios colores sueltos (todo era un rectangulo gris o un
// circulo verde con una letra adentro) y el resultado era ilegible: nada se
// distinguia de nada. Este archivo es el UNICO lugar con esos valores, para
// que cambiar el "look" del juego sea tocar datos, no rastrear rectangulos
// por todas las escenas.
export const FONT_FAMILY = 'Segoe UI, Verdana, Arial, sans-serif';

export const TEXT_COLOR = '#f4f1ea';
export const TEXT_COLOR_DARK = '#211a12';

export const SIDE_COLORS = {
  p1: 0x27496d,
  p2: 0x4a2a63,
  shared: 0x3a3532
};

export const SIDE_ACCENT = {
  p1: 0x5fb4e0,
  p2: 0xc78ce8,
  shared: 0xd8ceb8
};

// Color e icono de identidad de cada ingrediente. "icon" referencia una
// funcion registrada en src/systems/Icons.js. Es lo primero que un jugador
// deberia poder reconocer de un vistazo, sin leer la letra.
export const INGREDIENT_THEME = {
  tomate: { color: 0xd94f3f, icon: 'tomato' },
  lechuga: { color: 0x5fa640, icon: 'lettuce' },
  papa: { color: 0xcf9a51, icon: 'potato' },
  pan: { color: 0xe3b06f, icon: 'bread' },
  queso: { color: 0xf3c336, icon: 'cheese' },
  carne: { color: 0xa9503b, icon: 'meat' }
};

// Cada estacion tiene un color de "carcasa" e icono propio: antes Empaquetado
// y Descarte eran el mismo rectangulo gris, indistinguibles a simple vista.
export const STATION_THEME = {
  plancha: { color: 0x33302f, accent: 0xe0742f, icon: 'flame' },
  freidora: { color: 0x33302f, accent: 0xe8c23a, icon: 'basket' },
  mesaDeCorte: { color: 0x5c4326, accent: 0xf0e4c8, icon: 'knife' },
  ventanilla: { color: 0x4a2a63, accent: 0xc78ce8, icon: 'bell' },
  empaquetado: { color: 0x2b4a52, accent: 0x6fc2d0, icon: 'box' },
  tacho: { color: 0x4a2323, accent: 0xe86a5c, icon: 'trash' }
};

export const RECIPE_ICON = {
  hamburguesaSimple: 'burger',
  hamburguesaCompleta: 'burger',
  papasFritas: 'fries'
};

// Helper unico para paneles/estaciones con esquinas redondeadas + borde.
// Reemplaza los Phaser.GameObjects.Rectangle (esquinas duras, look de
// wireframe de debug) por Graphics dibujado a medida.
export function drawRoundedPanel(scene, { x, y, width, height, radius = 16, fill, fillAlpha = 1, stroke, strokeAlpha = 1, strokeWidth = 3 }) {
  const graphics = scene.add.graphics();
  const left = x - width / 2;
  const top = y - height / 2;

  if (fill !== undefined) {
    graphics.fillStyle(fill, fillAlpha);
    graphics.fillRoundedRect(left, top, width, height, radius);
  }
  if (stroke !== undefined) {
    graphics.lineStyle(strokeWidth, stroke, strokeAlpha);
    graphics.strokeRoundedRect(left, top, width, height, radius);
  }
  return graphics;
}

export function textStyle(overrides = {}) {
  return Object.assign({ fontFamily: FONT_FAMILY, color: TEXT_COLOR }, overrides);
}
