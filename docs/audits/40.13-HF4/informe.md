# GENESIS 40.13-HF4 — Morfología auroral natural

Base: 40.13-HF3 + HF3R1. No aplicar 40.14 anterior.

## Alcance
- Único archivo de producción modificado: `sky-phenomena-render-4013.ts`.
- Conservación exacta de los uniformes, recursos, lógica de activación, capas galáctica, halo, resplandor atmosférico y mezcla óptica original fuera de la función auroral.
- No se cambia `sky-phenomena-4013.ts` ni sus perfiles de actividad, campo magnético, espectro, altura, identidad o compatibilidad. Tampoco los consumidores, la iluminación física, eclipse, clima, terreno o persistencia.

## Técnica
Las ocho capas de altura discretas se sustituyen por integración del segmento del rayo en la envolvente HF3, con 24 intervalos por segmento. La integral y primer momento de una cinta compacta permiten evaluar su color cerca del cruce ponderado, en lugar de una altura fija. Se recorta la cavidad interior; se conserva el rechazo de rayos ocultos por el planeta. Pliegues, filamentos y envolvente se derivan de la longitud magnética sobre un dominio circular, la identidad y fase existentes. Las frecuencias finas se atenúan en función del recorrido angular del intervalo. Se mantienen los canales cromáticos y alturas HF3; el grosor de las cintas y la exposición son decisiones visuales, no mediciones de plasma. La apariencia depende de la posición del observador, no de un arco siempre visible.

Se evita calcular la integral si el segmento queda fuera de una cota conservadora del óvalo. No se crean geometrías, materiales, luces ni pasadas adicionales. Hay mayor coste potencial por píxel cuando las auroras están activas; no se ha medido el FPS de la aplicación completa.

## Resultados ejecutados en el entorno de entrega
- Auditoría `audit-sky-phenomena-4013.cjs`: 72.441 comprobaciones CPU y de sintaxis superadas, incluido SHA-256 de todas las secciones no aurorales del archivo (normalización de finales de línea).
- Compilación y enlace aislados del fragment shader en GLSL ES 3.00 mediante OpenGL ES 3.2, Mesa 25.0.7-2, con alias de ShaderMaterial WebGL2 y cámara sintética.
- Comparación HF3R1 vs HF4 con emisión auroral desactivada: nueve renderizados de 400 × 225, 810.000 píxeles RGB idénticos, con banda, halo y resplandor, en distintos perfiles/orientaciones.
- Tres perfiles reconstruidos (O, N, mezcla) renderizados a diferentes latitudes y orientaciones; emisión no nula en cada perfil, diferenciación cromática, determinismo al repetir el instante, variación al avanzar fase y emisión cero al desactivar.
- Comprobación adicional del perfil sintético O/N y reducción de intensidad, equivalente al nuevo fixture gráfico.

## Validación pendiente
Vitest y Playwright no ejecutados en el entorno de entrega (sin dependencias completas del proyecto). La prueba `e2e/sky-aurora-4013-hf4.spec.ts` usa WebGL2 de Chromium y comprueba compilación, enlace, emisión, diversidad, intensidad, reversibilidad y aislamiento de las demás capas. No sustituye una inspección visual real de las superficies planetarias ni una medición de rendimiento. Las estrías y el muaré se atenúan; no se garantiza su desaparición en todas las geometrías posibles. La certificación integral queda pendiente de la validación del usuario.
