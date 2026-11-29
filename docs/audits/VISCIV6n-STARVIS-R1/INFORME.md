# GENESIS VISCIV.6n–STARVIS.R1 — Contrato de composición GLSL

## Diagnóstico reproducido

En las fichas planetarias de Shavum d y Jathion e la interfaz científica se cargaba, pero el visor Three.js quedaba negro. La consola comunicaba:

`RangeError: VISCIV.6n requires the GENESIS 25.6 day/night shader with stellar weights.`

La cadena de integración era:

1. `createSystemScenePlanetAppearanceV1` instala el shader día/noche de `system-scene-atmosphere-material.ts`.
2. En planetas con civilizaciones muy avanzadas y anillos artificiales, `installOrbitalSurfaceShadowVISCIV6n` añade otro `onBeforeCompile` para las sombras de esos anillos.
3. STARVIS.2R3 había actualizado el factor final de luz de `genesisNightVisibility * genesisNightTint` a `genesisNightVisibility * genesisNightTint * genesisStellarTint`.
4. VISCIV.6n mantenía una búsqueda exacta únicamente de la instrucción antigua. El preprocesamiento lanzaba `RangeError`, abortando la vista 3D.

No hay evidencia de corrupción de los planetas, de pérdida de civilizaciones ni de fallos de persistencia: el error se produce en el contrato entre shaders al dibujar la ficha.

## Corrección mínima

- Seleccionar explícitamente el marcador de color **actual** o el marcador **anterior** antes de insertar las sombras de los anillos.
- Mantener la validación estricta del shader: si falta una base 25.6 válida, sigue fallando explícitamente.
- Mantener el orden: día/noche y tinte estelar → sombras de estructuras orbitales → adición de emisión urbana.
- Nueva clave de caché `GENESIS-VISCIV-6n-RING-SHADOW-STARVIS-R1` para invalidar shaders previos.
- Ampliar Vitest con casos para los dos marcadores y la continuidad de las luces de civilización.

## Alcance, compatibilidad y riesgos

- Solo se modifica la composición GLSL de VISCIV.6n.
- No se modifican el motor científico, bases persistidas, niveles de conocimiento ni estructuras/colonias de VERY_ADVANCED.
- No se modifica la representación de estrellas/compactos aprobada en STARVIS.2R5i.
- Las sombras artificiales y las luces nocturnas mantienen sus intensidades y geometrías.
- Los shaders tienen que validarse visualmente en WebGL2, porque la copia de trabajo no incluye `node_modules` ni navegador de pruebas.

## Validación local efectuada

- Auditor ejecutable de compatibilidad VISCIV.6n–STARVIS.R1: **14 comprobaciones correctas**.
- VISCIV.6n: auditor de 4096 casos geométricos correcto.
- VISCIV.6n.a: auditor correcto.
- VISCIV.6n.b: auditor de 4096 fases correcto.
- VISCIV.6o: auditor de 4096 orientaciones correcto.
- Las pruebas Angular/Vitest, el build y WebGL2 quedan pendientes en el repositorio del usuario.
