# GENESIS 39.9 — Reconciliación geométrica, continuidad geográfica y certificación integral de superficies

## Base y alcance real
Reconstrucción del proyecto a partir de GENESIS 39.6 y las entregas incrementales posteriores disponibles, hasta CRYOSURF.1-HF1. Los archivos de la última entrega se contrastaron byte a byte. No se dispone del HEAD del usuario ni de sus partidas. No hay un nuevo motor de terreno, interfaz, streaming planetario, cambio de semilla científica, dependencia o script de package.json.

## Inventario inicial y resolución
| Contrato | Estado inicial | Intervención 39.9 / estado final |
|---|---|---|
| Conectividad radial, índices canónicos, LOD conservador | Existente | Se conserva y se verifica conectividad, orientación y perímetros de los niveles alternativos mediante el planificador real. |
| Sellado perimetral HF9 | Existente | Se conserva; auditor histórico superado. |
| Contornos negros en terrenos secos | Incidencia visual pendiente | Se identifican causas potenciales concretas: base facetada, offset por pendiente, doble relieve orbital/local, acondicionamiento de derivadas. Se corrigen dentro de su ámbito; falta confirmar la causa dominante y el resultado en el renderizador del usuario. |
| Cartografía | Parcial: distintos consumidores y convenciones | Selección compartida de atlas visible, stride, orientación, máscara HD y relieve base; consumo efectivo por geografía local, campo mineral, mapas ambientales, VOLSURF y CRYOSURF. |
| Regiones próximas | Parcial | Catálogo de grandes afloramientos anclado al cuerpo para regiones naturales secas regulares; conserva los demás detalles. No implica identidad exacta de todo el terreno entre centros ni streaming de parcelas. |
| Chunks y recursos | Existente, mejorable | Separación de atributos prestados antes de dispose; liberación explícita de instancias de roca. |
| Workers | Existente | Se mantienen pool, identificadores, descartes, cancelación y presupuestos; se añade prueba específica de resultados tardíos y cierre. |
| Independencia entre vistas | Parcialmente verificada | Pruebas nuevas con dos consumidores de sectores, dos renderizadores, zoom y cierre, pendientes de ejecución con las dependencias completas. |
| Memoria/FPS/responsive | No certificado | Se conserva presupuesto de caché y arquitectura de 39.8. No se dispone de medición completa de rendimiento, fuga GPU, pérdida/restauración de contexto ni validación responsive. |

## Geometría y sombreado
La exploración superficial no activa el mapa de sombras del renderizador en el camino revisado; no se ha atribuido a shadow acne sin evidencias. No se modifica la luz para esconder las líneas. La base analítica esférica, ya existente para lunas regulares, se reutiliza en parcelas naturales secas de planetas cuando todos los vértices del globo pertenecen a la misma esfera (tolerancia relativa 1e-6). Se conserva la transición a la geometría real del globo en el perímetro. Se reutilizan las normales de ponderación angular en el terreno natural seco. El parche seco planetario con geología global deja de heredar mapas de normal y bump orbitales y el polygonOffset por pendiente; conserva caras exteriores, profundidad, color, materiales emisivos y microdetalle. El nuevo fragmento de micronormales trabaja con derivadas relativas, límite de perturbación y atenuación de incidencia rasante. No se toca el camino acuático ni el shader estelar. No se certifica que las líneas reales hayan desaparecido.

## Cartografía
`surfaceClassAtlases399` valida la máscara HD realmente visible y conserva el atlas base de relieve óptico; `surfaceMineralSamplerFromSource399` usa la misma orientación vertical para la clase y el relieve, interpolando con las convenciones del muestreador existente. Se mantiene la firma histórica por defecto de `createSurfaceMineralSampler39` para otros consumidores. El color mineral y las nubes siguen usando el atlas base. La identidad de la caché ambiental incluye flipY. Se reutiliza el desarrollo local de longitud continua en parches secos naturales que no contienen el polo; los mapas siguen muestreando polos y meridiano con sus reglas. Los casos con polo dentro del parche no se dan por resueltos visualmente. El cambio puede corregir la clase o el tono reconstruido de una región que antes se muestreaba con orientación o resolución incorrectas. No altera datos científicos.

## Regiones solapadas
El catálogo `spatialRocks399` utiliza una rejilla de seis caras proyectada al cuerpo, semilla geográfica y posición de celda con jitter determinista. Corrige el exceso de densidad de las esquinas de las caras mediante el jacobiano de área. Los identificadores, variantes y direcciones de grandes afloramientos son independientes del centro, dentro de los límites de consulta. La integración usa los afloramientos OUTCROP en regiones naturales secas regulares, radio angular de consulta <= .045, y valida contacto, caminos, terreno y exclusiones previas. Las escalas, orientación y aceptación final siguen dependiendo en parte de la reconstrucción local (pendiente y apoyo); no se asegura coincidencia exacta de cada roca colocada ni de todas las elevaciones y detalles entre dos parcelas. Se mantiene la dispersión de grava, piedras pequeñas, lugares construidos, terrenos irregulares y húmedos. Cambian los grandes afloramientos visuales de parcelas elegibles; no cambian coordenadas de colonias ni semilla persistida.

## Recursos y concurrencia
Los sectores toman prestados los BufferAttributes de la malla canónica. En la liberación se retiran esos atributos antes de llamar a dispose del BufferGeometry de cada sector; se conserva su índice propio hasta dispose. El mismo principio se aplica al proxy de raycasting. Las InstancedMesh de rocas liberan sus propios buffers de instancias. La malla canónica conserva su propietario, materiales, contactos, índices, comportamiento de cámara y gestión del LOD. No se modifica el pool ni el presupuesto de 39.8. Las nuevas pruebas con fake Worker llaman a la implementación real del pool; el auditor histórico usa Worker real de Node. No se ha certificado el ciclo completo de varias vistas Angular, todos los recursos GPU ni los cambios de cuerpo reales en navegador.

## Resultados ejecutados en esta reconstrucción
| Comprobación | Resultado |
|---|---|
| audit-surface-399.mjs | 2.165.621 comprobaciones CPU; dos escalas, 430.080 triángulos, 216.386 vértices, 10 bandas, 8 LOD alternativos, 96 candidatos de afloramiento coincidentes, máximo 32 por consulta en los casos evaluados. Los triángulos se generan con el layout/índices reales, alturas de prueba, planificador y normales reales. No es una generación íntegra de superficie en Three.js. |
| audit-surface-398.mjs | 20 comprobaciones, 25.600 triángulos; paridad con Worker real Node. |
| audit-surface-rim-hf9.mjs | 123.470 comprobaciones geométricas. |
| audit-environment-396.mjs | 232.055 comprobaciones. |
| audit-volsurf1.mjs | 94.120 comprobaciones, mapa idéntico Worker/generación directa. |
| audit-volsurf1-hf1.mjs | 67.599 comprobaciones. |
| audit-volsurf1-hf3.mjs | 14.427 comprobaciones. |
| audit-cryosurf1.mjs | 524.310 comprobaciones. |
| audit-ringvis1-hf4.mjs | 8.842 comprobaciones. |
| audit-starvis-surf2-hf1.mjs | 460.830 comprobaciones. |
| TypeScript estricto | Superado para los módulos matemáticos, cartográficos y de entorno sin dependencias externas. No equivale al typecheck de Angular. |
| Arquitectura | Superada, 1.485 archivos de producción. En la reconstrucción faltaba el directorio requerido src/app/observation (no incluido en ZIP base); se creó vacío exclusivamente en la copia de prueba para poder ejecutar el auditor. No forma parte de este parche. |
| GLSL | Compilación y enlace aislados del fragmento de micronormales con armazón GLSL 330 en OpenGL 4.5 Mesa 25.0.7. No se ha compilado el material completo de Three.js/WebGL2. |

El tiempo de normales de las dos mallas de prueba (216.386 vértices acumulados) fue 358,3 ms en una ejecución concurrente con otros auditores. No es una medición comparativa de tiempos de carga. El muestreo HD más relieve base puede tener coste adicional. No se han medido medianas antes/después, FPS, draw calls o GPU del proyecto; el objetivo de <=5% de regresión sigue pendiente.

## Pruebas nuevas no ejecutadas
- `surface-continuity-399.spec.ts`: integración real del parche, máscaras, continuidad de UV, afloramientos y material.
- `surface-views-399.spec.ts`: independencia de consumidores de chunks y dispose.
- `environment-workers-399.spec.ts`: cancelación y resultados tardíos.
- `e2e/surface-continuity-399.spec.ts`: rasterización real WebGL de índices canónicos y LOD alternativos con el fragmento nuevo, dos contextos independientes, lectura de píxeles y cierre. Es una prueba controlada con alturas planas, sin atmósfera o eclipse, no una prueba end-to-end de todas las rutas de interfaz.

No se dispone de node_modules, Angular, Three.js y Vitest completos. Chromium no pudo inicializar su contexto WebGL. No se ejecutó el build, las pruebas Angular/Vitest o Playwright completas. La validación en Gliaroria b/c, Xephus A-3, superficies acuáticas, coloniales, otros cuerpos, memoria/FPS, resoluciones responsive y pruebas simultáneas integrales permanece pendiente. No cerrar la fase 39 hasta superar estas comprobaciones y la validación visual del usuario.

## Archivos
Producción modificada: `colsurf6-geography.ts`, `colsurf6-native-patch.ts`, `colvis3-native-terrain-t7i.ts`, `surface-chunks-render-398.ts`, `surface-cryosurf1.ts`, `surface-global-geology-39.ts`, `surface-volcanism-volsurf1.ts`, `environment-cache-398.ts`, `environment-world-396.ts`.
Producción nueva: `surface-spatial-rocks-399.ts`, `surface-terrain-normal-399.ts`. Tres specs unitarios/de integración, una E2E, auditor CPU y este informe. Ningún archivo de producción de STARVIS, GASVIS, RINGVIS, iluminación astronómica o shaders de lava/hielo se sustituye. Los consumidores de sus máscaras volcánicas/criogénicas sí se reconcilian cartográficamente.
