# GENESIS COLSURF.6G — Auditoría del terreno planetario con repositorio completo

Fecha: 29 de noviembre de 2026.

## Causa raíz documentada

En COLSURF.6R1 la malla local planetaria seguía dependiendo de `nativeAligned`, que exigía intersecciones válidas en >92% de una rejilla cuadrada incluyendo puntos fuera del parche circular. Si no lo conseguía, se ocultaba el único relieve 3D y la inspección volvía a mostrar exclusivamente la esfera orbital texturizada. Además, el material anterior anulaba las variaciones de color de la malla (`vertexColors=false`).

La ficha planetaria sí contiene una fuente geográfica existente: `surfaceTexture.userData['genesisSolidSurfaceSourceVISSURF1']`, procedente del compositor semántico del planeta, que distingue agua, hielo, tierra y desierto y mantiene un atlas de nubes.

## Integración realizada

1. **Coherencia geográfica.** `colsurf6-geography.ts` consulta la misma máscara que se dibuja en órbita, usando coordenadas precisas del sitio de la colonia. Extrae clase de superficie, matiz del terreno, proximidad indicativa a una costa y opacidad de nube local. No modifica ciencia ni persistencia.
2. **Alturas 3D reales.** `colsurf6-heightfield.ts` genera un relieve no periódico evidente, mediante FBM multifrecuencia, deformación del dominio, crestas, lomas, pequeñas cuencas y caminos, con amplitud condicionada por llanura/altiplano/costa y por clase superficial.
3. **Malla nativa.** `colsurf6-native-patch.ts` crea una malla radial densa (20.016 triángulos), con raycasts doble cara para apoyar la geometría sobre el cuerpo real, adaptación del radio a la forma visible, altura y color reducidos progresivamente a cero en el borde, y normales orientadas al exterior. Se elimina la antigua exigencia del 92% de una rejilla cuadrada.
4. **Materiales.** El nuevo parche reutiliza el mapa y el shader del planeta, ahora con colores geológicos multiplicativos que no sustituyen la textura orbital. La microrugosidad ya existente sigue activa.
5. **Rocas y afloramientos.** Tres variantes geométricas instanciadas, tamaños y agrupamientos deterministas, y apoyo usando **la misma función de altura** que el terreno, no una esfera ideal distinta.
6. **Integración de edificios.** Un ajuste geométrico de nivelación alrededor de la colonia compensa que la esfera renderizada tenga menos polígonos que la esfera analítica utilizada para colocar los edificios.
7. **Caminos.** Zonas compactadas dentro de la propia altura y material; sin cintas transparentes adicionales.
8. **Cielo y nubes.** Se conservan el horizonte y la cámara aprobados. Las nubes se activan solo si la máscara del planeta permite una cobertura local; quedan lejos de los edificios, sin niebla que las vuelva marrones.
9. **Ciclo de vida.** Al cerrar el modal se restauran los materiales y se eliminan geometrías, instancias, texturas y uniformes de la inspección.

## Comprobación ejecutada

- `node scripts/auditar-genesis-colsurf-6g.spec.cjs` → 35/35 verificaciones (sintaxis y métricas de relieve).
- `node scripts/auditar-genesis-colsurf-3.spec.cjs` → 56/56.
- `node scripts/auditar-genesis-colsurf-4.spec.cjs` → 32/32.
- `node scripts/auditar-genesis-colsurf-6r1.spec.cjs` → 29/29 (contrato histórico migrado a la implementación actual).
- TypeScript estricto (`--strict`, `--noEmit`) → OK para módulos geológicos puros `colsurf3-colonial-geology.ts` y `colsurf6-heightfield.ts`.

## Métricas de una muestra real del generador

- Semilla 7812, radio 122 huellas, desierto genérico.
- Máximo local: 5,53 huellas de altura sobre el anfitrión.
- Más de 50 clases de altura a resolución 0,1 huellas en una rejilla de 61×61.
- Los caminos aparecen en muestras con máscara de compactación próxima a 1.
- `GENERAL`, `PLAIN` y `HIGHLAND` tienen amplitudes diferentes.

## Limitaciones y validación pendiente

- No se ha podido ejecutar `ng test`, `npm run test:architecture`, `npm run test:unit:coverage`, `npm run test:worker`, `npm run test:e2e:typecheck`, `npx ng build` o Playwright aquí, porque el ZIP excluye `node_modules` y el registro npm no es accesible en esta sesión. Las pruebas Vitest incluidas requieren el repositorio del usuario con sus dependencias instaladas.
- No hay captura WebGL validada de este parche. Un test textual y una muestra numérica de alturas no equivalen a ver la escena.
- La máscara orbital es un atlas de **presentación** de biomas y nubes, no un modelo físico de elevación global (DEM). Se garantiza la lectura de clase/color/nubes desde el atlas original, no una topografía punto a punto idéntica a cráteres orbitales que aún no se describen mediante un DEM compartido.
- La superficie lunar conserva su código anterior. COLSURF.6G se centra exclusivamente en planetas.

## Comprobación visual de aceptación

1. Abrir dos planetas de sistemas diferentes; verificar variación de crestas, lomas y roquedos, no solo color.
2. Inspeccionar un planeta desde varios ángulos: ninguna placa beige, ningún corte rectangular ni línea de z-fighting.
3. Revisar que el suelo bajo la colonia y las rocas comparte la misma cota.
4. Verificar horizonte atmosférico limpio sin bandas azules artificiales.
5. En los planetas con nube local en el atlas, comprobar su presencia en el cielo, lejos de los módulos.
6. Cerrar/reabrir una colonia; mismo paisaje (determinismo) y sin acumulación de objetos WebGL.
7. Comprobar que las tres posiciones/acciones de cámara aprobadas siguen intactas.
