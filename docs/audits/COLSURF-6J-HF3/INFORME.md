# GENESIS COLSURF.6J-HF3 — Proximidad estricta y exclusión de nubes lejanas

## Incidencia

Con HF2 aparecieron por fin nubes en la superficie de una colonia situada junto a un sistema nuboso, pero también aparecían en otra colonia cuyas nubes orbitales están lejos. No era una regresión de renderizado, sino de decisión de proximidad.

## Causa

1. HF1/HF2 clasificaban como cercanas muestras orbitales a una distancia angular de hasta **0,61 rad (35°)** de la colonia. Este radio era excesivo para el encuadre superficial aprobado y englobaba nubes lejanas que podían verse sobre el hemisferio del planeta.
2. Si no se obtenía una clasificación local del atlas, una cobertura global de nubes superior a 0,40 seguía pudiendo generar bancos en el horizonte de cualquier colonia, sin evidencia de proximidad.

## Solución

- Escaneo regional con anillos de resolución adaptativa, limitando el área válida para generar nubes a **0,30 rad (17,2°)**.
- Un anillo de control exterior de 0,38 rad solo entra en el promedio de diagnóstico y no autoriza renderizado.
- Umbral mínimo de opacidad orbital 0,36 y al menos dos muestras válidas para descartar falsos picos aislados.
- Categorías `UNDER_CLOUDS`, `CLOUD_ADJACENT`, `NEAR_CLOUDS` y `CLEAR` mantenidas, con proximidades redefinidas.
- Si la clase es `CLEAR`, no se generan nubes independientemente de la cobertura global del planeta.
- Si la clase falta (atlas local no disponible), no se generan bancos artificiales por la cobertura global. Esta ausencia de datos es deliberadamente conservadora.
- Se mantiene sin modificaciones `colsurf6HorizonCloudLayoutHF2`: las nubes que sí son cercanas conservan su posición, forma y estabilidad de HF2.
- No se modifican la cámara, el relieve, las rocas, edificios ni atmósfera.

## Casos numéricos aislados

- Cobertura centrada: `UNDER_CLOUDS`, 16 bancos.
- Nube realmente contigua: `CLOUD_ADJACENT`.
- Nube próxima (aprox. 0,2 rad): `NEAR_CLOUDS`, 8 bancos.
- Nube a aprox. 0,41 rad que HF1/HF2 aceptaban: `CLEAR`, ningún banco.
- Nube en hemisferio lejano: `CLEAR`.
- Cobertura global 98 % sin señal local: ningún banco.
- Sin atmósfera y lunas: ningún banco.

## Validación

- Auditorías aisladas COLSURF.3, COLSURF.4, 6R1, 6G, 6H, 6I, 6J-HF1, 6J-HF2 y 6J-HF3: correctas.
- Test geométrico de HF3: 24/24 comprobaciones, con ejecución de clasificación transpilada y sustituto geométrico básico de Three.js.
- Comprobación estricta TypeScript de módulo y contrato ambiental utilizando declaraciones de apoyo: correcta.
- Arquitectura del repositorio: 6 capas, correcta.

**Pendiente:** Angular, Vitest real con Three.js, Playwright y WebGL visual. El archivo de proyecto facilitado no contiene `node_modules`, y las pruebas con el sustituto de Three.js no certifican la escena completa.
