# GENESIS STARVIS.2R5 — Informe de implementación

## Alcance

Parche incremental sobre STARVIS.2R4, sin cambio de persistencia ni de física.

1. **Enana marrón:** la política de presentación mezcla el color científico con `#A86143` en una proporción del 98,5 %. Esto resta amarillo y mantiene un cobrizo discernible incluso en RGB/LDR.
2. **Núcleo compacto:** las cuatro variantes del renderer original de estrellas de neutrones conservan geometrías y shaders de laboratorio. En la escena del sistema se multiplica `uBrightness` de su material de fotosfera por **2,15 / 2,75 / 3,55 / 4,40** (neutrón / púlsar / milisegundo / magnetar). La intervención se realiza sobre el grafo recién creado; no altera materiales globales.
3. **Disco de acreción:** el reloj de R4 devolvía un valor constante cero para agujeros negros. El shader canónico vuelve a recibir un tiempo de animación **0,18 segundos de laboratorio por segundo real**, sin afectar a objetos aislados sin disco. Se mantiene independiente de los días simulados.
4. **Órbitas BH:** la proyección visual de planetas utiliza una separación aditiva mínima de **2,65 unidades de escena** frente a 1,10 de R4 (o más según el entorno de lunas). El semieje proyectado se reutiliza en la trayectoria dibujada y en el movimiento de los planetas; ninguna órbita científica cambia.

## Pruebas y limitaciones

- Auditor `scripts/auditar-genesis-starvis2r5.spec.cjs` de contratos ejecutables y cableado.
- Vitest `system-scene-starvis2r5-contract.spec.ts` y comprobación de `uBrightness` en `system-compact-host-laboratory-visual.spec.ts`.
- Auditor R4 actualizado solo para reconocer que la ruta activa de proyección de agujeros negros pasó a R5, conservando la cobertura de su política original.
- Los tamaños relativos percibidos dependen del encuadre; una separación geométrica mayor puede provocar mayor distancia inicial de cámara. No se certifica resultado WebGL sin verificarlo en la aplicación.
- No se modifican shaders originales del laboratorio, datos científicos persistidos, categorías del Archivo ni índices.
