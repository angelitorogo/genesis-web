# GENESIS 39.6-HF1 — Unidades ambientales y cartografía de alta resolución

Base: ZIP incremental `genesis-39.6-sistema-ambiental-regional-biomas-nichos-INCREMENTAL.zip` aplicado sobre `genesis-39.6-BASE.zip`.

## Cambios
- Temperaturas absolutas de mapas, leyendas, regiones seleccionadas y panel de entorno en °C: `K − 273.15`. Las amplitudes térmicas se expresan en °C sin restar 273.15. También se modifica la temperatura global mostrada por el visor superficial y por el componente de superficie anterior.
- Índices ambientales normalizados, pesos secundarios y potencial de océano subterráneo del visor expresados en porcentajes. Los datos no resueltos siguen siendo desconocidos. Las magnitudes físicas (altitud, presión, irradiación y potencial/escala mareal) conservan sus unidades científicas; los recuentos siguen siendo recuentos. No se modifican las unidades de almacenamiento ni las fichas científicas históricas ajenas al visor regional.
- 256 × 128 muestras nativas frente a 64 × 32: 32.768 frente a 2.048; 4× por eje, 16× en total. Las once capas comparten la misma cuadrícula. No es un reescalado de la imagen de 64 × 32.
- La generación se hace bajo demanda en lotes que ceden el hilo aproximadamente cada 8 ms (un cálculo individual costoso puede superar ese presupuesto). Estado visible de carga; cancelación al cerrar o cambiar de cuerpo; no se publica el resultado de una petición obsoleta. Se conserva la cuadrícula de la ficha para cambiar de capa sin volver a muestrear.
- Los extremos de las leyendas se calculan iterativamente, sin expandir toda la cuadrícula en argumentos de Math.min/Math.max. Se etiquetan con sus unidades y se descartan valores no finitos.

## Protección
El motor climático, geología, colores del terreno, biología, hidrología, órbitas y navegación no se modifican. Se conserva el selector, la proyección y la fórmula de selección de coordenadas. El ajuste es de presentación y cartografía opcional.

## Comprobaciones realmente ejecutadas
- `node scripts/audit-environment-396.mjs /tmp/g396-original` (TypeScript disponible globalmente): 164.405 aserciones; 32.768 muestras, las 11 capas, unidades, desconocidos, paridad de generación síncrona/asíncrona, cancelación, y comparación exacta de 256 puntos lunares con la base original. El tiempo registrado de 1.444 ms corresponde al bucle sintético de auditoría con comprobaciones adicionales, no al tiempo de render de Angular/WebGL.
- `npm run test:architecture`: PASSED; 1.446 archivos TypeScript de producción, 1.388 specs excluidos por las reglas del auditor (la extracción de trabajo mantiene la carpeta vacía observation que el ZIP base omitía).
- Transpilación sintáctica de los 3 archivos TS nuevos o modificados: correcta. Comprobación TypeScript parcial sin dependencias: no aparecen nuevos diagnósticos en los archivos de producción modificados respecto de la comprobación anterior; el spec solo informa de la ausencia de vitest. Esto no sustituye al typecheck Angular completo.
- Angular, Vitest real, build, E2E, rendimiento en un cuerpo real y pruebas visuales/responsive pendientes por falta de dependencias del proyecto en el entorno. La mayor resolución supone más coste de cálculo y memoria al abrir mapas; verificar en los cuerpos grandes con hidrología compleja y en móvil.
