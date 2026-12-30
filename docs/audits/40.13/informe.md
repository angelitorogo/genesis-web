# GENESIS 40.13 — Fenómenos atmosféricos y fondo galáctico

Base: 40.11-HF1 + UI.1 + 40.12 + 40.12-HF1. No contiene 40.14 ni el modo de inspección descartado.

## Alcance y resolución

- Auroras: reconstrucción visual determinista condicionada por presión, columna molecular, composición, magnetosfera, actividad estelar, latitud geográfica y contraste nocturno. No es una simulación magnetohidrodinámica; no se conoce el eje magnético real.
- Halos de 22° y parhelios: estimación para vapor de agua, nubes y temperaturas compatibles, alrededor de la fuente dominante; no se observa la presencia efectiva de cristales. No se aplica a condensados arbitrarios.
- Refracción: aproximación óptica acotada para atmósferas compatibles de nitrógeno/oxígeno, aplicada a estrellas cerca del horizonte, desactivada inicialmente; se inhibe ante ocultaciones y estructuras Dyson. No modifica efemérides, geometría física o eclipses.
- Resplandor nocturno: reconstrucción tenue del cielo, sin nueva fuente de iluminación del terreno.
- Espejismos y luz zodiacal: no resueltos; faltan perfil térmico vertical y densidad/distribución de polvo orbital. No se renderizan ni se inventan los datos.
- Fondo estadístico: generador común de 700 direcciones y colores, banda difusa en galaxias de disco y distribución más esferoidal en las demás, condicionado por morfología y posición sectorial. Marco galáctico determinista reconstruido, no orientación astrométrica observada. Sin identificadores de objetos científicos. Integrado en escena de sistema y exploración superficial (incluidas colonias y lunas). No duplica el campo estelar existente. Fallback anterior si falta el contexto galáctico.
- Fenómenos atmosféricos en lunas: no resueltos donde faltan datos moleculares y magnéticos; no se fabrican parámetros. En vacío, ninguna emisión atmosférica ni refracción.
- Panel superficial independiente; aurora, halos, resplandor y fondo permitidos inicialmente, refracción optativa. Activar no implica que existan condiciones suficientes.

## Recursos y protección

Una esfera de shader de 32 × 16 segmentos por vista, sin luces, render targets adicionales o escrituras de datos científicos. El campo estadístico reutiliza la geometría existente y libera la anterior al cambiar de contexto. No se modifican motores orbitales, texturas científicas, iluminación de ciudades, estaciones o IndexedDB. No se añaden dependencias ni scripts a package.json. Rendimiento gráfico y oclusión visual pendientes de medición real.

## Validación efectuada

- `node scripts/audit-sky-phenomena-4013.cjs`: 33.227 comprobaciones CPU y de sintaxis superadas (TypeScript disponible globalmente mediante NODE_PATH en este entorno).
- `tsc --strict --noEmit --target es2022 src/app/simulation/astronomy/sky-phenomena-4013.ts`: superado.
- `node scripts/verify-architecture.mjs`: superado, 1.544 archivos de producción.
- Compilación semántica general: no completada dentro del límite del entorno; no se dispone de dependencias locales completas.
- Vitest: pendiente. Validación GLSL/WebGL: pendiente; Chromium no pudo inicializar EGL/ANGLE en este entorno. No se certifica renderizado ni FPS.

## Validación local

Ejecutar la auditoría y los seis spec concretos indicados en la entrega. Comprobar cielo nocturno de planeta atmosférico polar, planeta con nubes, vacío lunar, fondo de sistema y superficie, cambios de ubicación/tiempo, interruptores individuales, conservación de eclipses y oscuridad del terreno. La disponibilidad de cada fenómeno es una estimación, no garantía de que se encuentre en el campo de visión.

40.14 deberá reconciliarse con esta versión antes de instalarse.
