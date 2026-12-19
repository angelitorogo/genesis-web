# ARCHFAST.3 — Informe de implementación y límites de certificación

Base de trabajo: reconstrucción de GENESIS hasta ARCHFAST.2-HF1. Entrega incremental candidata a integración. No se altera el ámbito científico del Archivo, la versión científica 18, las semillas, el esquema IndexedDB v6 ni el formato de checkpoints de ARCHFAST.2.

## Cambios realizados

- Lectura interna masiva de 1.200 elementos, compatible con páginas persistentes de 100; fallback de 100 para checkpoints antiguos no alineados. La paginación visual mantiene 25/50/100.
- Bypass de la caché CAT1 de páginas visuales para el escaneo del Archivo; se reutilizan conocimiento y proyecciones por ámbito/revisión. Preferencia por trabajos manuales de la misma galaxia caliente, respetando ordenaciones urgentes y pausa.
- Extracción de los proyectores canónicos de planetas/lunas y cuerpos menores a módulos puros y pool de Workers por grupos de 16 sistemas. Merge determinista y restauración de localizadores tipados; fallback canónico si el Worker falla o no está disponible. Sin escritura directa desde los Workers del nuevo pool.
- Modos persistentes: segundo plano (1 Worker), equilibrado (hasta 3), máximo rendimiento (hasta 6), reducidos por núcleos y memoria declarada. Aplicación a nuevos catálogos fríos; no cancela un cálculo en curso. El modo no limita otros Workers preexistentes ni garantiza porcentajes de CPU.
- Reutilización de proyección conjunta planetas/lunas y de las cuatro familias de menores, lectura compartida para ordenaciones, validación VIDA.9 mediante bulkGet de hasta 128 claves solicitadas por lote.
- Cuando solo cambia la revisión VIDA.9 de un fragmento planetario/lunar completo y coincide la revisión científica/descubrimientos, conserva filas y ordenaciones no biológicas completas; invalida las claves biológicas o incompletas afectadas. No se altera VIDA.9 persistido.
- Publicación base con diferencias por ID cuando hay propietario y fragmento anterior; lotes de escritura de 500/1.000/2.000 filas según volumen. Publicación atómica y comprobación de propiedad conservadas.
- Velocidad aproximada de páginas/objetos y ETA del fragmento actual después de muestras válidas, sin inventar tiempo global. Conservación de plan persistente, pausa y reanudación, checkpoints y protección multi-pestaña de ARCHFAST.2.

## Validación efectivamente ejecutada

| Prueba | Resultado |
| --- | --- |
| `node scripts/audit-archfast3.cjs` con TypeScript global | 4.621 comprobaciones puras correctas |
| `node scripts/audit-archfast2.cjs` con TypeScript global | 10.006 comprobaciones puras correctas |
| `node scripts/verify-architecture.mjs` | 1.503 archivos de producción, 6 capas, superado |
| Transpilación TS sintáctica (TypeScript global) | 28/28 archivos modificados o nuevos |
| Caso sintético 100.000 objetos | 1.000 llamadas de 100 frente a 84 llamadas por lotes: −91,6 % de llamadas; no es una medición de duración de navegador |

Nuevas suites `genesis-universal-archive-archfast3.spec.ts` (6 tests) y `galaxy-catalog-worker-archfast3.spec.ts` (2 tests), incluidas y no ejecutadas aquí: persistencia, ordenaciones, compatibilidad de páginas, semántica científica y merge. El entorno no dispone de las dependencias Angular, Dexie, noble y Vitest del proyecto. Se intentó typecheck completo, bloqueado por dependencias ausentes; no constituye una certificación. Tampoco se ha podido ejecutar Angular build, IndexedDB, Workers reales, Playwright, comparativas de FPS, memoria ni tiempos de partida real.

## Pendiente respecto del contrato completo

- Generación física única transversal entre las familias de estrellas, planetas/lunas y cuerpos menores: el pool actual comparte proyección dentro de cada familia, no garantiza un solo cálculo físico para todas las familias. La materialización de VIDA.9 sigue utilizando su infraestructura existente.
- Actualización estrictamente por sistema/objeto en origen: se escriben solo las filas diferentes en una reconstrucción reclamada, pero el cálculo de la fuente puede reconstruir el fragmento entero. Las ordenaciones se preparan usando una lectura compartida y se publican individualmente; no hay una única publicación conjunta de todas las columnas.
- Checkpoints científicos dentro de la construcción de un catálogo frío: se conservan checkpoints de páginas publicadas de ARCHFAST.2, pero una interrupción durante la construcción inicial del catálogo en Workers puede requerir repetir esa construcción. La pausa se respeta en los límites existentes.
- Instrumentación exhaustiva por etapa y benchmark extremo a extremo pendientes; no se garantiza la aceleración objetivo 5–10×. El rendimiento real depende especialmente de catálogos fríos y VIDA.9.

El ZIP es candidato de integración y no una certificación de la fase íntegra. Antes de instalar conviene commit y exportación de seguridad de la partida. No borrar IndexedDB ni forzar una reconstrucción. Si la cola anterior está en marcha, cerrar todas las pestañas antes de sustituir código y dejar que la cola existente se recupere al iniciar. Validar primero reapertura y conservación de índice/ordenaciones, luego paridad y velocidad en la misma partida.
