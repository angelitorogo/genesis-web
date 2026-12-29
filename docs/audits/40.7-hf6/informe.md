# GENESIS 40.7-HF6 — Estabilidad de la presentación orbital lunar

Base: 40.7-HF5. El controlador VISCORB local incrementaba alpha si era menor que el objetivo y lo decrementaba en cualquier otro caso, incluida la igualdad. Con objetivo 1, alternaba entre 1 y 1-delta/520 indefinidamente. El mismo factor gobierna posiciones relativas, escalas de cuerpos y guías, y opacidad de las guías. El fallo es reproducible con tiempo astronómico constante.

Cambio de producción único: avanzar o retroceder exclusivamente si alpha difiere del objetivo, saturar en dicho objetivo y mantenerlo exactamente al alcanzarlo. Se conservan la duración nominal de transición (520 ms), curva, límites, escala final, efemérides y reloj HF4/HF5. No se toca la cámara ni el resto de la escena, fichas, superficies, almacenamiento o índices.

## Validación
- Nueva auditoría CPU (clase de producción transpilada, dobles mínimos de Three): falla antes del cambio; 62.996 comprobaciones superadas después. Tres lunas, 15–240 FPS, tiempo constante, avance y retroceso, fotogramas repetidos, salida y reanudación. Verifica escala, opacidad, posición relativa y anclaje.
- Nueva prueba Vitest sobre geometría Three real, pendiente de ejecutar por falta de dependencias.
- HF5: 3.098 comprobaciones; HF4: 47.972; reloj 40.7: 32.636; VISCORB.1a: 31; VISCORB.1b: 30. Arquitectura: 1.516 archivos TS de producción en reconstrucción parcial, correcta.
- VISCORB.1 antigua: falla la misma expectativa textual sobre buildPreviewStellarLightSourcesVISSURF6 antes y después en la reconstrucción disponible. No se altera esa auditoría ni el código de iluminación.
- Pendientes: Angular/Vitest/Playwright y comprobación gráfica WebGL en el proyecto completo. No se afirma que se hayan ejecutado.
