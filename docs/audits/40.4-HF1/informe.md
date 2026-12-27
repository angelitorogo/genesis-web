# GENESIS 40.4-HF1 — Reconciliación del cielo atmosférico entre vista aérea y mirada libre 360°

## Base y diagnóstico

Se verificaron los SHA-256 de los 4.061 archivos de la base reconstruida hasta GENESIS 40.4, sin discrepancias. La captura del usuario muestra fondo negro en vista aérea mientras en mirada libre el mismo paisaje muestra cielo atmosférico. La ruta de `updateSkyObserver402` obtiene una altura geométrica estimada a partir del radio de la escena. La cámara aérea utiliza una órbita de inspección local cuya distancia nominal puede equivaler a decenas o cientos de kilómetros al trasladarla directamente al radio científico. La aplicación de la columna exponencial de 40.4 a esa distancia óptica produce una extinción del color del cielo casi completa. No se ha reproducido la partida exacta del usuario ni se ha ejecutado WebGL aquí.

## Corrección

- La autoridad de inspección utiliza el mismo cálculo para ambas cámaras, sin condición especial por modo ni cambio de `clearColor` artificial. Reutiliza la distancia nominal de `aerialDistance39` y el margen real de `colsurfN2SafeEyeHeight`.
- Para un campo molecular resuelto y una escala de inspección válida, conserva la altura de referencia de la mirada libre hasta un límite óptico de 0,20 alturas de escala. Por encima del margen, la altura de inspección aumenta de forma continua: el incremento nominal se calibra a 0,08 alturas de escala como máximo. Es una reconstrucción visual, no una cota atmosférica medida. La pendiente no supera 1. No modifica la cámara, la altura geométrica estimada, el paralaje, las efemérides o la ciencia atmosférica.
- La columna geométrica y la columna de inspección se calculan con el mismo `skyAtmosphereFrame404`. Se reutilizan mientras no cambie la altura. Vacío, atmósfera no resuelta, falta de datos de altura y consumidores sin geometría de inspección conservan su comportamiento. El modelo físico independiente permite calcular una salida atmosférica real si la altitud está calibrada.
- Cielo, bruma, atenuación óptica de estrellas, anfitriones, anillos y cuerpos visibles consumen la misma columna de inspección. Las nubes mantienen su referencia anterior independiente de la cámara. No se cambian geometrías, materiales, shaders ni coeficientes HF5R5/HF6.
- El panel conserva la altura geométrica y la columna molecular estimada, y muestra aparte la columna reconstruida si difiere. El cálculo de transmisión a la altura geométrica se realiza bajo demanda al consultar el panel, no en cada fotograma.
- TS2352: se sustituye el cast incompleto del fixture por `buildSystemScenePlanetSurfacePresentationV1` con entradas completas y válidas. No se utiliza `any` ni una doble conversión a `unknown`.

## Validación

- Nuevo `scripts/audit-sky-404-hf1.cjs`: 61.224 comprobaciones CPU. Usa las funciones reales de cámara y óptica, 5 radios, 6 alturas de escala, 4 huellas, ascenso/descenso, casos de vacío/no resuelto, altura desconocida, y ejecuta el bloque real de actualización extraído del consumidor. Comprueba identidad de la ciencia original y reutilización al mantener la pose.
- Caso sintético de referencia con radio terrestre, huella 0,00015 del radio y pose nominal: altura geométrica 83,85 km; fracción de cielo de 40.4 en aérea 0,00005; mirada libre con HF1 0,82601; aérea con HF1 0,78111. No son mediciones de brillo real ni datos del planeta de la captura.
- Auditor 40.4: 83.988; 40.3: 3.546; 40.2: 11.006; 40.1: 53.545; HF5R5: 18.470; HF6: 96.120; HF14: 9.653; HF16: 3.189; RINGVIS: 8.842; STARVIS.SURF.2: 37.451; STARVIS.SURF.2-HF1: 460.830; PERF.1: 12.616; ARCHFAST.4: 9.287. Todos ejecutados y superados. PERF.1 conserva la equivalencia geométrica exacta de 2.058.816 vértices de entrada.
- Verificación de arquitectura: 1.520 archivos de producción, seis capas, aprobada.
- TypeScript estricto aislado: adaptador, paneles y fixture extraído de la suite real, con el tipo de retorno oficial, aprobado. Transpilación sintáctica de los seis TS modificados, aprobada.
- Dos nuevos casos Vitest en la suite atmosférica: cálculo con ambas poses reales y consumidor de cielo local con Three.js. No se han ejecutado Vitest/Three.js completos, Angular, build, workers ni E2E: no están disponibles las dependencias del proyecto en este entorno. Se requiere validación visual y del rendimiento en el navegador.

## Alcance e instrucciones

Probar las mismas coordenadas de la captura alternando aérea/360° y ascendiendo/descendiendo. Comprobar día/noche, nubes, anillos, anfitrión, planetshine, vacío y retorno a la misma pose. No se alteran IndexedDB, ARCHFAST, NAMEGEN, CT-0, VIDA, ni el caché de geometría de PERF.1. No se añaden nuevos programas gráficos, texturas, luces, workers ni pases de renderizado. El objetivo es preservar el cielo local sin confundir la órbita de inspección con un ascenso físico; no implica una nueva certificación científica de la altitud.
