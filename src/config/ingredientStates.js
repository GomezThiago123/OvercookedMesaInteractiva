// Estados posibles de cada tipo de ingrediente: que color toma su icono (ver
// src/systems/Icons.js) y que texto muestra debajo. El color de IDENTIDAD de
// cada ingrediente (que no cambia con el estado) vive en src/config/theme.js;
// este archivo solo cubre los colores que SI cambian: cortado, coccion,
// fritura.
export const VEGETABLE_STATES = {
  raw: { label: 'crudo', color: 0x2f8f4e },
  chopped: { label: 'cortado', color: 0x8bc34a }
};

// Estados de coccion de una cara de la carne. `minMs`/`maxMs` describen la
// ventana de tiempo (acumulado sobre esa cara) en la que se considera ese
// estado; se usan tanto para decidir el color como para el rango aceptable
// de retiro de la Plancha (US 04, criterio 4).
export const MEAT_COOK_STAGES = [
  { id: 'crudo', label: 'crudo', color: 0xd94f4f, minMs: 0, maxMs: 5000 },
  { id: 'medio', label: 'medio', color: 0xd98c2f, minMs: 5000, maxMs: 10000 },
  { id: 'bien', label: 'bien cocida', color: 0x8a5a2b, minMs: 10000, maxMs: 16000 },
  { id: 'quemado', label: 'quemado', color: 0x1a1a1a, minMs: 16000, maxMs: Infinity }
];

// Rango aceptable de coccion para poder retirar la hamburguesa de la
// Plancha: cualquier cara "cruda" o "quemada" invalida el retiro.
export const MEAT_ACCEPTABLE_STAGES = ['medio', 'bien'];

export const FRYER_STATES = {
  frying: { label: 'friendo', color: 0xd9c02f },
  ready: { label: 'listas!', color: 0x4caf50 }
};

export const FRYER_TIME_MS = 8000;
