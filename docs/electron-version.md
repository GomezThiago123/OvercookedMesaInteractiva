# Por que Electron 4.2.12 y no 1.8.x

La consigna pide congelar Electron en el rango 1.8.x-4.x para garantizar
compatibilidad con Windows Vista. Dentro de ese rango se eligio el limite
superior, **4.2.12**, por motivos concretos de viabilidad de build:

## Por que no 1.8.x

- Electron 1.8.x fue publicado en 2017 y depende de `electron-download`
  apuntando a assets de GitHub Releases que, para esa version puntual, ya no
  se resuelven de forma confiable desde un `npm install` moderno.
- Sus dependencias nativas (referencias viejas a `node-gyp`, headers de Node
  8.x) no compilan contra las toolchains de compilador actuales sin pinnear
  tambien Python 2 y versiones especificas de build tools.
- El registry de npm dejo de servir de forma estable varios paquetes
  transitivos de esa epoca (advertencias de `request`, `har-validator`,
  `uuid@3`, etc., que en 1.8.x son aun mas viejos que en 4.x).

## Por que si 4.2.12

- Sigue estando dentro del rango legacy pedido por la catedra.
- Es la ultima version mayor de esa franja cuyo binario (Chromium 69 /
  Node 10.11.0) todavia se descarga e instala sin intervencion manual con
  herramientas de 2024+, verificado en este mismo repositorio
  (`npm install --save-dev electron@4`).
- Mantiene las mismas restricciones criticas para el diseno del juego que
  motivan la consigna: sin `contextIsolation` estable, sin soporte nativo
  completo de ES modules en el proceso Renderer, por lo que la arquitectura
  de preload + IPC clasico y el pipeline de `@vitejs/plugin-legacy` (target
  `chrome 58`, el motor real de Electron 1.8.x) siguen siendo obligatorios.

## Consecuencia en el pipeline de build

`vite.config.js` no asume que el Chromium final sera el 69 de Electron 4:
fija el target del plugin legacy en `chrome 58` (el de Electron 1.8.x) a
proposito, para que el bundle generado sea ES5 + polyfills sin importar
sobre cual de las dos versiones del rango legacy se despliegue finalmente el
`.exe`. Si en algun momento se logra pinnear 1.8.x en un entorno con acceso
a los binarios historicos, el codigo fuente no deberia requerir cambios.
