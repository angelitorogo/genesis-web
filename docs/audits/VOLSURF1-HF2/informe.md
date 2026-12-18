# GENESIS VOLSURF.1-HF2 — Restauración del renderizado de terreno volcánico

## Causa reproducida

El material `surface-volcanism-material-volsurf1.ts` declaraba la variable GLSL `float active`. `active` es una palabra reservada del lenguaje GLSL ES. La declaración ya existía en VOLSURF.1 y se alcanzaba con mayor frecuencia tras activar correctamente la máscara volcánica en HF1. Al compilar el fragment shader, Mesa OpenGL ES 3.2 (llvmpipe) devuelve:

```
error: illegal use of reserved word `active'
error: syntax error, unexpected ERROR_TOK, expecting ',' or ';'
```

La malla de terreno local utiliza dicho material, y el globo original tiene un recorte intencionado bajo el parche. Un material que no puede compilar deja ese hueco sin cobertura visual, mientras que las rocas independientes todavía pueden dibujarse. Es consistente con las capturas del usuario. No se ha reproducido la escena completa de Gliaroria b.

## Corrección

Se sustituye el identificador `active` por `volsurfActivityFactor`, conservando exactamente la expresión `smoothstep(.0,.24,volsurfHeat)` y todos los consumidores. Se versiona la clave de programa a HF2. No se modifica la topología, la máscara, el relieve, el muestreo geográfico, las alturas, los chunks, la navegación ni los parámetros de iluminación/actividad térmica. No se desactiva el recorte nativo ni el material volcánico.

## Validación ejecutada

- El material de HF1, ejecutando su `onBeforeCompile` real con un material de prueba y sustituyendo los chunks estándar por un armazón GLSL mínimo, falla en el compilador real GLES.
- HF2: ambas etapas compilan y el programa enlaza correctamente en OpenGL ES 3.2 Mesa 25.0.7-2, llvmpipe (renderizador software).
- Se ha dibujado un triángulo con el mismo código de material, utilizando atributos volcánicos y una contribución de iluminación simplificada. Lectura de píxeles RGBA: basalto diurno [9,8,6,255]; basalto nocturno [0,0,0,255]; lava activa nocturna [255,197,8,255]; región excluida nocturna [0,0,0,255]. Ningún caso conserva el fondo de control magenta ni produce un error de GL. Esta prueba no usa la composición PBR completa de Three.js ni el paisaje de GENESIS.
- `audit-volsurf1.mjs`: 94.120 comprobaciones, incluida paridad de mapa con Worker real de Node y dos comprobaciones nuevas del identificador y puerta térmica.
- `audit-volsurf1-hf1.mjs`: 67.599 comprobaciones.
- `audit-surface-398.mjs`: 20 comprobaciones, incluido Worker de terreno.
- `audit-surface-rim-hf9.mjs`: 123.470 comprobaciones.

## Prueba de regresión nueva

`e2e/volsurf1-shader-hf2.spec.ts` usa el Three.js instalado y el código de producción real del material en una página aislada. Comprueba que no hay errores de compilación y que se escriben píxeles de basalto de día, terreno oscuro de noche, lava emisiva en oscuridad y región excluida. Usa un fondo magenta de control. No requiere mutar partidas ni cargar una galaxia. Está pendiente de ejecución con las dependencias completas del proyecto y WebGL2 disponible. En el contenedor no están instalados Three.js, Angular ni Playwright de Node; el Chromium local no proporciona contexto WebGL2. La comprobación GLES anterior no sustituye esta prueba E2E.

## Archivos

- `src/app/presentation/infrastructure/surface-volcanism-material-volsurf1.ts`: único archivo de producción modificado.
- `scripts/audit-volsurf1.mjs`: añade dos comprobaciones sin eliminar las previas.
- `e2e/volsurf1-shader-hf2.spec.ts`: nuevo test de renderizado real.
- `docs/audits/VOLSURF1-HF2/informe.md`: este informe.

## Pendiente

Angular/Vitest, build completo, E2E y validación visual de Gliaroria b. No se declara resuelta la espectacularidad visual de VOLSURF hasta verificarla en la aplicación. Las costuras preexistentes pertenecen a la auditoría 39.9.
