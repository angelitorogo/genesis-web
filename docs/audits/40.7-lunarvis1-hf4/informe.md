# GENESIS 40.7-LUNARVIS.1-HF4 — Emisión artificial del anfitrión desde superficies lunares

Base: 40.7-HF11R1 + LUNARVIS.1-HF3R1, con el resto de incrementales de la fase 40.7. Se han tomado los archivos de producción de la reconstrucción actual, no se ha restaurado una versión anterior de la ficha ni del cielo superficial.

## Diagnóstico

El planeta anfitrión utiliza `createSystemScenePlanetAppearanceV1`, que compone la máscara urbana VISCIV y su intensidad aprobada en `outgoingLight`. El hook HF9 ejecutado posteriormente sustituye `outgoingLight` por su iluminación lunar y la emisión intrínseca. Por ello desaparece la contribución del atlas urbano aunque el atlas exista. Las estructuras orbitales tienen un recorrido de emisión independiente.

## Corrección

- HF9 conserva exclusivamente el término ya calculado `genesisUrbanEmission * genesisUrbanVisibility * 2.30` en la composición final del anfitrión. No suma de nuevo la iluminación natural; no altera el shader de otras lunas ni inventa emisión si no existe el atlas.
- Se alimentan los uniformes urbanos de estrella anfitriona con las fuentes ya resueltas del anfitrión y su transmisión existente. No se recalculan eclipses.
- Para planes de infraestructura existentes se reutiliza el modo orbital del renderizador VIDA.38.6 (atlas canónico, red vial, emisores nativos y coloniales). Se ocultan las geometrías de puentes añadidas a esta réplica: HF4 restaura emisiones, no nueva geometría diurna. No se crean planes, marcadores de selección ni luces que iluminen el terreno lunar.
- Las balizas de colonias usan la misma curva de visibilidad y el presupuesto de luz antes/después de las ocultaciones. Su escala y el zoom se compensan para mantener los píxeles de la presentación orbital sin cambiar el tamaño del planeta. La compensación es opcional: los demás consumidores conservan su cálculo anterior. Se conserva la atenuación óptica de la atmósfera del observador, incluida la de las balizas.
- La réplica de infraestructura se crea al construir el anfitrión, sus recursos se liberan junto al resto de la proyección. No se reconstruyen mallas por fotograma. La proyección astronómica, las capas de anillos y las infraestructuras orbitales no se alteran.

## Validación efectuada

- `audit-lunarvis1-hf4-host-night.cjs`: 2.635 comprobaciones CPU y de contratos; ejecuta los compositores de shader reales con dobles de Three.js y verifica matemáticamente la compensación de escala/zoom. El nuevo spec Vitest comprueba la composición del shader con y sin atlas y el aislamiento de las demás lunas.
- `audit-fiche-animation-407-hf11.cjs`: 4.331.
- `audit-lunarvis1-hf3r1.cjs`: 6.778.
- `audit-lunarvis1-407.cjs`: 18.764.
- `audit-local-stellar-optics-407-lunarvis1-hf2.cjs`: 8.375.
- `audit-sky-407.cjs`: 32.636 y 64 controles de HF1.
- `audit-sky-405.cjs`: 62.018.
- `audit-sky-404-hf1.cjs`: 61.224.
- `audit-host-ring-local-405-hf1.cjs`: 90.589.
- `audit-host-ring-fiche-405-hf2.cjs`: 39.709.
- `auditar-genesis-colsurf-n2-hf11r5.spec.cjs`: 399.524.
- `auditar-genesis-visciv1c-misma-luz-ficha-sistema.spec.cjs`: superada.
- `npm run test:architecture`: superada, 1.530 archivos TS.
- Dos auditorías estáticas históricas fallan antes y después: HF11R4 («Distancias físicas conectadas») y HF9 («Contraste local»). Las expectativas literales se refieren a implementaciones antiguas. No se han modificado para ocultar los fallos.

## Limitaciones

No se dispone de las dependencias Angular/Three.js/Vitest de la aplicación en este entorno. No se ha ejecutado el build completo, los specs de Vitest ni Playwright. Tampoco se ha verificado el resultado de píxeles reales, ni el coste de apertura de una superficie con muchos asentamientos. La reutilización de infraestructura añade trabajo inicial al crear la réplica, que debe medirse gráficamente. Se debe validar el caso Xephus en la partida original. No se requiere reindexación de IndexedDB. 40.8 queda pendiente.
