# GENESIS 40.1-HF5 — Relleno nocturno del anfitrión

Base: genesis-FASE40-BASE.zip + 40.1 + HF1 + HF2 + HF3 + HF4.

## Hallazgo y alcance

El planetshine HF11R4/R5 ya calcula una aproximación Lambert del flujo reflejado, con radio angular físico, fase, albedo, cromaticidad y horizonte. RINGVIS.1-HF4 conserva además una versión efectiva tras las ocultaciones visuales. El terreno nativo utiliza materiales PBR lunares y, en rutas con máscaras heredadas, estas pueden atenuar la contribución indirecta. Una cara del anfitrión aparentemente grande no demuestra por sí sola que exista flujo físico sobre el terreno, porque el cielo usa tamaños ópticos ampliados.

HF5 añade un refuerzo **de presentación** sobre el terreno lunar, independiente de la luz directa y del relleno orbital. No modifica el flujo físico ni las dos luces originales de planetshine. La contribución utiliza el estado efectivo, su color lineal, la dirección del anfitrión (o el centro de su casquete expuesto) y el estado nocturno existente. Si hay horizonte topográfico, se limita adicionalmente por la fracción del disco físico disponible. Nunca usa el radio óptico ampliado como fuente luminosa. Es cero sin reflexión efectiva, sin exposición física, en el día o con el anfitrión bajo el horizonte físico.

El shader local aplica una ganancia cromática tenue después de las máscaras de iluminación heredadas, sobre el albedo y las normales del terreno. El presupuesto adicional está limitado a 0,045 en espacio lineal (ganancia de presentación, no 4,5 % de una irradiación física). Las rutas PBR estándar reciben solo un refuerzo pequeño; las rutas con máscaras pueden recuperar una fracción mayor. Se mantiene la composición de niebla y tonemapping. No añade luces Three.js, texturas, geometrías, consultas a IndexedDB ni escrituras científicas. El parche se activa únicamente en superficies lunares; no cambia el material de la ficha orbital. Los uniformes se reinician en cada actualización y pertenecen a la instancia del visor.

No cambia: geometría orbital, eclipses HF14/HF16, transmisión anular, fases, reloj, exposición estelar, planetshine canónico/efectivo, iluminación artificial HF10, HF4b orbital, cielo de vacío, SkyModel, VIDA, CT-0, NAMEGEN, ARCHFAST.

## Validación efectivamente ejecutada

- `node scripts/audit-host-night-fill-hf5.cjs`: 281.984 comprobaciones de CPU y contratos de integración estática.
- `tsc --strict --noEmit --target es2022 --module commonjs src/app/presentation/infrastructure/host-night-fill-hf5.ts`: sin errores (núcleo puro aislado).
- `node scripts/auditar-genesis-colsurf-n2-hf11r5.spec.cjs`: 399.524 comprobaciones.
- `node scripts/auditar-genesis-colsurf-n2-hf14.spec.cjs`: 9.653 comprobaciones.
- `node scripts/auditar-genesis-colsurf-n2-hf12.spec.cjs`: 29.331 comprobaciones.
- `node scripts/audit-ringvis1-hf4.mjs`: 8.842 comprobaciones.
- `node scripts/auditar-genesis-colsurf-n2-hf15.spec.cjs`: 41.628 comprobaciones.
- `node scripts/auditar-genesis-colsurf-n2-hf16.spec.cjs`: 2.449 + 737 + 3 comprobaciones.
- `node scripts/audit-sky-401.cjs`: 53.545 comprobaciones.
- `node scripts/verify-architecture.mjs`: 1.508 archivos TS de producción; 6 capas verificadas.
- Transpilación de los siete archivos TS del parche incluida en el nuevo auditor.

Se incluyen cinco nuevos casos de Vitest: tres unitarios y dos de integración (cielo lunar y terreno nativo). Se actualiza la aserción de clave de programa del material para incluir el nuevo parche GLSL. Las pruebas de Angular/Vitest, compilación GLSL real y Playwright no se ejecutaron por falta de dependencias del proyecto en el entorno. No se dispone de los datos astronómicos exactos de la captura del usuario y no se ha verificado su reproducción gráfica.

## Validación visual prioritaria

Repetir la escena nocturna de referencia. El relieve debe adquirir un tono tenue del anfitrión cuando la reflexión física efectiva sea positiva, manteniendo el fondo oscuro. Comparar un anfitrión rojizo, azulado, una fase nueva, una ocultación total, el amanecer y una noche sin anfitrión. Comprobar vista aérea y 360°, y colonias con luces artificiales. Si la única parte visible del planeta corresponde a magnificación óptica de un disco físicamente oculto, no se genera luz: es una reconciliación de escala óptica pendiente de las subfases 40.2/40.3, no una justificación para introducir flujo ficticio.
