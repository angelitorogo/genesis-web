# GENESIS UI.1 — Unificación global de barras de desplazamiento

Base: `genesis-40.11-HF1-BASE.zip`, suministrada por el usuario tras validar 40.11-HF1.

## Cambios

- `src/styles/_scrollbars.scss`: fuente única de tokens y reglas globales para las barras nativas verticales y horizontales. Conserva la paleta del panel superficial de 40.10-HF1: pista #0a1722, deslizador #416c81, interacción #6eaac1, grosor 8 px, borde 2 px y radio 8 px.
- `src/styles.scss`: importa el nuevo parcial mediante `@use`.
- Se eliminan las declaraciones locales de estilo de scrollbar del panel superficial, cronología planetaria y navegación de cuerpos menores. Se preservan `overflow`, `scrollbar-gutter`, `overscroll-behavior`, padding, dimensiones y demás reglas.
- Firefox y otros navegadores sin pseudoelementos WebKit utilizan `scrollbar-color` y `scrollbar-width: thin`. Chromium/WebKit utilizan los pseudoelementos y restablecen los atributos estándar a `auto` para evitar que estos anulen el grosor y la apariencia del deslizador.
- En modo de colores forzados se preservan las barras nativas del sistema. Los controles nativos del sistema operativo y barras superpuestas de dispositivos móviles pueden limitar la personalización.
- No se añaden librerías ni scripts a `package.json`, ni se modifica TypeScript de producción, HTML, renderizado 3D, navegación o persistencia.

## Validación

- Búsqueda de reglas de scrollbar en los estilos y fuentes de la base: las únicas personalizaciones locales eran las tres indicadas; se mantienen las reglas de reserva de espacio (`scrollbar-gutter`). No se encontraron componentes con Shadow DOM ni iframes en las fuentes inspeccionadas.
- Prueba aislada con Chromium y el CSS del nuevo parcial: cuatro tamaños (1440×900, 768×1024, 390×844, 320×700), seis elementos por tamaño (documento, panel, contenedor anidado, textarea, cronología y navegación horizontal). Verificación de ancho, alto, color del deslizador/pista/esquina, borde, radio, ausencia de conflicto con CSS estándar, desplazamiento en ambos ejes, desplazamiento del documento y restauración en colores forzados. Superada.
- Se añade `e2e/global-scrollbars-ui1.spec.ts` para verificar el CSS realmente cargado por Angular. No se ha ejecutado la prueba E2E sobre la aplicación completa en el entorno de entrega (faltan dependencias locales del proyecto). Firefox y Safari no se han probado directamente. No se garantiza un ancho en píxeles idéntico bajo barras nativas/superpuestas ni en colores forzados.

```powershell
npx playwright test e2e/global-scrollbars-ui1.spec.ts --project=chromium
```
