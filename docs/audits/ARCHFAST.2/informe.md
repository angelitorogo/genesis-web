# GENESIS ARCHFAST.2 — Indexación persistente

Base: NAMEGEN.1-HF3. No cambia la versión científica ni el ámbito nominal de los índices publicados. No requiere borrar IndexedDB.

## Contratos

- La fachada encola el plan manual completo antes de iniciarlo. La cola y la intención de ordenación son persistentes; el servicio raíz existente consume la cola también fuera del Archivo.
- Esquema aditivo de la base del Archivo: controles de pausa por universo y almacenamiento provisional de páginas. No se eliminan índices publicados por la actualización de esquema.
- Reanudación automática al arrancar: recuperación de trabajos abandonados, con Web Locks si están disponibles; alternativa de concesión temporal (latido de 15 segundos, caducidad de 10 minutos). Identidad de intento, revisión y época verificadas dentro de las transacciones de publicación. Una ejecución obsoleta no puede publicar sobre una nueva.
- Pausa cooperativa persistente, no destructiva; se respeta al reiniciar. Se detiene entre lotes de 12 páginas de 100 elementos, entre ordenaciones o al finalizar un fragmento indivisible. No se interrumpe una transacción de publicación en curso.
- Los lotes provisionales se validan por revisión, continuidad, tamaños, totales y unicidad de IDs. No se muestran como índice final. La publicación y eliminación de staging son atómicas. Si cambia la revisión de origen, los lotes incompatibles no se reutilizan.
- Las filas y ordenaciones científicas vigentes se conservan; solo se procesan las pendientes o desactualizadas. Se conserva la recuperación nominal de HF3.
- El proceso funciona mientras la aplicación esté ejecutándose. Cerrar el navegador detiene la ejecución; al reabrir, se reanuda. Una pestaña en segundo plano puede sufrir throttling. Sin Web Locks, una concesión caducada puede causar trabajo de cálculo redundante, pero no publicación por un propietario obsoleto.
- La planificación manual iniciada con una versión anterior no estaba guardada íntegramente: iniciar una vez «Actualizar índice» tras instalar ARCHFAST.2. Los fragmentos válidos anteriores se aprovechan.

## Comprobaciones ejecutadas

- Auditor puro scripts/audit-archfast2.cjs: 10.006 comprobaciones.
- Auditoría de arquitectura: 1.495 archivos de producción (reconstrucción local con directorio vacío observation restaurado; no forma parte del incremento).
- TypeScript estricto del nuevo núcleo puro; transpilación de los 11 archivos TS modificados.

## Pruebas incluidas, pendientes de ejecución con las dependencias del proyecto

Ocho pruebas de almacenamiento y contratos de reanudación, una prueba de interfaz y adaptación de dobles de prueba existentes. Angular/Vitest, IndexedDB de navegador, build, Playwright y pruebas de rendimiento quedan pendientes: el entorno no dispone de las dependencias del proyecto y no puede acceder al registro npm.

Validación manual: iniciar indexación, recargar, navegar fuera del Archivo, cerrar/reabrir, pausar/recargar/reanudar, abrir dos pestañas y verificar conservación de los fragmentos y ordenaciones finalizados. Probar también un cambio de conocimiento durante un trabajo. No borrar la base ni forzar la reconstrucción total como parte de esta validación.
