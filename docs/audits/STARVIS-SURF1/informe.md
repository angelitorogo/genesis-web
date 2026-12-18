# GENESIS STARVIS.SURF.1 — Reconciliación del halo y los destellos estelares desde superficies

## Base y alcance
Sobre VOLSURF.1-HF3 y las correcciones RINGVIS.1-HF4R1. Se comprobó que el archivo de integración `colsurf-n1-local-night.ts` anterior coincide byte a byte con la última entrega RINGVIS.1-HF4R1-HF2 que lo modificó. No se toca el renderizador orbital, la física, el material volcánico ni los cálculos de iluminación.

## Diagnóstico
HF13 limitaba las tres envolventes ópticas con el mismo presupuesto de pantalla, con un mínimo de 1,35 diámetros del disco. Para discos grandes, la región de alfa útil de la textura de difracción y la caída exponencial del halo quedaban demasiado concentradas dentro del disco. La escena orbital no aplica este mismo límite: usa un faldón óptico mínimo relacionado con el radio y gradientes de corona y bloom diferentes. No se ha reproducido la estrella concreta de Gliaroria en WebGL.

## Cambios
- El presupuesto de pantalla se conserva como límite cuando cabe el faldón óptico; los mínimos por capa se calculan respecto al diámetro **renderizado**, no al radio científico. En estrellas ordinarias: 2,4 diámetros (halo interior), 3,8 (exterior), 4,8 (difracción); en enanas marrones: 1,8 / 2,8 / 3,2; en gigantes evolucionadas: 2,8 / 4,2 / 4,8. La opacidad, familias, transmisión atmosférica, eclipse y horizonte conservan sus fórmulas.
- `sunTexture(true)` usa las mismas paradas radiales de alfa de la corona amplia orbital (0:0,70; 0,16:0,36; 0,40:0,12; 0,72:0,025; 1:0), interpoladas en el atlas existente. El disco, los colores y la textura de difracción se conservan. Es una reconciliación de perfiles, no un renderizador estelar único.
- No se cambia la posición, el radio, la luz, el orden de composición, los materiales aditivos, la oclusión por geometría ni los recursos existentes.
- Se actualiza el límite de tamaño del auditor HF13 porque el requisito anterior causaba la compresión; no se eliminan comprobaciones de transmisión, horizonte, eclipse ni integración. Se añade una prueba Vitest de una estrella grande, alfa exterior real, zoom y recuperación del eclipse.

## Validación efectuada
- HF13: 38.932 comprobaciones, incluyendo 20 combinaciones de tamaño y familia que muestrean las texturas reales del halo y de difracción (CPU, dobles mínimos de DataTexture). Compilación TypeScript estricta del núcleo HF13 efectuada por el auditor. Caso comparativo: suma alfa ponderada del halo a 1,15 radios del disco, antes 0,0558 y después 0,1518. No son luminancia ni píxeles finales de GPU.
- HF15R1: 2.136 comprobaciones; HF16R2: 1.856; HF14: 9.653; HF16: 2.449 más 737 de DYSON.6-HF15 y 3 contratos; STARVIS.2R5k: 13; RINGVIS.1-HF4/HF4R1: 8.842; VOLSURF.1-HF3: 14.427. Auditores ejecutados en Node.
- Pendiente: Angular/Vitest real, build, E2E, visualización del sistema Gliaroria y rendimiento GPU. No se han añadido pases ni texturas, pero las envolventes más amplias pueden cubrir más fragmentos. La apariencia superficial sigue condicionada por atmósfera, tamaño angular y renderizador de sprites, por lo que no se garantiza igualdad exacta de color y píxeles con la escena orbital.
