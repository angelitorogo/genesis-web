# GENESIS 40.12-HF1 — Reconciliación visual nival y comprobación estacional

Base: 40.12 sobre 40.11-HF1 + UI.1.

## Diagnóstico

La fase inicial aplicaba la diferencia nival del atlas global (campo climático de 128×64 muestras, raster de 512×256) incluso al terreno de primer plano. No refinaba los extremos estacionales mediante el relieve canónico de cada vértice, aunque sí lo hacía para la nieve de referencia HF6. Además, la curva óptica de HF6 suprime gran parte de los potenciales nivales pequeños: 0,11278844 se traducía en aproximadamente 0,031 de opacidad antes de la ponderación estacional. Este valor procede de una reconstrucción CPU de la región de Hionen d, no de un diagnóstico del visor del usuario. Estos mecanismos pueden explicar una variación difícil de observar; no se ha establecido la causa única de la incidencia en WebGL.

## Cambios

- Reutilizar la reconstrucción local HF6 para obtener diferencias fría/cálida por vértice con la misma altitud, pendiente y exclusiones geográficas. Los extremos se calculan durante la preparación del terreno, no durante la reproducción del reloj.
- Conservar exactamente el aspecto de referencia al desactivar el forzamiento. Para las diferencias estacionales, utilizar como mínimo el potencial nival estimado como peso óptico. No incrementar el potencial científico de nieve ni modificar las máscaras originales.
- Separar la activación del forzamiento local de la preparación asíncrona del atlas global. Vegetación y hielo acuático siguen dependiendo del atlas existente.
- Conservar los atributos estacionales en los chunks y sellos de borde; el terreno no se regenera al cambiar el reloj.
- Añadir indicadores independientes de disponibilidad de máscara global y detalle nival local al panel existente.
- Añadir navegación directa a extremos térmicos estimados de la latitud del observador, con 128 muestras orbitales y refinamiento acotado, incluyendo el desfase térmico existente. Los saltos actúan sobre el reloj compartido, en tiempo físico y pausa. No garantizan iluminación solar instantánea: usar culminación si es necesario.

## Validación

Auditoría CPU y sintáctica `audit-seasonal-climate-4012.cjs`: 6711 comprobaciones superadas. Se añaden pruebas Vitest para la respuesta óptica de potencial nival pequeño, extremos térmicos y uniformes locales sin dependencia de la máscara global. No se ha ejecutado Vitest, Angular ni WebGL en este entorno por falta de dependencias completas. No se han medido tiempos de apertura ni FPS. No se han cambiado la simulación científica persistida ni la iluminación de 40.11; no se precisa reindexación.
