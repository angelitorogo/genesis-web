# GENESIS ARCHFAST.4 — Lectura del índice publicado durante la actualización

## Diagnóstico
La fachada bloqueaba la página (`pageSignal.set(null)`) si cualquiera de las galaxias solicitadas no constaba como verificada en ese momento, aunque existiera un catálogo publicado en IndexedDB. También esperaba a que todas las ordenaciones solicitadas estuvieran vigentes. La construcción de páginas en staging y la cola persistida no necesitan bloquear la lectura de la última publicación atómica.

## Cambios
- Separación entre disponibilidad de los fragmentos publicados y vigencia científica del índice. Las estadísticas verificadas mantienen su contrato anterior. Los listados muestran la versión publicada y avisan de posibles cambios pendientes.
- La lectura incluye los fragmentos de las galaxias de la selección confirmada; no lee lotes temporales. Las filas, cabeceras y revisiones de ordenación se consultan en una única transacción de lectura. El ámbito de universo, categoría, galaxia y subtipo no cambia.
- Si existe una ordenación válida se utiliza. Durante la reconstrucción se muestran sus fragmentos compatibles con las revisiones publicadas, con aviso de cobertura. Si ninguno está disponible se ofrece temporalmente la lista alfabética, salvo cuando hay límites numéricos activos: en ese caso se mantiene el filtro y se indica que no hay fragmentos ordenados disponibles. No se altera la selección de filtros. Al cambiar una revisión visible se refresca la página.
- Planetas y lunas publican primero la página con las magnitudes biológicas como «No evaluable»; se completan después con las consultas certificadas de la página visible. Las respuestas de una navegación anterior no sobrescriben una nueva.
- No se cambia el modelo persistente, el esquema/versionado de IndexedDB, el generador científico, los nombres, los índices materializados, los checkpoints, la gestión de la cola, su velocidad ni la prioridad de los trabajos. La actualización en curso se conserva al recargar la aplicación. La lectura no solicita una reconstrucción universal.

## Validación
- `node scripts/audit-archfast4.cjs`: 9.287 comprobaciones de métodos reales de lectura y fachada extraídos mediante AST, con dobles explícitos para IndexedDB/Angular. Se comprueban combinaciones de cobertura, revisiones, galaxias, filtros, orden de publicación y descarte de respuestas tardías. No es una medición de latencia real.
- Auditores ARCHFAST.1 (18/18 verificaciones), ARCHFAST.2 (10.006 comprobaciones) y ARCHFAST.3 (4.621 comprobaciones) superados.
- `node scripts/verify-architecture.mjs`: 1.516 archivos TypeScript de producción; superado.
- Se añaden pruebas de integración con fake-indexeddb y Angular para publicación, staging, ordenación parcial, límites, navegación y aviso del listado. Pendientes de ejecutar en el proyecto con dependencias instaladas.
- Los auditores históricos 38bis-t3, 38bis-t3b y 38bis-t7b-recuperacion-poblacional fallan también en una extracción intacta de genesis-FASE40-BASE.zip (expectativas estáticas de métodos anteriores o referencia a namegen1LocalBiologicalName sin importar). No se modifican sus aserciones.

## Límites
El listado es una instantánea del índice publicado, no una confirmación de vigencia en tiempo real de cada registro. Las fichas científicas y el enriquecimiento biológico mantienen sus comprobaciones. Una transacción de escritura atómica en curso puede retrasar brevemente el acceso a IndexedDB; no se espera a la finalización de la cola completa. La duración real depende del tamaño de los datos, de las consultas y del navegador. La compilación Angular, Vitest/IndexedDB, los builds, Playwright y la medición de rendimiento real quedan pendientes por falta de dependencias locales.
