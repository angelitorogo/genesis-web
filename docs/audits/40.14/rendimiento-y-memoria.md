# Rendimiento y memoria: protocolo reproducible

## Ejecutado

La auditoría 4014 recorre 1000 identidades de sistema con dos propietarios vivos del mismo reloj; comprueba que la identidad y el instante se conservan, que los propietarios se liberan y que los inactivos no superan 64. Comprueba 1000 lecturas de una muestra exacta de una órbita congelada y un cambio de parámetros de una órbita mutable. Se usa una WeakMap, no una colección fuerte de instantáneas. Esto certifica límites lógicos, no la memoria del navegador ni el tiempo de fotograma.

## Nueva prueba WebGL

`npx playwright test e2e/skymodel-4014-certification.spec.ts --project=chromium --workers=1`

Usa módulos de producción de reloj, eclipse y material estelar SURF2; 13 ciclos con dos escenas independientes, comprobación de píxeles, restauración de la iluminación, ausencia de errores de shader y estabilidad de `renderer.info.memory` y `renderer.info.programs` tras el calentamiento. Adjunta medidas de tiempo y recursos al informe Playwright. Es un banco gráfico controlado, no una certificación de toda la aplicación. No se ha ejecutado aquí por falta de Three.js y Playwright.

## Comparación 40.13-HF5 vs 40.14 en aplicación real

Usar mismo navegador, equipo, semilla, resolución y región, sin cambiar escala de render, con el mismo modo temporal y las mismas capas. Calentar primero. Realizar cinco aperturas de cada región y 20 ciclos de apertura/cierre; alternar región, cámara, cronología, etiquetas y estaciones, cerrar todas las vistas y registrar memoria. Para tiempos de apertura, consultar en DevTools:

```js
performance.getEntriesByName('GENESIS.39.5.PERF1.open').map(e => ({duracionMs:e.duration,detalle:e.detail}))
```

Guardar mediciones de ambas versiones. En Performance/Memory registrar trazas y heap snapshots tras calentamiento y tras ciclos; identificar acumulaciones persistentes (geometrías, materiales, texturas, listeners, workers y contextos), separar cachés esperadas de fugas. Registrar medianas de apertura y percentiles de duración de fotograma en navegación estable; usar una sesión sin extensiones y con hardware/aceleración equivalentes. Comparar con la dispersión de la base, no exigir una cifra FPS inventada. Una tendencia creciente repetida o una regresión reproducible exige investigar antes de cerrar.

| Escenario | Base apertura mediana / p95 fotograma | 40.14 apertura mediana / p95 | Heap y recursos tras cierre | Resultado |
|---|---|---|---|---|
| Hionen d superficie | Pendiente | Pendiente | Pendiente | Pendiente |
| Xephus A-3 luna y dos vistas | Pendiente | Pendiente | Pendiente | Pendiente |
| Yamum A-4 vista aérea | Pendiente | Pendiente | Pendiente | Pendiente |
| Escritorio/tableta/móvil | Pendiente | Pendiente | Pendiente | Pendiente |

No se afirma mejora de FPS ni ausencia de fugas GPU hasta ejecutar estas medidas.

Añadir las pruebas con auroras de HF4 (activas y desactivadas), porque la carga por píxel depende de la presencia de las cortinas. Incluir `e2e/sky-aurora-4013-hf4.spec.ts` en la certificación. El shader no se modifica en 40.14 y ha superado el enlace GLSL ES aislado, pero esto no constituye una medición de GPU ni una prueba de integración WebGL 2.
