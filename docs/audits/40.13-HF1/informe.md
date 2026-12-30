# GENESIS 40.13-HF1 — Contraste y estructura del fondo galáctico

Base: 40.13 sobre 40.12-HF1 + UI.1; no incluye 40.14.

Las capturas muestran una concentración de puntos muy tenue y apenas una banda difusa. La ganancia del shader anterior era 0,22 multiplicada por fuerza y contraste, con una modulación sinusoidal simple. El ajuste es estrictamente de presentación estadística, no de irradiancia física.

- Ganancia visual acotada: 0,68 × fuerza × contraste; cero con contraste cero o capa desactivada.
- Estructura continua en el marco galáctico compartido: tres escalas de ruido, concentración central y carril de polvo irregular en galaxias de disco. Las galaxias sin disco conservan una distribución más difusa.
- 1.400 puntos estadísticos por sistema (antes 700), conservando el algoritmo determinista de direcciones; colores algo más brillantes. La escena científica y la superficie usan el mismo límite. El fondo de referencia de la escena científica usa también este presupuesto; la superficie sin contexto galáctico conserva sus 280 puntos originales.
- No se añaden luces, objetos catalogables, materiales ni pasadas de renderizado. El shader no calcula el ruido galáctico cuando su ganancia es nula. Se conservan el contraste atmosférico, ocultaciones y presupuestos de iluminación previos.
- No se cambia la compatibilidad de auroras, halos, resplandor atmosférico o refracción. Sin el panel de diagnóstico no puede determinarse por las capturas si las auroras eran compatibles.

Validación ejecutada: `node scripts/audit-sky-phenomena-4013.cjs` (64.731 comprobaciones CPU y de sintaxis). La comprobación de Chromium no pudo inicializar EGL/WebGL. Vitest, compilación Angular y rendimiento visual pendientes en la instalación real. Los parámetros de ganancia y tamaño son decisiones de presentación pendientes de calibración visual.
