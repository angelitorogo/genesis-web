# GENESIS 40.3-PERF.1 — Optimización de apertura del paisaje

## Base y alcance

Base reconstruida de FASE40-BASE, incrementales 40.1 y HF1–HF5R5, HF6 (ZIP corregido), HF6-HF1, 40.2, 40.2-HF1, ARCHFAST.4 y 40.3. Verificación SHA-256 de los 4.051 archivos de entrada (originales respaldados para los ocho archivos modificados): 0 discrepancias. La capa vacía `src/app/observation/` del ZIP base se restauró en el entorno de auditoría para la verificación arquitectónica. No hay migración, cambio de esquema, cambio de versión de indexación ni cambios en la simulación científica.

## Evidencia de partida

Coordenadas -17.3764/153.3073, dos aperturas del usuario: 18.6359 y 10.4502 s de CPU hasta el envío del fotograma. Terreno/agua/cielo: 2.4279 y 2.3517 s; infraestructura: 4.5259 y 6.1584 s; primer fotograma: 11.6743 y 1.9211 s. En ambos: 588.276 contactos, 503.880 fallos, 2.058.816 vértices de entrada y 469.189 de salida de carretera; `supportCache398:false`. No hay prueba que atribuya todo el retraso a 40.3 ni que separe compilación GPU y subida de buffers.

## Cambios realizados

- `surface-open-perf-403.ts`: caché temporal exacta de contactos con 32.768 posiciones, cuatro vías por cubeta y reemplazo local. No redondea coordenadas, diferencia consultas de banco/cimentación y conserva resultados nulos. Evita el vaciado global en mitad de la construcción. Comparación elemento a elemento de los datos que permiten retener carreteras, con copia de guardas, presupuesto compartido 39.8 y sin persistencia. La captura se interrumpe antes de copiar más de su presupuesto.
- `surface-river-performance-r11-hf1.ts`: indexación por identidades Float32 en tabla numérica, preserva el primer vértice original, orden, índices y emisión. No decima ni altera UV/materiales existentes.
- `surface-aerial-camera-39.ts`: índice espacial de malla con descartes por cota máxima de celda y de triángulo, y subdivisión de celdas más fina. Se mantienen los recortes y el algoritmo de intersección exacta. La ruta de triángulos extensos sigue disponible.
- `surface-aerial-envelope-three-39.ts`: transformación relativa en el ancestro común, con respaldo de matrices mundiales si no se puede resolver localmente; elimina la rotación común del cuerpo de las identidades de reutilización.
- `colsurf6-native-patch.ts`: muestreo escalar de altura baricéntrica con los mismos límites que COLSURF.6I, cálculo de normales solo para quien las necesita. Caché de soporte compatible con reapertura y cambios de rotación común; conserva escala y usa matrices mundiales para transformaciones no uniformes/manuales. Identifica datos finales de terreno y agua para la reutilización vial.
- `colvis3-native-terrain-t7i.ts`: utiliza altura escalar en las consultas de infraestructura; agrega identidad de las mallas de apoyo, sus transformaciones, visibilidad, corte nativo y buffers de posición/índices.
- `surface-settlement-render-39.ts`: conserva las rutas, soporte y correcciones geométricas de carreteras; retiene los datos CPU resultantes de pavimentos, puentes, pilares y estribos cuando son compatibles. Se recrean geometrías y atributos dinámicos propios de cada visor, con materiales y emisiones anteriores. No se retienen escenas ni recursos GPU liberados. Los edificios y demás elementos urbanos continúan construyéndose normalmente. Los fallos de guardas o de presupuesto siguen la construcción original. Los resultados estáticos retenidos se expulsan conforme al presupuesto 39.8.
- `scientific-body-preview.ts`: aprovecha el rayo radial que ya calcula la selección geográfica para guardar su anclaje (coordenadas normalizadas por la autoridad 39.1); si cambia la identidad geométrica, vuelve a resolverlo. Pasa el contrato de reutilización al consumidor de carreteras. Mantiene la precarga previa de atlas/materiales y el contexto gráfico actual; no traslada a la selección la construcción urbana completa. No cambia el orden de las actualizaciones astronómicas.
- `surface-perf1-timing-39.ts`: conserva GENESIS.39.5.PERF1.open y los tiempos anteriores; añade detalle del primer fotograma y contadores de recursos. No confunde el envío CPU o siguiente RAF con presentación efectiva GPU.

## Validación reproducible

- `node scripts/audit-surface-open-perf-403.cjs`: 12.616 comprobaciones. Ensayo sintético con 2.058.816 vértices de entrada, 469.189 de salida: igualdad exacta del resultado con la implementación de referencia basada en cadenas. Tiempo observado en una ejecución Node del contenedor: 2.330 ms referencia, 210 ms tabla numérica. No es el tiempo de apertura ni una garantía de latencia en navegador. Contactos, guardas exactas, memoria acotada, alturas y recortes por malla comprobados. El caso de alta dispersión de contactos del auditor provoca expulsiones (no se presenta como tasa de aciertos de una escena real).
- Contraste adicional contra el fichero original de `surface-aerial-camera-39.ts`: 105.800 triángulos sintéticos con corte nativo; 20.000 consultas de despeje y 2.000 consultas de altura: igualdad exacta. Medición puntual de despeje: 151 ms antes, 115 ms después (Node, no navegador).
- `surface-open-perf-403.spec.ts`: pruebas preparadas para Vitest de caché, transformación y consumidor real de carreteras con Three.js. Verifica reapertura, salida geométrica idéntica, buffers nocturnos independientes e invalidación por cambios. Pendientes de ejecución con dependencias instaladas.
- `npm run test:architecture`: correcto, seis capas y 1.518 archivos TS de producción. Tipado estricto aislado de núcleo, índice espacial, indexación y cronometraje: correcto.
- Auditores ejecutados y correctos: 39.8 (20 comprobaciones, Worker Node real), 39.9 (2.165.621), SkyModel 40.1 (53.545), 40.2 (11.006), 40.3 (3.546), planetshine HF5R5 (18.470), órbitas HF6 (96.120), HF14 (9.653), HF16 (2.449 + 737 + 3 contratos), RINGVIS (8.842), ORBVIS.3 (19.399), ARCHFAST.4 (9.287).
- `npm run test:worker` y `npm run test:e2e:typecheck` intentados: bloqueados por dependencias ausentes (@noble/hashes y tipos de Node, entre otras). No se ejecutaron Angular/Vitest completo, cobertura, build, Playwright ni WebGL. El usuario debe validar visualmente y medir el tiempo real.

## Métricas que se deben contrastar

En `counters.urban`: `roadCacheRetained403` indica que se retuvieron datos compatibles o ya estaban disponibles; `roadCacheHit403` indica que se reutilizó la geometría vial; `roadInputRebuilt403` mide los vértices de entrada realmente reconstruidos (cero en caso de acierto); `roadCacheLookupMs403`, `roadBuildMs403`, `roadMeshMs403`, `roadClearanceQueries403` y `contactCache403` explican el coste urbano. `roadInputVertices` y `roadOutputVertices` mantienen la complejidad geométrica lógica, incluso si se reutiliza el resultado. En `counters.terrain.supportCache398`, true indica reutilización de la cuadrícula de soporte, no de todo el terreno. `anchorCache403` indica anclaje disponible; `detailPhases403` distingue espera RAF, reloj, proyección, iluminación y eclipses, preparación restante y envío CPU al renderizador. `renderCpuSubmission` puede incluir compilación/transferencia, no mide presentación GPU.

Comparar las mismas coordenadas y el mismo cuerpo, tres o más aperturas, separando apertura fría de reapertura y el estado de indexación. Validar día/noche, carreteras y luces completas, puentes, agua, relieve, colonia, HF5R5, HF6, eclipses y sistemas múltiples. Repetir con otra región y otro mundo; comprobar que no se reutilizan datos incompatibles. Comprobar memoria tras ciclos de abrir/cerrar y expulsión.

## Límites / decisiones conservadoras

La intervención optimiza el soporte y la construcción vial, no retiene escenas completas, ni elimina toda la reconstrucción del terreno/edificios. La reutilización depende de que coincidan las guardas exactas y de que el presupuesto permita retener los datos. No se introducen nuevos Workers, compilación especulativa de shaders ni estados astronómicos cacheados entre muestras: se conserva la precarga anterior y se instrumenta el primer fotograma para medir estos costes sin riesgo de desincronización. No se ha certificado aún el objetivo de 3–5 s en frío o 1–2 s al reabrir. Se requiere medición real, Angular y validación visual antes del cierre de PERF.1. No se han modificado los algoritmos HF5R5/HF6, HF14/HF16, SkyModel, RINGVIS, ORBVIS, ARCHFAST ni los índices científicos.

## Archivos

Ocho archivos de producción modificados enumerados arriba, más el nuevo núcleo de caché (incluido en esa descripción), la prueba `surface-open-perf-403.spec.ts`, el auditor `scripts/audit-surface-open-perf-403.cjs` y este informe: 12 archivos en total (8 modificados y 4 nuevos).
