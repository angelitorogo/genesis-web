# GENESIS COLSURF.N1R2 — Informe de auditoría

Estado de análisis: corrección de coherencia geométrica incorporada. Validación visual final pendiente.

- Estrellas cercanas de iluminación: direcciones resueltas por `previewStellarSources`, no por el fondo procedural.
- Fondo estelar: direcciones inerciales con origen de proyección en el observador, evitando paralaje por desplazamientos de cámara.
- Astros: profundidad dentro de `near`/`far` de inspección sin mutar la cámara.
- Lunas: época astronómica común con el giro local (`localSpinSimulationDay`); se eliminó la aceleración adicional individual.
- Diagnóstico: recuentos de fuentes luminosas reales, soles sobre horizonte, soles en el campo de visión, lunas disponibles, lunas sobre horizonte y lunas en el campo de visión.
- Pruebas de regresión: proyección de cámara, translación sin paralaje, limpieza, culling solar; auditorías heredadas actualizadas.

Advertencias: no se garantiza que un astro aparezca en todos los encuadres; debe hallarse dentro del horizonte y del ángulo de cámara. Las fuentes heredadas de luz sin una estrella física resuelta no producen un sol ficticio.
