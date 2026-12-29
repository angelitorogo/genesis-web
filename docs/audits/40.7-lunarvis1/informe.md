# GENESIS 40.7-LUNARVIS.1

Base: reconstrucción local de FASE40 + incrementales de 40.1 a 40.7-HF10 recuperados. No se modifican datos científicos, identificadores, períodos, semillas, persistencia, configuración ni dependencias. Se conservan las vías de proyección de gigantes gaseosos, gigantes helados y mini-Neptunos.

## Diagnóstico

VISCORB.1b normalizaba las lunas contra la mayor del grupo y un mínimo visual de 0,0187 unidades de escena, sin referencia al radio físico del anfitrión; la escena en seguimiento obtenía sus ratios a partir de guías ya adaptadas. En el cielo lunar, HF11R2 aplicaba una magnificación de 2,5 a 8 al anfitrión, con mínimo angular; además se magnificaban y desplazaban ópticamente las lunas hermanas. El cielo del planeta ya disponía de la geometría física SkyModel 40.2. Estos tres contratos podían producir proporciones incompatibles.

## Contrato nuevo

- Mundo sólido identificado por estilo físico de superficie y ausencia de envolvente gigante, con radio terrestre positivo conocido. Incluye rocosos, oceánicos, helados sólidos y volcánicos. Si faltan datos o los radios implican intersección se conserva la presentación anterior; no se inventan elementos orbitales.
- Vista global: conserva las guías, corredores, contribuciones orbitales y separación aprobados. Para cada luna sólida se calcula `radio físico en UA × regla visual de su órbita`, con la envolvente anterior como techo de seguridad. Las proyecciones compactas y circumbinarias consumen la misma regla. La vista global sigue siendo adaptativa, no a escala física integral.
- Inspección 3D y fichas: radios lunares y elipses se obtienen mediante una única regla por anfitrión, derivada de sus semiejes y excentricidades físicos. En seguimiento se deshace la regla individual de la vista global antes de aplicar la local. El diámetro visible no tiene mínimo lunar ficticio. Se conserva un mínimo de legibilidad del anfitrión (0,18 unidades, limitado por la separación disponible), por lo que un sistema muy amplio puede seguir mostrando el planeta ampliado respecto a sus satélites. La proporcionalidad exacta se mantiene entre los radios de las lunas y sus distancias al centro, y entre las distintas órbitas. No se promete escala física integral en la presentación 3D.
- Cielo: desde las superficies sólidas, el radio angular de los discos es el físico calculado para el observador: `asin(r/d)`, tras aplicar paralaje y posición superficial. El anfitrión y las lunas hermanas dejan de utilizar magnificación y desplazamiento angular arbitrarios. Los anillos naturales usan su geometría relativa física, no la distancia reconstruida de la ficha. Se mantiene la protección near/far y de envolventes de anillos, que puede limitar el tamaño óptico en casos extremos. Atmósfera, orientación, fases y máscaras de iluminación conservan sus consumidores anteriores.
- Selección: se calcula el proxy local a partir del tamaño de disco final antes de imponer el mínimo de selección existente. No se escala de nuevo el mínimo global. Se mantienen los límites de cámara y controles. No se crean geometrías adicionales por fotograma.
- Fuera de alcance: modificar órbitas físicas, garantizar coincidencia temporal entre visores abiertos con épocas independientes o recalibrar globalmente el motor de eclipses/reflexión. El cálculo de eclipses ópticos puede cambiar al corregir un disco visible; la geometría física no cambia.

## Validación efectivamente ejecutada

| Auditoría CPU | Comprobaciones |
|---|---:|
| LUNARVIS.1 (geometría, controlador real, despacho de ficha y cielo con dobles) | 18.753 |
| HF10 | 1.664 |
| HF9 | 60.499 |
| HF8 | 126 |
| HF7 | 1.473 |
| HF6 | 62.996 |
| HF5 | 3.258 |
| HF4 | 47.972 |
| HF2/HF3 | 26.514 |
| 40.7 | 32.636 |
| 40.6 | 116.600 |
| 40.5 | 62.018 |
| 40.4 | 83.988 |
| 40.4-HF1 | 61.224 |
| 40.3 | 3.546 |
| 40.2 | 11.006 |
| 40.5-HF2 | 39.709 |
| 40.5-HF1 | 90.589 |
| 40.1-HF6, órbitas hermanas | 96.120 |
| VISCORB.1a / 1b | 31 / 30 |

Todas las auditorías indicadas terminaron con código 0. Arquitectura: 1.528 archivos TypeScript de producción, 6 capas. Comprobación estricta aislada del helper y del controlador mediante tipos de contrato y dobles, además de transpilar los archivos afectados. Se añaden cuatro casos Vitest al nuevo fichero `viscorb-lunarvis1.spec.ts` (pendientes de ejecutar con las dependencias del proyecto). Dos auditorías VISCORB históricas se adaptan únicamente a la expresión condicional que conserva su rama original.

## Pendiente

No se dispone aquí de las dependencias Angular/Three/Vitest/Playwright instaladas ni de la base IndexedDB de la partida Xephus. No se han ejecutado el build completo, la suite Angular/Vitest/Playwright ni la validación real de WebGL. Las capturas son el caso visual de referencia, no proporcionan radios ni distancias numéricas. No se afirma que todas las lunas serán mayores desde el planeta; algunas deben ser pequeñas. Probar Xephus A-3 y las dos lunas con la misma época y campo de visión, observar el tamaño relativo, seguimiento, zoom, fases, eclipses, anillos, superficies y un gigante de control. Si los datos físicos son anómalos, diagnosticarlos sin cambiar la semilla ni reindexar.
