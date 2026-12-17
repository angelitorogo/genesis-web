# GENESIS 39.5-MOONRELIEF.1-HF1 — Integración efectiva del catálogo lunar

## Causa comprobada
El ZIP MOONRELIEF.1 anterior añadía un módulo de vecindad local y su spec, pero ningún archivo de producción existente lo importaba. Por ello no cambiaba la malla, los materiales ni el comportamiento de recarga. Se sustituye ese módulo y su spec: no se usa un detector genérico de depresiones que pueda inventar cráteres en terreno plano.

## Procedencia y alcance
Se recuperó la base 39.4-HF6c y la entrega 39.5-PERF1 (archivos `surface-global-geology-39.ts` y `colsurf6-native-patch.ts`), además de comprobar los ZIP posteriores PRIM1, NAV1, PRIM1-HF1 y HOSTVIS1/HF1. El adaptador `surface-lunar-orbital-39.ts` procede de la base recuperada. La copia de trabajo no equivale al árbol Git actual del usuario: si existen modificaciones locales adicionales en esos archivos, deben conservarse al aplicar. No se sustituyen archivos de navegación, infraestructura orbital, iluminación, cámara ni shaders de atmósfera.

## Cambios
- El adaptador lunar obtiene las mismas posiciones, radios, profundidades, retención y antigüedad visual del catálogo orbital D.3. Para lunas secas el perfil conserva la profundidad máxima de cubeta y la altura máxima del labio, pero extiende el fondo y concentra la transición hacia la pared, con una intensidad dependiente del radio angular y erosión. Los cráteres pequeños apenas cambian. Se conserva el soporte angular 1.24, las terrazas y el pico central existentes, así como el límite de altura global y la ganancia visual. No se crean impactos, semillas o frecuencias de ruido nuevos.
- Se expone `primaryCrater01` (cráter orbital firmado, separado de impactos subtexel) desde `sampleSurfaceGeology39` a `terrainAt`, y se aplica en el multiplicador de color de la malla real antes de la transición al borde del parche. Cubetas hasta -20 % de multiplicador y labios hasta +12 %, según la señal existente. Sin emisión ni sombras direccionales pintadas. El efecto se anula sin catálogo y en los enclaves heredados, y se desvanece en la costa y el perímetro. En cuerpos con agua se conserva el perfil geométrico anterior; sólo se aplica contraste en terreno emergido.
- Sin cambios en la resolución, topología, normales, rutas de contacto, clasificación acuática, tamaño de parche o límites de desplazamiento. No añade un pase de renderizado ni muestreo adicional del catálogo por vértice.

## Validación efectuada en esta sesión
- `tsc --strict --noUncheckedIndexedAccess` sobre el módulo nuevo, geología global, adaptador y dependencias puras: correcto.
- Tres casos de prueba nuevos ejecutados en Node con un adaptador local de aserciones `node:assert/strict` (no el runner Vitest/Angular): 16.270 aserciones correctas, incluyendo 2.048 direcciones de un catálogo lunar generado. Se verifican máximos del perfil, conservación del campo orbital, diferencia efectiva en alturas, neutralidad fuera de impactos, límites y neutralidad planetaria.
- Transpilación sintáctica de la spec y del archivo de malla modificado: correcta. No equivale al typecheck integral de Angular ni a ejecutar Three.js.
- Pendientes: Angular/Vitest real, auditorías generales, compilación del proyecto, WebGL y aceptación visual. No se garantiza el resultado en el cráter específico de las capturas hasta probar la escena real.

## Instalación
Aplicar sobre la versión actual con HOSTVIS1-HF2-HF1. Este paquete sustituye el módulo y las pruebas no conectadas de MOONRELIEF.1; no requiere reinstalar el ZIP anterior. Reiniciar ng serve si el watcher no detecta el cambio de archivos, y volver a abrir la superficie para reconstruir su malla.
