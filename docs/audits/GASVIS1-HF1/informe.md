# GENESIS GASVIS.1-HF1 — Restauración del contrato de resolución de la escena científica

## Causa reproducida
GASVIS.1 cambió el atlas canónico de 256 × 128 a 320 × 160. `createSystemScenePlanetTextureResourceV1` obtiene el atlas canónico y lo ajusta al ancho solicitado por el nivel de detalle, cuyo valor inicial es `PLANET_TEXTURE_DETAIL_SIZES_V1.distant.width` (256). `refineGiantAtmosphereMultiresVISCATM1` rechaza un ancho destino inferior al original; se reprodujo el `RangeError: VISCATM.1 requires a bounded 2:1 RGBA atlas.` con el código entregado en GASVIS.1. La misma incompatibilidad afecta al refinado de la bruma cuando está presente.

## Corrección
Se restablecen exclusivamente las constantes canónicas a 256 × 128 en el generador de gigantes. Se mantiene la totalidad de la lógica nueva de morfologías, paletas, tormentas, ruido, semillas y refinado. Se mantienen los niveles existentes 512 × 256 y 1024 × 512. No se toca el refinador, no se permite reducir un atlas mediante un contrato que exige ampliación, ni se alteran los consumidores, las geometrías, los anillos o su modo nocturno. La propuesta anterior de aumentar la resolución base queda retirada para conservar el contrato y el presupuesto inicial. La mejora adicional de resolución queda pendiente de una intervención compatible y medida.

## Validación efectivamente realizada
- Auditor GASVIS.1 ampliado: 5.560 comprobaciones, incluyendo tres regímenes, todos los niveles de detalle oficiales, albedo/bruma, longitud de buffers, paridad de generación directa/refinado y costuras.
- RINGVIS.1: 690.085 comprobaciones CPU; HF2: 222.236; HF3: 9.724.
- VISCATM.1b: 26 comprobaciones; VISCATM.1c: 27 con normalización temporal CRLF→LF de la lectura de `system-scene.ts` (el auditor original falla en una comparación literal de formato; no se modifica ni se incluye ese auditor).
- Arquitectura: aprobada. TypeScript estricto del generador y dependencias: aprobado.
- Nueve casos de los dos archivos de pruebas del generador ejecutados con un arnés Node de aserciones; no equivalen a ejecución completa de Angular/Vitest.
- Se corrige también el tipo nullable del fixture de GASVIS.1 (la fábrica de presentación puede devolver null, los tres regímenes probados son válidos).
- Pendientes: Angular, build, E2E, render WebGL y medición comparativa de rendimiento; no se dispone de las dependencias completas del proyecto en este entorno.
