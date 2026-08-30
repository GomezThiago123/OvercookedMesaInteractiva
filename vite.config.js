import { defineConfig } from 'vite';
import legacy from '@vitejs/plugin-legacy';

// Config de Vite pensada para el entorno legacy (ver docs/electron-version.md).
//
// Aunque el bundle corre finalmente sobre Electron 4 (Chromium 69, que ya
// soporta ES modules nativos), el target del plugin-legacy se fija
// deliberadamente en 'chrome 58' -> el mismo motor que traia Electron 1.8.x,
// el limite inferior pedido por la catedra. Esto obliga a Vite a:
//   1) generar SIEMPRE el bundle "legacy" en sintaxis ES5,
//   2) inyectar los polyfills de core-js/regenerator-runtime necesarios,
// en vez de asumir que el Chromium destino soporta modulos/async nativos.
// Asi el mismo build sirve tanto para Electron 4 como para una eventual
// vuelta a Electron 1.8.x sin tocar el codigo fuente del juego.
export default defineConfig({
  base: './',
  plugins: [
    legacy({
      targets: ['chrome 58'],
      additionalLegacyPolyfills: ['regenerator-runtime/runtime'],
      renderLegacyChunks: true,
      modernPolyfills: false
    })
  ],
  build: {
    // El target ES5 ya lo define plugin-legacy en base al "targets" de arriba;
    // fijarlo aca tambien pisa esa configuracion y Vite lo advierte en build.
    outDir: 'dist'
  },
  server: {
    port: 5173,
    strictPort: true
  }
});
