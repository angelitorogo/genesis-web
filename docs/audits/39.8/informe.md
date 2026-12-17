# GENESIS 39.8 — Implementación integrada de alcance parcial

Base: 39.6-BASE más incrementales hasta HF9. Se mantiene la malla canónica para contacto, hidrología, infraestructura y sellado. Los sectores de renderizado reutilizan sus atributos y generan índices independientes en Worker; se mantiene el render original mientras se prepara la alternativa. La simplificación de bandas exteriores requiere terreno seco sin infraestructura, bordes idénticos y tolerancias geométricas y de atributos. La selección usa error proyectado e histéresis; puede conservar el render original cuando la subdivisión no resulta favorable. No se amplían los límites NAV.1.

Pool acotado de Workers con prioridad, cancelación, transferencia, timeout y fallback. Consumidores: plan de sectores, atlas PERF.1, atlas de materiales, mapas ambientales (256×128) y cobertura nival. Caché LRU CPU compartida de 32/64/128 MiB según perfil, máximo 32 entradas, para datos estáticos, planes e imágenes; las texturas GPU pertenecen a cada escena. Se conserva el modelo científico y la interfaz española. Se reutilizan las muestras de soporte nativo cuando la identidad y las transformaciones coinciden exactamente. No se recuperan escenas completas.

Validaciones ejecutadas: auditor nuevo, 20 comprobaciones, 25.600 triángulos, igualdad de bordes y paridad entre hilo principal y Worker real Node para terreno (plan de índices) y atlas de materiales. Auditor ambiental 232.054 aserciones; sellado HF9 123.470; auditor de arquitectura correcto (carpeta vacía observation restaurada en extracción). Compilación estricta aislada del Worker y cliente sin Angular. Los tests Vitest nuevos están incluidos, no ejecutados mediante Angular.

Limitaciones: no se ha trasladado la construcción completa del heightfield y la hidrología a Workers; tampoco existe streaming independiente de regiones vecinas ni reciclaje GPU entre visitas. La precarga aprovecha la selección y la preparación del plan tras la primera imagen, no una predicción de trayectoria completa. La caché no equivale a una caché integral de toda la región. Los bytes GPU de índices son estimaciones, no una medición de memoria total. No se dispone de dependencias Angular/Three instaladas ni acceso al registro para instalarlas. Build, E2E, integración visual WebGL, responsive y mediciones de tiempos/FPS en aplicación real pendientes. No se garantiza una mejora cuantitativa de rendimiento ni ausencia de regresiones visuales. No se considera cumplido el prompt en su totalidad.

## Archivos de entrega y hashes originales

- `docs/audits/39.8/informe.md`: nuevo
- `scripts/audit-surface-398.mjs`: nuevo
- `src/app/presentation/environment/environment-cache-398.ts`: nuevo
- `src/app/presentation/environment/environment-parallel-398-core.ts`: nuevo
- `src/app/presentation/environment/environment-parallel-398.ts`: nuevo
- `src/app/presentation/environment/environment-parallel-398.worker.ts`: nuevo
- `src/app/presentation/environment/environment-snow-material-hf4-396.ts`: c358f04da7cbf8a43e7c500e13bf709dae8bcdbc90647b5a9755c53e1b49a8c6
- `src/app/presentation/environment/environment-world-396.ts`: cc613cb748b9e8535da558e225b2d64aec77bc203a10884bea65416bc5277dcb
- `src/app/presentation/infrastructure/colsurf6-native-patch.ts`: 5ce44048fc9eb209023f04b3841a3d00b01faabf53fcdac0899a8bbba19b74c9
- `src/app/presentation/infrastructure/colvis3-native-terrain-t7i.ts`: 68cc14c378fbd5164fef41753b3337190aea7e14f742cf0611cee961afa084a0
- `src/app/presentation/infrastructure/surface-chunks-398.spec.ts`: nuevo
- `src/app/presentation/infrastructure/surface-chunks-398.ts`: nuevo
- `src/app/presentation/infrastructure/surface-chunks-render-398.ts`: nuevo
- `src/app/presentation/infrastructure/surface-material-cache-398.ts`: nuevo
- `src/app/presentation/infrastructure/surface-perf1-prewarm-39.ts`: 01c10a6172b324d5cf0b43108024375607e3889382d170fac5efb5eae85b4ae1
- `src/app/presentation/infrastructure/surface-resource-cache-398.ts`: nuevo
- `src/app/presentation/infrastructure/surface-rivers-39-5.ts`: ed18b78f6d14f9f1df006b622460fa9b3c6ec04b1f8ed016249d3c9c4068982f
- `src/app/presentation/scientific-body-preview/scientific-body-preview.ts`: 62bd86c51568f082370f06f4a22b2042b6bb1ebb8a07562ced975323d06fb2d6
- `src/app/presentation/surface-scene/surface-scene.ts`: 11a6d399d70b8ef36abb2e63c581df0a63e5bff1b7ea6bb5bd98cd19dbb996ca
