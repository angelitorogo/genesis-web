# GENESIS STARVIS.2R5k — Informe de corrección de parpadeo estelar

## Incidencia
En determinadas estrellas convencionales aparece una figura oscura poligonal que parpadea sobre la fotosfera al variar el encuadre. Tras STARVIS.2R5g/R5i coexistían dos geometrías superpuestas del mismo radio:

- una **fotosfera visible** con `ShaderMaterial.transparent = true` y `depthWrite = false`, aunque la salida alfa ya era casi opaca;
- una **malla auxiliar** que solo escribía profundidad en el mismo lugar, con `polygonOffset`.

La proximidad de ambas superficies ocasiona un riesgo razonable de conflicto de profundidad y clasificación opaca/transparente. La reproducción en vídeo apoya este diagnóstico, pero la eliminación definitiva requiere prueba visual WebGL2.

## Cambios

- En `system-scene.ts` se elimina **por completo de la ruta de renderizado** la creación y agregación de `photosphereDepthOccluder`, su material y su `depthOccluder` dentro de los bindings LOD.
- La **fotosfera visible** usa directamente el contrato `STELLAR_SOLID_PHOTOSPHERE_DEPTH_STARVIS2R5K` (`transparent: false`, `depthWrite: true`, `depthTest: true`, `FrontSide`). Se renderiza en la cola opaca de Three.js.
- `gl_FragColor` recibe alfa `1.0`, manteniendo el gradiente de color en el borde. Los sprites de corona, aureola, bloom y destello siguen siendo transparentes/aditivos.
- El LOD cambia únicamente la geometría de la fotosfera, sin otra malla que sincronizar.
- La escena compacta y todos los parámetros de brillo, tamaños, velocidades, iluminación y sistemas orbitales se mantienen.
- El módulo histórico `system-scene-stellar-depth-occlusion-starvis2r5g.ts` permanece en el proyecto únicamente por compatibilidad de árbol de archivos: **ya no se importa ni se usa en la escena**. No requiere eliminación manual.

## Regresiones cubiertas

- Shader con material opaco y profundidad.
- Alfa sólido `1.0`, sin reducción del contorno hacia fondo negro.
- Ausencia de oclusor de segunda geometría en construcción y LOD.
- Selección por raycaster.
- Preservación de sprites de halo/bloom/glare/aureola.
- Invariancia del renderizador de compactos.

## Verificación en esta copia

- `node scripts/auditar-genesis-starvis2r5k.spec.cjs`: **13/13** comprobaciones pasadas.
- Análisis de sintaxis TypeScript de los cuatro archivos TS afectados: sin diagnósticos de parseo.
- **No ejecutados**: tests Angular, compilación completa del repositorio ni render WebGL2; esta copia de trabajo no contiene `node_modules`.

Los auditores históricos R5g/R5i (y los anteriores R3/R4 que exigen transparencia de fotosfera) describen deliberadamente la arquitectura ya sustituida. **No sirven para certificar R5k** y pueden fallar al buscar el antiguo prepaso o el alfa de R5i. Utilizar el auditor nuevo y los tests orientados.

## Prueba manual WebGL2

1. Abrir el sistema donde se grabó el artefacto, desactivar la visibilidad de cuerpos menores si se desea, mantener la cámara fija unos segundos y después orbitar lentamente.
2. Verificar que no aparece la figura oscura poligonal.
3. Situar un planeta detrás y delante de la estrella: oclusión correcta en el primer caso y visibilidad en el segundo.
4. Aproximarse y alejarse para forzar transiciones LOD sin destellos oscuros ni fisuras.
5. Confirmar que el borde sigue siendo del color de la estrella y que halo, corona y destellos conservan su aspecto aprobado.
