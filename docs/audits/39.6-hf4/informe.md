# GENESIS 39.6-HF4 — Nieve de alta montaña y límite nival adaptativo

## Base y alcance
Reconstrucción de la base `genesis-39.6-BASE.zip` con los incrementales 39.6, HF1, HF2 y HF3 en ese orden. No se han sustituido los generadores científicos, la geología global, los modelos VIDA ni las mallas hidrológicas. La modificación de `colsurf6-native-patch.ts` se limita al atributo de elegibilidad nival y al material; no modifica las posiciones, índices, alturas, normales o UV del terreno.

## Modelo y consumo
- `environment-snow-hf4-396.ts`: índice continuo de acumulación potencial de nieve de agua, a partir de temperatura regional HF3, amplitud térmica cuando está resuelta, humedad potencial, presión y fracción molar de vapor modeladas, pendiente, aridez, irradiación y geotermia. No hay altura nival fija. La presión umbral es una aproximación conservadora de aptitud para precipitación, no una curva universal de equilibrio.
- Separación entre nieve atmosférica, escarcha de agua potencial en atmósfera tenue con vapor sobresaturado respecto al hielo y hielo superficial preexistente. En vacío no se infieren nuevos depósitos; composición exótica no resuelta tampoco autoriza nieve. No es un modelo de precipitaciones, espesor, transporte ni balance de masa.
- `regional-environment-396.ts` y `environment-map-396.ts`: muestreo compartido, clasificación de región nevada, capa de cobertura nival potencial de 256 × 128 y filas en castellano con índices en porcentaje. El mapa de nieve indica nieve atmosférica potencial; el hielo y la escarcha se consultan por separado. Sin nuevos organismos ni cambios a los catálogos VIDA.
- `environment-snow-raster-hf4-396.ts` y `environment-snow-material-hf4-396.ts`: campo esférico muestreado a 256 × 128; textura auxiliar monocanal de 512 × 256 con interpolación, continuidad de meridiano y convergencia polar. Se excluyen clases originales de agua, hielo y volcanismo y celdas que contienen tinta fluvial. El material conserva mapas originales, normales, rugosidad, iluminación, emisiones y hooks existentes. El mismo campo se consume desde la ficha y su terreno local; se compone una máscara adicional por vértice para terreno emergido, pendientes, cauces y áreas construidas. No se añade geometría ni partículas. La escena científica y el anfitrión visible desde una luna usan el adaptador de datos climáticos materiales y el mismo modelo, sin acceder a especies no confirmadas.
- Trabajo diferido en cola con cesiones al navegador y cancelación al desechar el material. Sin cálculo del clima por fotograma. La textura independiente se libera con el ciclo de vida de la escena. La cartografía detallada y la escena pueden usar distintos niveles de resolución del atlas: el contorno fino es aproximado y no se garantiza identidad píxel a píxel. Las cumbres menores que el muestreo pueden quedar subrepresentadas. En lunas, la escena únicamente usa las presiones independientes disponibles en su propio contexto; no fuerza una presión de escenario cuando no dispone de la resolución adicional de la ficha.

## Validación efectuada
- `NODE_PATH=$(npm root -g) node scripts/audit-environment-396.mjs /tmp/g396-original`: 167108 aserciones acumuladas correctas, 1151 adicionales respecto a la auditoría de HF3 con el nuevo catálogo de capas. Casos de altitud, agua, hielo, aridez, pendientes, geotermia, irradiación, presión desconocida, vacío, escarcha, cancelación, resolución real, orientación y coincidencia de muestras UV. También mantiene las comparaciones de geología planetaria y 256 puntos lunares contra la base inicial.
- `npm run test:architecture`: correcto (1450 archivos TypeScript de producción; se restauró la carpeta vacía observation en el entorno de extracción para el auditor existente, sin incluirla en el incremental).
- Dos archivos Vitest específicos añadidos; no ejecutados en Angular por falta de dependencias de proyecto. El intento de `tsc --noEmit -p tsconfig.app.json` no se completa con éxito debido a módulos ausentes (incluidos Angular, Three.js y tslib). `npm run test:worker` tampoco puede completarse por dependencias ausentes, entre ellas @noble/hashes. No se ha ejecutado el renderizador WebGL ni medido el rendimiento de la aplicación completa. La prueba matemática no equivale a aprobación visual o certificación de ausencia de regresiones.

## Comprobación visual recomendada
Mundo templado húmedo con relieve alto, mundo árido frío, regiones polares, luna sin atmósfera, luna con atmósfera físicamente modelada; comparar ficha, mapa, superficie y escena 3D tras completar la generación del campo. Revisar luces nocturnas, costas, ríos, infraestructura y continuidad al navegar.

## Archivos de entrega y hashes SHA-256 de origen
- `scripts/audit-environment-396.mjs`: b053abef63d869444c5d62c0757cb2e5dd3b2425470bd7783180e7a2212445f0
- `src/app/presentation/environment/environment-facts-396.ts`: 0a8c0580a770aef336233d832daa6a99c4bd89e88a5c15fb1c4ac8b46663de88
- `src/app/presentation/environment/environment-map-396.ts`: 9f4d3fafad5c0393a72e61c411fdbd554dc98e6d65975a796276e9a890fc4706
- `src/app/presentation/environment/environment-snow-hf4-396.spec.ts`: nuevo
- `src/app/presentation/environment/environment-snow-hf4-396.ts`: nuevo
- `src/app/presentation/environment/environment-snow-material-hf4-396.spec.ts`: nuevo
- `src/app/presentation/environment/environment-snow-material-hf4-396.ts`: nuevo
- `src/app/presentation/environment/environment-snow-raster-hf4-396.ts`: nuevo
- `src/app/presentation/environment/environment-world-396.ts`: 2728e3c3c6efd241f8e17a2d4690d83d3af9be3af30ea024efffa0f94a0dc60d
- `src/app/presentation/environment/regional-environment-396.ts`: 41fd2d27d4316e0d104e5490b1ec8938b6bd7028852b73638de3bf21930f9c5a
- `src/app/presentation/infrastructure/colsurf6-native-patch.ts`: 179367a097cc8081449d6c4e24b9094fd36450ff8002ae7dec84d199ba5b6a95
- `src/app/presentation/scientific/scientific-body-preview.ts`: b5911c57e68838e8f25c748a318fe35630951af2dab04ee6c8ca805bc8edb41c
- `src/app/presentation/scientific-body-preview/scientific-body-preview.html`: 158d93ed4d7232168c7a6e60bf7edd00c63f271934832ab0c8de17a0e339ec11
- `src/app/presentation/scientific-body-preview/scientific-body-preview.scss`: 61b4fabb61d96fa70d93b62d0f3e6b7a30962f60601c1c0e9a9329556463501d
- `src/app/presentation/scientific-body-preview/scientific-body-preview.ts`: 31a1d915f5453c4775716e3595dac0dbbdb8917aea01041c9f87e1234c1e48ff
- `src/app/presentation/system/system-scene-snapshot.ts`: da5a2825eb0943759f7f27b31882ecd94536521d1ca6ee8b4f557f50db43483d
- `src/app/presentation/system/system-scene.ts`: dc08bd2e0156e483da0e8acb2de94d4e8f70e3927ff5179e347f48795f48bac4
