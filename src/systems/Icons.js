import Phaser from 'phaser';

// Iconos vectoriales dibujados a mano con Phaser.Graphics. No hay pipeline
// de sprites/arte final todavia (ver nota en ingredientStates.js), pero un
// circulo verde con una letra adentro no alcanza para distinguir 6
// ingredientes ni 6 estaciones a simple vista sobre una mesa tactil. Esto
// reemplaza esa letra por una forma+color reconocible, siguiendo funcionando
// 100% con Graphics (sin cargar imagenes), asi el motor legacy no necesita
// tocar el loader de assets.
//
// Cada funcion dibuja centrada en (0,0) dentro de una Graphics ya ubicada
// donde corresponda por el llamador (dispenser, ingrediente en juego, o
// icono de estacion).

function shade(color, amount) {
  const c = Phaser.Display.Color.ValueToColor(color).clone();
  return amount >= 0 ? c.lighten(amount).color : c.darken(-amount).color;
}

function flame(gfx, size, color) {
  const inner = shade(color, 45);
  // Dos elipses muy solapadas (base ancha y baja + copete angosto y alto,
  // corrido hacia un costado): con mas piezas separadas el contorno se
  // "pellizca" entre blob y blob y termina leyendose como cuentas de un
  // colgante en vez de una sola llama continua.
  gfx.fillStyle(color, 1);
  gfx.fillEllipse(0, size * 0.12, size * 0.48, size * 0.58);
  gfx.fillEllipse(size * 0.06, -size * 0.28, size * 0.26, size * 0.34);

  gfx.fillStyle(inner, 1);
  gfx.fillEllipse(0, size * 0.16, size * 0.2, size * 0.3);
  gfx.fillEllipse(size * 0.04, -size * 0.2, size * 0.12, size * 0.16);
}

function basket(gfx, size, color) {
  const rim = shade(color, 35);
  gfx.fillStyle(rim, 1);
  gfx.fillRoundedRect(-size * 0.44, -size * 0.38, size * 0.88, size * 0.12, 4);
  gfx.fillStyle(color, 1);
  gfx.fillTriangle(-size * 0.4, -size * 0.28, size * 0.4, -size * 0.28, size * 0.26, size * 0.4);
  gfx.fillTriangle(-size * 0.4, -size * 0.28, size * 0.26, size * 0.4, -size * 0.26, size * 0.4);
  gfx.lineStyle(2, 0x241a10, 0.45);
  for (let i = -1; i <= 1; i++) {
    gfx.lineBetween(i * size * 0.14, -size * 0.26, i * size * 0.09, size * 0.36);
  }
  gfx.lineBetween(-size * 0.32, -size * 0.02, size * 0.32, -size * 0.02);
  gfx.lineBetween(-size * 0.28, size * 0.16, size * 0.28, size * 0.16);
}

function knife(gfx, size, color) {
  // Un unico triangulo alargado: ancho en el mango, afinandose en punta.
  // La version anterior (dos triangulos solapados) dejaba una franja fina y
  // torcida que no se leia como cuchillo.
  gfx.fillStyle(color, 1);
  gfx.fillTriangle(-size * 0.3, -size * 0.16, -size * 0.3, size * 0.12, size * 0.42, -size * 0.02);
  gfx.fillStyle(0x2b2019, 1);
  gfx.fillRoundedRect(-size * 0.52, -size * 0.09, size * 0.24, size * 0.18, 5);
}

function box(gfx, size, color) {
  const dark = shade(color, -25);
  gfx.fillStyle(color, 1);
  gfx.fillRoundedRect(-size * 0.42, -size * 0.32, size * 0.84, size * 0.64, 6);
  gfx.lineStyle(3, dark, 0.85);
  gfx.lineBetween(0, -size * 0.32, 0, size * 0.32);
  gfx.lineBetween(-size * 0.42, -size * 0.02, -size * 0.06, -size * 0.32);
  gfx.lineBetween(size * 0.42, -size * 0.02, size * 0.06, -size * 0.32);
}

function bell(gfx, size, color) {
  gfx.fillStyle(color, 1);
  gfx.fillEllipse(0, -size * 0.02, size * 0.6, size * 0.56);
  gfx.fillRoundedRect(-size * 0.36, size * 0.16, size * 0.72, size * 0.1, 4);
  gfx.fillStyle(shade(color, -20), 1);
  gfx.fillCircle(0, size * 0.34, size * 0.07);
  gfx.fillStyle(0xffffff, 0.9);
  gfx.fillCircle(-size * 0.02, -size * 0.36, size * 0.06);
}

function trash(gfx, size, color) {
  const dark = shade(color, -20);
  gfx.fillStyle(dark, 1);
  gfx.fillRoundedRect(-size * 0.36, -size * 0.42, size * 0.72, size * 0.12, 3);
  gfx.fillRoundedRect(-size * 0.12, -size * 0.5, size * 0.24, size * 0.1, 2);
  gfx.fillStyle(color, 1);
  gfx.fillTriangle(-size * 0.3, -size * 0.28, size * 0.3, -size * 0.28, size * 0.2, size * 0.42);
  gfx.fillTriangle(-size * 0.3, -size * 0.28, size * 0.2, size * 0.42, -size * 0.2, size * 0.42);
  gfx.lineStyle(2, dark, 0.7);
  for (let i = -1; i <= 1; i++) {
    gfx.lineBetween(i * size * 0.14, -size * 0.2, i * size * 0.1, size * 0.32);
  }
}

function sliceMarks(gfx, size) {
  gfx.lineStyle(2, 0xffffff, 0.55);
  gfx.lineBetween(-size * 0.2, -size * 0.05, size * 0.2, size * 0.05);
  gfx.lineBetween(-size * 0.18, size * 0.15, size * 0.18, size * 0.25);
}

function tomato(gfx, size, color, chopped) {
  gfx.fillStyle(color, 1);
  gfx.fillCircle(0, size * 0.04, size * 0.4);
  gfx.fillStyle(shade(color, 30), 1);
  gfx.fillCircle(-size * 0.12, -size * 0.1, size * 0.14);
  gfx.fillStyle(0x5fa640, 1);
  gfx.fillTriangle(0, -size * 0.44, size * 0.1, -size * 0.3, -size * 0.1, -size * 0.3);
  if (chopped) {
    sliceMarks(gfx, size);
  }
}

function lettuce(gfx, size, color) {
  const shades = [color, shade(color, 18), shade(color, -12)];
  const positions = [
    [0, size * 0.02, size * 0.42],
    [-size * 0.16, size * 0.1, size * 0.3],
    [size * 0.16, size * 0.1, size * 0.3],
    [0, -size * 0.14, size * 0.26]
  ];
  positions.forEach(([px, py, r], i) => {
    gfx.fillStyle(shades[i % shades.length], 1);
    gfx.fillCircle(px, py, r);
  });
}

function lettuceChopped(gfx, size, color) {
  const shades = [color, shade(color, 18), shade(color, -12), color];
  for (let i = 0; i < 4; i++) {
    gfx.fillStyle(shades[i], 1);
    const x = -size * 0.32 + i * (size * 0.21);
    gfx.fillRoundedRect(x, -size * 0.32 + (i % 2) * size * 0.12, size * 0.14, size * 0.62, size * 0.06);
  }
}

function potato(gfx, size, color) {
  gfx.fillStyle(color, 1);
  gfx.fillEllipse(0, 0, size * 0.78, size * 0.56);
  gfx.fillStyle(shade(color, 25), 0.6);
  gfx.fillEllipse(-size * 0.12, -size * 0.1, size * 0.32, size * 0.2);
  gfx.fillStyle(shade(color, -35), 1);
  gfx.fillCircle(size * 0.14, size * 0.06, size * 0.035);
  gfx.fillCircle(-size * 0.1, size * 0.12, size * 0.03);
}

function fries(gfx, size, color, ready) {
  const sticks = 4;
  for (let i = 0; i < sticks; i++) {
    const x = -size * 0.3 + i * (size * 0.2);
    const h = size * (0.5 + (i % 2 === 0 ? 0.14 : 0));
    gfx.fillStyle(i % 2 === 0 ? color : shade(color, -12), 1);
    gfx.fillRoundedRect(x, size * 0.3 - h, size * 0.14, h, 3);
  }
  if (ready) {
    gfx.fillStyle(0xffffff, 0.9);
    gfx.fillCircle(size * 0.36, -size * 0.32, size * 0.05);
    gfx.fillCircle(-size * 0.4, -size * 0.2, size * 0.035);
  }
}

function bread(gfx, size, color) {
  gfx.fillStyle(shade(color, -12), 1);
  gfx.fillRoundedRect(-size * 0.4, size * 0.02, size * 0.8, size * 0.32, 6);
  gfx.fillStyle(color, 1);
  gfx.fillEllipse(0, -size * 0.06, size * 0.8, size * 0.5);
  gfx.fillStyle(0xfff3d6, 0.9);
  [-0.18, 0, 0.18].forEach((dx) => gfx.fillCircle(size * dx, -size * 0.14, size * 0.03));
}

function cheese(gfx, size, color) {
  // Cuna acostada (base plana a la derecha, punta a la izquierda) en vez de
  // un triangulo equilatero apuntando arriba: ese se leia como un cartel de
  // "atencion", no como una porcion de queso.
  gfx.fillStyle(color, 1);
  gfx.fillTriangle(size * 0.36, -size * 0.3, size * 0.36, size * 0.3, -size * 0.4, size * 0.04);
  gfx.fillStyle(shade(color, -20), 1);
  gfx.fillCircle(size * 0.14, -size * 0.04, size * 0.06);
  gfx.fillCircle(0, size * 0.16, size * 0.045);
  gfx.fillCircle(size * 0.22, size * 0.14, size * 0.035);
}

function meat(gfx, size, color) {
  gfx.fillStyle(color, 1);
  gfx.fillEllipse(0, 0, size * 0.78, size * 0.56);
  gfx.lineStyle(2.5, shade(color, -30), 0.7);
  gfx.lineBetween(-size * 0.24, -size * 0.14, size * 0.1, size * 0.14);
  gfx.lineBetween(-size * 0.06, -size * 0.16, size * 0.26, size * 0.1);
  gfx.lineBetween(-size * 0.24, size * 0.06, -size * 0.02, size * 0.2);
}

// Icono de receta para el panel de Ordenes y el plato terminado: no
// representa un ingrediente puntual sino "una hamburguesa" en abstracto, por
// eso usa su propia paleta fija en vez del color de identidad que reciben
// los ingredientes sueltos.
function burger(gfx, size) {
  const width = size * 0.86;
  let y = -size * 0.32;

  gfx.fillStyle(0xe3b06f, 1);
  gfx.fillEllipse(0, y, width, size * 0.3);

  y += size * 0.14;
  gfx.fillStyle(0x5fa640, 1);
  gfx.fillRoundedRect(-width / 2, y, width, size * 0.1, size * 0.05);

  y += size * 0.11;
  gfx.fillStyle(0xf3c336, 1);
  gfx.fillRoundedRect(-width / 2 - size * 0.03, y, width + size * 0.06, size * 0.09, size * 0.03);

  y += size * 0.1;
  gfx.fillStyle(0xa9503b, 1);
  gfx.fillRoundedRect(-width / 2, y, width, size * 0.15, size * 0.05);

  y += size * 0.16;
  gfx.fillStyle(0xcf9552, 1);
  gfx.fillRoundedRect(-width / 2, y, width, size * 0.14, size * 0.06);
}

const DRAWERS = {
  flame,
  basket,
  knife,
  box,
  bell,
  trash,
  tomato,
  lettuce,
  lettuceChopped,
  potato,
  fries,
  bread,
  cheese,
  meat,
  burger
};

// Crea un Graphics ya centrado y lo dibuja. `extra` se reenvia tal cual al
// dibujador (ej. `chopped` para las verduras, `ready` para las papas
// fritas); cada funcion de DRAWERS decide si lo usa o lo ignora.
export function createIcon(scene, key, size, color, extra) {
  const gfx = scene.add.graphics();
  const draw = DRAWERS[key];
  if (draw) {
    draw(gfx, size, color, extra);
  }
  return gfx;
}

export function drawIconOn(gfx, key, size, color, extra) {
  gfx.clear();
  const draw = DRAWERS[key];
  if (draw) {
    draw(gfx, size, color, extra);
  }
}
