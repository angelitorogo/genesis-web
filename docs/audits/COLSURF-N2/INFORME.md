# Auditoría GENESIS COLSURF.N2

## Contrato
- Dos modos mutuamente excluyentes: `ORBIT` (encuadre original) y `FREE` (observación desde suelo).
- Orientación libre sin trasladar la cámara de la posición geológica validada.
- Posición anclada al sitio, actualizada cada fotograma tras el spin planetario, sin tocar el reloj de N1R5.
- 360° horizontal, inclinación prácticamente vertical con protección numérica ante `lookAt` singular.
- Modo libre solo si existe muestra de altura confiable; cota = `max(terreno local renderizado, globo nativo) + 1,85 × footprint`.
- Retorno explícito a modo orbital y limpieza al cerrar la inspección.

## Pruebas locales
- `scripts/auditar-genesis-colsurf-n2.spec.cjs`: 27/27 contratos correctos.
- `scripts/verify-architecture.mjs`: PASS, 6 capas, 1322 archivos TS de producción.
- Auditorías antiguas COLSURF.3/.4/.6R1/.6G/.6H/.6I/.6J-HF1–HF4R1: correctas.
- Auditorías anteriores N1–N1R5: correctas.
- TypeScript: parseo/transpilación sintáctica de los 4 archivos TS afectados, sin diagnósticos.

## Pendiente en repositorio completo
- Vitest y Angular compile, tests amplios y E2E.
- Verificación WebGL en planeta y luna con superficies rugosas: visión hacia el cenit, dirección contraria, nadir y rotación N1R5.

## Riesgos vigilados
- No usar `camera.lookAt()` con vector exactamente coincidente con `camera.up` (singularidad). Se limita a ±(π/2 − 0,0001).
- No mover la cámara por debajo del heightfield real.
- No alterar `COLVIS3_MAX_INSPECTION_ZOOM_T7E`, ni `colvis3ColonyOpticalFramingT7m`.
