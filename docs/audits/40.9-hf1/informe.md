# GENESIS 40.9-HF1 — Curvatura visual de la vista aérea

Base: 40.9 validada por el usuario. Cambios exclusivamente en la proyección de las cámaras aéreas (visor compartido de planetas, lunas y colonias y visor regional independiente). No se modifica la geometría del terreno, el radio, el algoritmo de posición, la detección de colisiones, el indicador de altitud ni el reloj.

La altura relativa h/R se obtiene del mismo muestreo local de terreno que usa el indicador de altitud y se conserva en la caché de la pose. Si falta el dato de terreno se adopta el límite óptico conservador, sin inventar una altura. El límite vertical pasa suavemente de 34° a 38° entre h/R=0 y 0,12; el horizontal de 60° a 66°. Se ajusta camera.zoom, no camera.fov. La magnificación cercana anterior puede estrechar más el campo. La cámara de mirada libre conserva su proyección propia. La distancia física, la elevación y sus extremos de zoom no cambian. El nuevo límite implica que al alejarse se abarcará menos terreno que anteriormente para una misma posición. No es una corrección de la curvatura física: es una limitación del efecto gran angular.

Ejemplo h=306,74 km y R=5.901,74 km: h/R=0,0519745, límite vertical=35,6011° para el visor de 38° y aspecto 1445/838. La proyección anterior permitía llegar a 59,7012° con zoom óptico 0,6 (extremo; no se conoce el zoom óptico de la captura).

Validado: compilación TypeScript estricta del módulo de cámara, 22.985 comprobaciones CPU y de controlador con dobles (auditoría específica). No se dispone de dependencias locales de Angular/Three.js/Vitest; pruebas de integración reales, build y WebGL pendientes. No se ha ejecutado una suite global.

Pruebas dirigidas: surface-aerial-camera-39.spec.ts y scientific-body-preview-surface-aerial-hf1.spec.ts.
