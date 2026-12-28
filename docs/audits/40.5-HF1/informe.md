# GENESIS 40.5-HF1 — Proyección local del sistema anular del anfitrión

## Base y diagnóstico

Base FASE40-BASE, incrementales 40.1 hasta HF6-HF1 (HF6 ZIP corregido), 40.2 y HF1, ARCHFAST.4, 40.3 y PERF.1, 40.4 y HF1, 40.5. Reconstrucción de 4069 archivos, verificada byte a byte contra la última entrada de cada ZIP. No se toca el archivo científico, la generación ni la persistencia. Los radios de las bandas de RINGVIS son una reconstrucción de presentación (`presenceAuthoritative: false`), no una medición de densidad o espesor real.

La ficha usa `viscorbLocalOrbitLayoutV1` y los semiejes en radios planetarios. En el cielo lunar, `hf11r1HostGeometry` ya devuelve el vector del ojo y la distancia física al centro en los mismos radios. Sin embargo, `hostSkyProjectionHF1` imponía una envolvente completamente exterior al observador: limita `sin(angle)` según el radio máximo del sistema anular. Así la vista puede colocar al ojo artificialmente fuera de los anillos incluso si su distancia física cae dentro de ellos. El compositor HF11R5 también supone envolventes exteriores al calcular el recorte de profundidad.

## Solución

- `colsurf-host-ring-local-405-hf1.ts`: reutiliza la proyección exterior HOSTVIS y sustituye, en la región local, la relación distancia/escala por la distancia física al ojo en radios planetarios. Se conserva la geometría nativa del globo, las bandas, sus huecos, el plano inclinado, las atmósferas y el resto de capas incluidas. Todo el grupo recibe una única transformación de semejanza. La esfera envolvente puede contener el ojo. No se elimina ninguna banda por estar al exterior de la órbita lunar.
- Dentro del radio exterior nominal de los anillos naturales se usa `distance/scale = physicalDistance`. Entre 1 y 1,25 veces ese radio se interpola suavemente hacia la proyección HOSTVIS anterior (decisión óptica de transición, no parámetro científico). Fuera de esa región la proyección HOSTVIS es exactamente la misma. Si no hay geometría física suficiente o la posición intersectaría la envolvente sólida, se conserva la ruta anterior.
- `colsurf-n1-local-night.ts`: mantiene el mismo objeto para malla, plano visual de RINGVIS/HF4, radio óptico de eclipse y proyección del anfitrión usada por HF5R5. No modifica la autoridad del plano físico ni sus transmisiones. Una envolvente que contiene el ojo se considera angularmente de cielo completo para el descarte de objetos; el terreno y la malla concreta siguen determinando los píxeles visibles. No hay un disco de eclipse de 180°: el ocultador sólido sigue siendo el globo real proyectado.
- `colsurf-n2-hf11r4-sky-compositor.ts`: para los casos locales permite ajustar el near del pase celeste aislado a partir de la distancia a la banda más próxima, con límite numérico positivo. La cámara de terreno no cambia. Conserva el orden y las capas del compositor. No introduce pases nuevos ni un nuevo shader. Si la envolvente está dentro del frustum solo por contener el ojo, no se descarta al mirar en sentido contrario al planeta.
- `scientific-body-preview.ts`: la dirección óptica HF6 de las lunas hermanas de un anfitrión anillado utiliza el ángulo realmente ajustado por el visor, incluida la limitación HOSTVIS exterior ya existente. Se conserva el ángulo solicitado por HF11R2 por separado para no aplicar dos veces la transición. Esto permite continuidad de las direcciones HF6 al atravesar el límite de proyección local. No modifica órbitas ni direcciones físicas. El panel existente indica región radial y altura respecto al plano anular; estar radialmente dentro de una banda no significa estar en una capa de partículas, cuyo espesor no está resuelto.

## Pruebas ejecutadas

| Auditor | Resultado |
|---|---:|
| audit-host-ring-local-405-hf1.cjs | 90589 |
| audit-sky-405.cjs | 62018 |
| audit-sky-404-hf1.cjs | 61224 |
| audit-sky-404.cjs | 83988 |
| audit-sky-403.cjs | 3546 |
| audit-sky-402.cjs | 11006 |
| audit-sky-401.cjs | 53545 |
| audit-host-projected-reflection-hf5r5.cjs | 18470 |
| audit-sibling-orbit-hf6.cjs | 96120 |
| audit-ringvis1-hf4.mjs | 8842 |
| audit-surface-open-perf-403.cjs | 12616 |
| auditar-genesis-colsurf-n2-hf11r3.spec.cjs | 47004 |
| auditar-genesis-colsurf-n2-hf11r5.spec.cjs | 399524 |
| auditar-genesis-colsurf-n2-hf14.spec.cjs | 9653 |
| auditar-genesis-colsurf-n2-hf15.spec.cjs | 41628 |
| auditar-genesis-colsurf-n2-hf15r1.spec.cjs | 2136 |
| auditar-genesis-colsurf-n2-hf16.spec.cjs | 2449 + 737 + 3 |
| audit-starvis-surf2.mjs | 37451 |
| audit-starvis-surf2-hf1.mjs | 460830 |
| audit-archfast4.cjs | 9287 |
| verify-architecture.mjs | 1522 archivos TS; 6 capas |

Auditor nuevo: comparación de rayos físicos y visuales de HF4 con bandas interiores/exteriores, distintos radios, huecos, inclinaciones y signos de altura. Incluye la ruta de proyección extraída del código de producción y el compositor real con dobles de escena/cámara/renderizador. Prueba numérica explícita de un rayo que apunta en dirección contraria al anfitrión: encuentra la banda exterior con la proyección local, no con la anterior. Tipado estricto aislado del núcleo superado. Transpilación sintáctica de los archivos TS modificados y nuevo spec superada. El spec con Three.js incluye la intersección de las mallas reales de anillos y la actualización de la instancia del anfitrión, pero no se ha ejecutado en Vitest en este entorno.

La auditoría de arquitectura inicial detectó que no se habían recreado las carpetas vacías de la base al extraerla. Restauradas las carpetas del ZIP original, pasó sin modificar código. El intento de typecheck completo está bloqueado por dependencias ausentes (Three.js, Angular, tslib, etc.); no equivale a compilación satisfactoria.

## Limitaciones y validación visual

- No se dispone de las entidades concretas de la partida de las capturas, ni de su distancia real al plano anular; las pruebas son casos sintéticos representativos. Las capturas de la ficha son a escala relativa y no bastan para determinar el espesor o la materia que cruza una órbita.
- El modelo anular sigue siendo de lámina fina, sin inventar espesor o huecos de resonancia. En una posición exactamente coplanar no se fuerza una banda visible ni una pared artificial. El recorte cercano usa un suelo numérico positivo.
- La escala óptica del anfitrión puede variar en la zona local: conservar simultáneamente una magnificación artificial exterior y la posición física del ojo dentro del mismo sistema de anillos no es compatible con una sola escala uniforme. Se prioriza la coherencia local. La magnificación exterior no se modifica.
- El compositor existente conserva ordenación por cuerpo de lunas hermanas frente al anfitrión. No se ha certificado una oclusión por profundidad individual entre cada segmento anular cercano y todas las lunas magnificadas. No se afirma que todas las composiciones complejas se hayan resuelto físicamente.
- Pendientes Angular/Vitest/Playwright y validación WebGL real, tiempos de apertura y paridad visual. Probar lunas I y II de las capturas en vista aérea y 360°, mirar hacia y en dirección opuesta al anfitrión, comprobar región radial, huecos, giro, eclipse y planetshine. Comparar una luna muy exterior con la versión anterior.

No se han modificado los algoritmos HF5R5, HF6, RINGVIS, la rotación 40.5, la óptica 40.4-HF1, PERF.1, ARCHFAST ni IndexedDB. No se necesita reindexación.
