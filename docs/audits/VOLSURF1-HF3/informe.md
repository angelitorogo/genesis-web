# GENESIS VOLSURF.1-HF3 — Emisión nocturna orbital de volcanismo activo

## Causa y alcance

El mapa emisivo de D.4c se sumaba a `outgoingLight` en el material estándar antes de que `patchSystemSceneDayNightFragmentShaderV1` multiplicase toda la radiancia por la máscara estelar. En noche profunda, el producto es cero incluso si existe emisión de lava. La textura antigua tampoco reproducía el campo térmico local de HF2.

La corrección se integra en `createSystemScenePlanetAppearanceV1`, común a ficha, escena científica y planeta anfitrión renderizado desde la luna. Se transmite al constructor de ficha el radio científico real para reconstruir el mismo perfil geológico. La radiancia térmica se suma **después** de día/noche, las luces urbanas y el tratamiento R8, antes de tone mapping. No se asigna a la vez como `emissiveMap` estándar; el relleno óptico para compactos conserva su contrato independiente. La emisión es visible aun sin luz estelar. El multiplicador visual es 1 en oscuridad y se reduce progresivamente hasta 0,18 de día. No se cambia la iluminación del terreno, las sombras ni la física de los eclipses.

## Cartografía térmica

- Atlas fijo de 256 × 128, RGBA8 lineal, 128 KiB sin mipmaps, alojado en el recurso emisivo existente y liberado con su lease. El muestreo se realiza una vez por creación del recurso; no se recalcula por fotograma ni zoom.
- Autoridad: clase 6 y actividad > 0,58, con las exclusiones de hielo, agua y vegetación del modelo VOLSURF.1. Se usa el atlas HD ya disponible en ficha y el canónico en escena inicial, respetando `flipY` y la costura longitudinal.
- Cuatro muestras estratificadas por texel, en kilómetros corporales, con semilla, pendiente y focos del perfil local; contraparte CPU de los campos de flujo, fisuras y radiancia del shader HF2. Se mantiene la resolución inicial del globo. No se modifica la generación geológica o el material local.
- El mapa orbital es una aproximación de radiancia agregada a escala de planeta, no una proyección exacta de cada metro de lava. El GLSL local tiene antialias por derivadas, las implementaciones GPU pueden diferir en precisión y la cartografía orbital no representa exclusiones de escala subtexel (p. ej. carreteras o márgenes de ríos). La máscara HD puede delimitar más finamente una provincia que la base; no se promete igualdad byte a byte entre ambos mapas. En visualizaciones antiguas sin radio científico se conserva el mapa emisivo heredado con su intensidad y se corrige igualmente su composición nocturna.
- Ganancia de presentación nocturna 1,35 sobre radiancia integrada, acotada al mapa térmico. No hay capas flotantes, nuevas luces, bloom global ni simulación fluida.

## Verificación realizada

- `audit-volsurf1-hf3.mjs`: 14.427 comprobaciones; atlas de prueba generado por producción: 4.758 texels emisivos base, 4.624 con autoridad HD. Pico rojo lineal 210/255 en ambos. Ensayos aislados de construcción CPU observados entre 128 y 200 ms por atlas activo, en Node. Se sustituye el recurso emisivo anterior; no se ha medido el incremento neto de tiempos de apertura de GENESIS ni FPS.
- `audit-volsurf1.mjs`: 94.120 comprobaciones, incluida paridad del Worker del mapa ambiental.
- `audit-volsurf1-hf1.mjs`: 67.599 comprobaciones.
- `audit-surface-rim-hf9.mjs`: 123.470 comprobaciones.
- `audit-surface-398.mjs`: 20 comprobaciones; Worker de Node.
- `audit-environment-396.mjs`: 232.055 comprobaciones finales.
- `audit-ringvis1-hf4.mjs`: 8.842 comprobaciones.
- Auditoría de arquitectura: superada, 1.476 archivos de producción.
- TypeScript estricto del módulo matemático y transpilación de los archivos TypeScript de entrega. No se dispone de node_modules del proyecto.
- Ensayo GLSL aislado del hook nuevo en OpenGL ES 3.2 (Mesa llvmpipe): vertex y fragment compilados, programa enlazado y cuatro muestras RGBA leídas: frío nocturno [0,0,0,255], caliente nocturno [255,80,6,255], caliente diurno [58,14,1,255], retorno nocturno [255,80,6,255]. El armazón GLSL usa la máscara diurna representativa, no el renderizador Three.js completo.
- Nuevos tests de Vitest: campo orbital, orden del shader real día/noche y constructor compartido con liberación del recurso. Nuevo E2E con Three.js y WebGL para verificar compilación y emisión independiente. Pendientes de ejecución en el entorno instalado del proyecto, igual que build y batería Angular completa.

## Archivos

Producción: `surface-volcanism-orbital-volsurf1-hf3.ts`, `surface-volcanism-orbital-material-hf3.ts`, `system-scene.ts`, `scientific-body-preview.ts`.
Pruebas: `surface-volcanism-orbital-volsurf1-hf3.spec.ts`, `system-scene-volsurf1-hf3.spec.ts`, `e2e/volsurf1-orbital-hf3.spec.ts`, `scripts/audit-volsurf1-hf3.mjs`.

Validación visual pendiente: volver a Gliaroria b, verificar emisiones en cara nocturna y modo nocturno, ausencia de emisión en terreno frío, alineación regional al rotar y comprobar escena científica. HF2 local y otros sistemas quedan sin modificar.
