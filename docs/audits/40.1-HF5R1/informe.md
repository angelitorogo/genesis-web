# GENESIS 40.1-HF5R1 — Reconciliación cromática de la iluminación reflejada

Base: FASE40 + 40.1 + HF1–HF5. El usuario observa un anfitrión rojizo con terreno nocturno verdoso; la intensidad de HF5 debe conservarse.

## Diagnóstico de código

- `updateColonyMoonProjectionN2` emplea `planet.baseColorHex` y una mezcla de coberturas para construir el proxy físico HF11R4. En particular, GASVIS puede utilizar una paleta del atlas distinta del color base. Este proxy se conserva para el presupuesto físico y visual; no debe sustituirse su potencia por la de una textura.
- `createColonyHostVisualHF11` dispone del atlas sRGB de la malla visible; se toma una muestra fija de 24×12 texeles como máximo, en RGB lineal, con orientación UV y ponderación de área. Se construye una vez por malla y no se regenera al cambiar el LOD. No se crean texturas ni se lee la GPU. Se pondera la cara visible e iluminada con las direcciones en el marco del anfitrión y las potencias estelares efectivas de HF4/HF11R5. Es una reconstrucción cromática del atlas base (no espectro observado ni captura del disco compuesto con nubes, halo y atmósfera).
- El resultado colorea las dos luces reflejadas existentes (direccional y hemisferio) sin cambiar sus intensidades, preservando la luminancia RGB lineal de referencia sobre un material neutro. Los canales se limitan a 3 en RGB lineal HDR mediante mezcla con gris de igual luminancia si es imprescindible. El material de rocas y vegetación sigue utilizando su respuesta PBR habitual. Si no se dispone del atlas, se conserva la referencia anterior.
- HF5 aplicaba `diffuseColor.rgb * color` en el terreno. Esa multiplicación podía imponer el color del suelo a la luz recuperada. HF5R1 utiliza una mezcla cromática dependiente de la saturación del anfitrión, conserva la luminancia de la textura y de la contribución original de HF5 en RGB lineal, y modifica exclusivamente ese término. Se mantienen constantes, máscaras, normales, visibilidad, límites y ganancias HF5. El terreno negro permanece negro. No se modifica la luz artificial, orbital ni directa. El aspecto final tras PBR, exposición y tone mapping puede variar según material; no se garantiza igualdad exacta de brillo de la imagen completa.
- No se cambia `referenceReflectionHF4`, `effectiveReflectionHF4`, el radio angular físico, fases, eclipses, horizonte, reloj, generadores, CT-0, VIDA, NAMEGEN, ARCHFAST, esquema o índices de IndexedDB. No se cambia el atlas o el aspecto del anfitrión. La transición de ganancia de HF5 es la misma; el muestreo angular tiene ponderaciones continuas y el creciente fino se regulariza hacia la media del atlas.

## Validación efectuada

- `node scripts/audit-host-reflection-chroma-hf5r1.cjs`: 12.059 comprobaciones numéricas y de integración estática. Caso rojo sobre suelo verde; colores variados; preservación de luminancia; 32 atlas GASVIS; hemisferios; flipY; transiciones; mezcla estelar; cero flujo; no mutación física.
- `node scripts/audit-host-night-fill-hf5.cjs`: 281.984 comprobaciones. Se adapta exclusivamente su marcador textual al nuevo término GLSL, manteniendo las comprobaciones de ganancia.
- `node scripts/auditar-genesis-colsurf-n2-hf11r5.spec.cjs`: 399.524.
- `node scripts/auditar-genesis-colsurf-n2-hf14.spec.cjs`: 9.653.
- `node scripts/auditar-genesis-colsurf-n2-hf12.spec.cjs`: 29.331.
- `node scripts/auditar-genesis-colsurf-n2-hf15.spec.cjs`: 41.628.
- `node scripts/audit-ringvis1-hf4.mjs`: 8.842.
- `node scripts/audit-sky-401.cjs`: 53.545.
- `node scripts/verify-architecture.mjs`: 1.509 archivos TS de producción, 6 capas.
- Tipado estricto aislado del núcleo cromático: superado.
- Chromium WebGL aislado: no ejecutable, error EGL_NOT_INITIALIZED durante inicialización de GPU. No certifica compilación GLSL ni el aspecto visual completo. Angular/Vitest y build/E2E pendientes por ausencia de dependencias del proyecto.

## Validación del usuario

Volver a la misma posición lunar de la captura. Verificar que la dominante reflejada cambia de verde a rojo sin aumentar la iluminación nocturna; observar también otros anfitriones azules, verdes y neutros, entrada/salida de horizonte, eclipses, luces urbanas, vista aérea y 360°. La luminancia del término HF5 y las ganancias de todas las luces se conservan; no debe forzarse una intensidad mayor si el resultado cromático ya es legible.
