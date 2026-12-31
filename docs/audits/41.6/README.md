# GENESIS 41.6 — Reconciliación de anillos, jerarquías lunares y arquitecturas satelitales CT-0

## Cambios y autoridad

- La ficha planetaria reutiliza una única instantánea de SystemScene para el diagnóstico de anillos y la previsualización, respetando la identidad pública multiestelar. Los bordes son los efectivos de `buildSystemSceneRingBandSpecsV1`, no una segunda generación. La equivalencia en km se calcula con el radio físico; no implica medición ni masa física de anillos. Se exponen bandas, divisiones, índice óptico, mezcla visual hielo/polvo y orientación ecuatorial. Si no hay reconstrucción no se afirma ausencia física. Masa, espesor, partículas, lunas pastoras e interacción gravitatoria no resueltos. No se toca el renderer, materiales, shaders, óptica ni sombras.
- En Lunas: población existente intacta, máximo radio y masa entre las caracterizadas, masa conjunta respecto al anfitrión, radio comparado con 1.737,4 km (Luna terrestre), clase grande según la autoridad del generador, familias regulares. Las fichas de identidad menor permanecen sin propiedades inventadas. La sección se mantiene accesible si existen anillos visuales aunque no haya lunas.
- Fichas lunares: radio físico, clase de tamaño (si corresponde), periapsis y apoapsis, límites Roche/Hill y alerta de excursión radial. El modelo convencional valida el semieje frente a Roche y 50 % de Hill; su generador coloca los semiejes dentro del 45 %. El modelo compacto mantiene su propio 40 %. La evaluación radial usa desigualdades estrictas y no acredita estabilidad futura. En compactos se convierten las referencias en UA a radios planetarios con el cociente de semiejes ya generados.
- Pares vecinos entre lunas caracterizadas, ordenados por semieje: separación radial, solapamientos, separación mínima en radios de Hill mutuos; no implican encuentros ni estabilidad N-cuerpos. Se detectan relaciones de periodos 5:4, 4:3, 3:2, 5:3, 2:1, 5:2, 3:1, 4:1 con desviación relativa ≤1 %; se muestran parejas y posibles cadenas 4:2:1. Es un criterio de cribado de presentación, no una prueba dinámica ni una inferencia de libración angular. No se altera ningún periodo u órbita.
- No se cambia generación, datos CT-0, inventario, VIDA, colonias, IndexedDB, reloj, escalas visuales, navegación, superficies ni anillos. No reindexar ni regenerar.

## Casos reales V3 de Elixisis (semilla de 41.0)

| Cuerpo | Diagnóstico reproducido | Ruta relativa |
|---|---|---|
| Riakis B-5 | 100 lunas (8 detalladas, 92 menores), 4 grandes del gigante, 1 del tamaño lunar terrestre o superior; 7 bandas/2 divisiones, bordes 1,296–2,707 radios planetarios; pareja I/II cercana a 2:1 (2,018674; desviación 0,934 %) | /system/0/42949672974/0/planet/4 |
| Riakis B-5 IV | Mayor radio caracterizado 2.048,403 km (1,179 radios lunares terrestres) | /system/0/42949672974/0/planet/4/moon/3 |
| Riakis B-6 | 55 lunas (8/47); 6 bandas/3 divisiones | /system/0/42949672974/0/planet/5 |
| Riakis AB-5 | 3 lunas detalladas; 7 bandas/2 divisiones, caso circumbinario | /system/0/42949672974/0/planet/13 |
| Riakis AB-7 | 84 lunas (8/76); sin reconstrucción de anillos | /system/0/42949672974/0/planet/15 |
| Riakis AB-6 | 53 lunas (8/45); pareja VI/VII cercana a 3:2 (1,509442; desviación 0,629 %) | /system/0/42949672974/0/planet/14 |
| Baetia B-7 | 16 lunas (8/8); 7 bandas/3 divisiones, 2 lunas grandes según anfitrión; pareja V/VI cercana a 3:2 (1,510984; desviación 0,732 %) | /system/0/-30064771048/0/planet/14 |

Seis sistemas satelitales: 43 lunas caracterizadas, 268 menores, 311 satélites totales; 37 parejas vecinas, 3 candidatas a conmensurabilidad, 0 alertas radiales y 0 solapamientos radiales entre las caracterizadas. Esta muestra no certifica la totalidad del universo ni la estabilidad a largo plazo. Casos artificiales prueban las alertas Roche/Hill y cadena 4:2:1.

## Validación

- Base recuperada de 40.11-HF1 e incrementales disponibles hasta 41.5. No se dispone del árbol local instalado por el usuario.
- 44 casos aislados / 548 aserciones con Node y transpilación TypeScript mediante adaptador de pruebas; incluye las suites de 41.4/41.5 que usan los ensambladores modificados y las pruebas CPU de perfiles de anillos. No equivale a Angular/Vitest.
- Tipado estricto aislado de la nueva suite y dependencias: 0 errores con TypeScript 5.8.3 y declaraciones de dependencias externas. Transpilación sintáctica de los diez archivos TS incluidos: 0 errores.
- Verificación de arquitectura: 1.551 archivos TypeScript, 6 capas. La carpeta vacía observation se restauró en la copia de trabajo (no se incluye en el incremental).
- El intento de tipado de integración se bloqueó por dependencias no instaladas (Angular/Dexie/RxJS, etc.); no se detectaron diagnósticos en los tres archivos de integración nuevos/modificados del intento, pero no se certifica el tipado global. Las pruebas nuevas de ensamblado de tarjeta y anfitriones compactos deben ejecutarse con Angular/Vitest real. Pendiente también compilación Angular y verificación visual del navegador.
- Verificar instalación desde raíz genesis-web. No se entregan scripts ni se modifican package.json o dependencias.
