# GENESIS 39.6-HF9 — Eliminación de costuras visibles del parche detallado superficial

## Base y alcance
Base 39.6 original más las entregas 39.6, HF1 a HF8 y HF8-HF1 en orden. Se conserva el corte nativo 39.2-HF3 (círculo inscrito en el perímetro real). Las capturas de Xephus A-3 son compatibles con una abertura por diferencia de cotas entre el globo facetado y el borde de la malla local; no se ha reproducido la captura en WebGL.

## Solución
- El parche expone el índice del primer vértice del último anillo, antes de los vértices añadidos por el refinamiento de ríos. No modifica sus posiciones, índices, alturas, materiales o funciones de contacto.
- Sellado óptico separado y dependiente del propio parche: los vértices superiores originales son copias exactas del contorno real, incluida la unión del último sector con el primero. Se examinan los triángulos del globo en el mismo sistema local del recorte, con el índice espacial existente. El suelo inferior de cada segmento se calcula mediante recorte exacto de la proyección de las caras nativas contra la cuerda del borde; incluye cambios de faceta entre vértices. Cuando el globo sobresale se añaden empalmes hacia arriba que siguen su envolvente real, no una cota inventada.
- Se conserva el material final del terreno mediante una copia independiente, con los mismos atributos de albedo, UV, color, nieve, playa, profundidad del lecho y normales del borde. Solo el sellado usa ambas caras con la orientación de la normal hacia el exterior, sin mapas de microrelieve propios del terreno vertical. No se modifica la iluminación, la niebla ni la profundidad de los materiales originales. Sin nuevos focos o sombras proyectadas.
- Un único objeto óptico, creado una vez al abrir la superficie y eliminado con sus recursos al cerrarla. No participa en rayos de contacto, clasificación del agua, relieve, envolvente de cámara ni perfiles de horizonte; sin recalcular por fotograma, zoom o reloj.
- Si faltan caras nativas suficientes, la parte inferior se prolonga conservadoramente hacia el centro del recorte y se registra el número de aristas sin apoyo; no se inventa una cota superior. El cierre completo de una malla nativa que ya tuviera huecos no se garantiza.

## Validación efectuada
- Auditor geométrico portátil: 123.470 comprobaciones; 2.520 cuerdas de cuatro globos facetados (regular, achatado, irregular y diferentes escalas); 8.805 puntos con parche elevado y 8.826 con globo elevado. Sin huecos en los puntos muestreados, sin mutaciones de los datos originales. No es una prueba de píxeles ni una ejecución WebGL.
- Auditor ambiental existente: 232.054 comprobaciones acumuladas, sin cambios en dicho auditor. Comparación lunar contra la base original incluida.
- Arquitectura: correcta (1.455 archivos TypeScript de producción; 1.397 archivos de pruebas excluidos de reglas de producción).
- TypeScript estricto del núcleo geométrico y su índice espacial: correcto. Transpilación sintáctica de los seis archivos TypeScript de la entrega: correcta.
- Comparación con HF8 de todos los archivos de src existentes: solo difieren los dos puntos de integración previstos y el test de nieve corregido en HF8-HF1 (este último NO se vuelve a distribuir).
- Tests Vitest nuevos incluidos: uno del núcleo y otro de integración con Three.js. No se han ejecutado aquí por ausencia de las dependencias Angular/Three/Vitest de la versión del proyecto. Build completo, shaders en GPU, rendimiento real y comprobación visual en Xephus A-3 quedan pendientes. No se garantiza que esta sea la única causa de las cuñas de las capturas.

## Archivos
- `src/app/presentation/infrastructure/colsurf6-native-patch.ts`
- `src/app/presentation/infrastructure/colvis3-native-terrain-t7i.ts`
- `src/app/presentation/infrastructure/surface-rim-seal-hf9-396.ts`
- `src/app/presentation/infrastructure/surface-rim-seal-three-hf9-396.ts`
- `src/app/presentation/infrastructure/surface-rim-seal-hf9-396.spec.ts`
- `src/app/presentation/infrastructure/surface-rim-seal-three-hf9-396.spec.ts`
- `scripts/audit-surface-rim-hf9.mjs`

## SHA-256 de los dos archivos originales (HF8) y resultantes

- `src/app/presentation/infrastructure/colsurf6-native-patch.ts`
  - Antes: `abf350a3400579646b86e81b2b1b221f606ef998f355f96070f39364e94d26ed`
  - Después: `5ce44048fc9eb209023f04b3841a3d00b01faabf53fcdac0899a8bbba19b74c9`
- `src/app/presentation/infrastructure/colvis3-native-terrain-t7i.ts`
  - Antes: `404c2e296a91cd5aa549d773dd58172848ef1ed9153abc2aedca7ccd31894dc3`
  - Después: `68cc14c378fbd5164fef41753b3337190aea7e14f742cf0611cee961afa084a0`
