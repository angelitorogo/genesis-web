# GENESIS 40.5 — Orientación lunar, fases del anfitrión, libración óptica y coherencia de iluminación reflejada

## Base y auditoría

Base reconstruida de GENESIS FASE40 y los incrementales disponibles hasta 40.4-HF1, incluyendo ARCHFAST.4 y 40.3-PERF.1. Se verificaron los SHA-256 de los 4.063 archivos resultantes. No se modifican las autoridades de generación, persistencia, conocimiento, archivo ni nombres.

La auditoría localiza dos contratos distintos: HF11R3 fija la longitud aparente del anfitrión siguiendo la longitud orbital instantánea, y los proyectores de inspección desacoplan deliberadamente el giro mostrado del período físico. Ese comportamiento se conserva en ciclo visual. La órbita real es una función absoluta de `SystemOrbitalMotionEngine`, mientras HF9, HF11R1, HF11R2, HF14, HF16, HF5R5, HF6, RINGVIS, HOSTVIS y GASVIS ya gobiernan los discos, terminadores, eclipses, tamaños, materiales y reflejos. No se crean motores paralelos.

## Cambios

- `sky-host-405.ts`: núcleo puro para períodos, razón de frecuencias, sentido en el marco orbital local, rotación media, anclas de continuidad, libración longitudinal óptica y fracción geométrica del disco por fuente. Usa el motor orbital existente para obtener las direcciones verdadera y media; no integra acumulativamente la orientación. Una coincidencia de períodos no confirma resonancia. Una sincronización con períodos incompatibles o eje proyectado degenerado se deja sin resolver. El sentido de una luna independiente sin dato se conserva como reconstrucción de inspección, no como dato físico.
- `scientific-body-preview.ts`: en superficies, el modo físico utiliza el giro medio para las lunas y la rotación del anfitrión en su cielo. Se utilizan los días de las órbitas ya muestreadas y la referencia de fase al cambiar de modo. El ciclo visual sigue usando HF11R3 y las cadencias anteriores. Los offsets y anclas de orientación se conservan en la memoria temporal del paisaje; no se persisten en IndexedDB. Se mantiene la restauración independiente del encuadre orbital. En una luna sincronizada que haya utilizado el modo físico, el retorno a la inspección conserva su fase relativa, en lugar de reiniciar la longitud.
- `colsurf-n1-local-night.ts`: expone las fases del anfitrión a partir del mismo conjunto de luces ya empleado para el material, las sombras y la reflexión. La geometría de fase anterior al eclipse y la transmisión son distintas. No se suma la fracción iluminada de las distintas fuentes como si fuese una única fase. No se cambian ganancias, materiales, shaders, albedo, colores ni el algoritmo de planetshine.
- `sky-panel-402.ts`: presenta las nuevas filas en el detalle del anfitrión del panel ya existente; no añade una interfaz independiente. Los datos se calculan bajo demanda y se etiquetan como reconstrucción o estimación cuando corresponde. Se distinguen libración óptica, latitud y longitud subplanetarias, razón de períodos, fases geométricas por fuente y fase reflectante ponderada.
- Tres nuevas suites Vitest: núcleo, consumidor de giro del visor y fases del anfitrión en la escena CPU de Three.js. Se actualiza el fixture de retorno HF2 y el auditor de retorno 39.1-HF2 exclusivamente para incluir y comprobar el nuevo estado de orientación; no se eliminan aserciones.

## Cobertura y límites

| Requisito | Actuación |
|---|---|
| Fases y terminadores multiestelares | Se conserva HF9 y la iluminación existente; se expone el mismo estado por fuente, antes de eclipse y con transmisión separada. |
| Sincronización 1:1 | Giro medio en tiempo físico para lunas con órbita y período compatibles; HF11R3 conservado en inspección. |
| Lunas independientes | Período físico y sentido conocido; sentido no resuelto conserva convención del visor. |
| Libración longitudinal | Óptica kepleriana verdadera menos media, sin forzar oscilaciones; posición subplanetaria derivada de la orientación real del visor. |
| Libración latitudinal | Variación aparente derivada de plano orbital y eje representado; oblicuidad lunar no conocida en los snapshots habituales. |
| Libración física forzada/libre | No resuelta: no hay parámetros suficientes de inercia, deformación, disipación o condiciones iniciales. |
| Resonancias | Relaciones candidatas de períodos, no confirmación de captura ni generación de resonancias. No se modifica la dinámica orbital. |
| Tamaño angular y ocultaciones | Reutilización sin cambios de HF11R1, HF11R2, HF6, HF14 y HF16. |
| Correspondencia visual de anfitrión | Se conserva la creación de mallas, atlas, nubes, atmósfera, anillos y luces de la ficha. Las orientaciones locales de discos y mallas comparten la misma función. No certifica sincronización temporal global entre vistas independientes (40.7). |
| Reflexión | Se conserva HF5R5 y la cromática, límites, transmisión y horizonte existentes. No se certifica una nueva transferencia radiativa física. |
| Rendimiento | No se agregan geometrías, materiales, shaders, texturas, luces, workers ni pases de render. El cálculo de libración con muestras adicionales del motor se hace solo al consultar el panel. El giro físico usa aritmética escalar. Las cachés de PERF.1 permanecen sin cambios. No hay medición real de latencia o FPS en navegador. |

La libración orbital se calcula respecto a una referencia kepleriana uniforme. La fase absoluta del meridiano sigue siendo una reconstrucción de presentación, no una efeméride observada. Al cambiar de modo se conserva la fase mostrada, por lo que la libración visible se mide respecto al punto de anclaje; no se impone una posición absoluta arbitraria.

## Pruebas ejecutadas

| Auditor | Comprobaciones |
|---|---:|
| 40.5 (núcleo y método real del componente con dobles CPU) | 62.018 |
| 40.1 | 53.545 |
| 40.2 | 11.006 |
| 40.3 | 3.546 |
| 40.4 | 83.988 |
| 40.4-HF1 | 61.224 |
| HF11R3 | 47.004 |
| HF11R5 | 399.524 |
| HF5R5 | 18.470 |
| HF6 | 96.120 |
| HF12 | 29.331 |
| HF14 | 9.653 |
| HF15 | 41.628 |
| HF16 | 3.189 |
| RINGVIS | 8.842 |
| STARVIS.SURF.2 | 37.451 |
| STARVIS.SURF.2-HF1 | 460.830 |
| PERF.1 | 12.616 |
| ARCHFAST.4 | 9.287 |
| 39.1-HF2 (retorno, incluye nuevas anclas) | 11.083 |
| Arquitectura | 1.521 archivos TS de producción, seis capas |

Todos los anteriores superados en la base modificada. Tipado estricto aislado del núcleo y adaptador del panel, con TypeScript disponible en el entorno (5.8.3, distinto del 6.0.2 declarado por el proyecto). Las suites Vitest nuevas están incluidas pero no han sido ejecutadas con Vitest real. El typecheck de aplicación no se completa por ausencia de dependencias de Angular, Three.js y tslib, entre otras; sus diagnósticos secundarios no equivalen a un build certificado.

Fallos históricos reproducidos sin cambios sobre la base exacta: `auditar-genesis-colsurf-n2-hf11r1.spec.cjs` («Elimina y restaura guías»), `auditar-genesis-colsurf-n2-hf11r2.spec.cjs` (aserción de línea 14) y `auditar-genesis-colsurf-n2-hf11r4.spec.cjs` («Distancias físicas conectadas»). No se cambian sus aserciones. La verificación de arquitectura requiere conservar también las carpetas vacías de la base; una primera extracción que las omitió se corrigió, y la ejecución final fue satisfactoria.

## Validación pendiente

Ejecutar build, Angular/Vitest, E2E y validar WebGL en una luna sincronizada circular, una excéntrica, una independiente, sistemas múltiples, anfitrión con anillos, eclipses, amaneceres, ambas cámaras, cambio de reloj, cierre y reapertura de coordenadas. Comparar PERF.1 con la misma región y equipo. No cerrar 40.5 hasta completar la validación del usuario.

## Archivos

Los únicos archivos modificados son:

- `src/app/presentation/scientific-body-preview/scientific-body-preview.ts`
- `src/app/presentation/scientific-body-preview/sky-panel-402.ts`
- `src/app/presentation/infrastructure/colsurf-n1-local-night.ts`
- `src/app/presentation/scientific-body-preview/scientific-body-preview-surface-hf2-return.spec.ts`
- `scripts/auditar-genesis-39-1-hf2.spec.cjs`

Nuevos:

- `src/app/simulation/astronomy/sky-host-405.ts`
- `src/app/simulation/astronomy/sky-host-405.spec.ts`
- `src/app/presentation/scientific-body-preview/scientific-body-preview-host-405.spec.ts`
- `src/app/presentation/infrastructure/colsurf-host-phase-405.spec.ts`
- `scripts/audit-sky-405.cjs`
- `docs/audits/40.5/informe.md`
