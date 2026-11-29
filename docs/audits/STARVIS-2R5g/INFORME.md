# GENESIS STARVIS.2R5g — Corrección de oclusión estelar

## Incidencia

Planetas ubicados detrás de una estrella convencional podían aparecer visibles a través del disco de la fotosfera. El problema se observó en el sistema Shianaos.

## Diagnóstico de código

STARVIS.2R3 introdujo una fotosfera con `ShaderMaterial({ transparent: true, depthWrite: false })` para suavizar el contorno. En Three.js, las mallas transparentes se dibujan después de las opacas. Aunque su `depthTest` está activo, el disco no había escrito profundidad antes de que se dibujara el planeta. El píxel del planeta quedaba en el framebuffer y después se mezclaba con la fotosfera.

## Corrección

La fotosfera mantiene su material con alfa y la corona/halo se mantienen aditivos. Se añade un único prepaso de profundidad **sin color**, con material opaco `colorWrite:false, depthWrite:true, depthTest:true`. Reutiliza geometría y transformaciones de la fotosfera. La escritura de profundidad en la primera cola impide mostrar planetas ubicados detrás del disco estelar; el shader de brillo continúa dibujándose después, con los mismos gradientes y efectos.

El nuevo prepaso se sincroniza únicamente cuando cambia el LOD de la fotosfera. No se asignan geometrías ni materiales por fotograma. Se deshabilita su participación en raycast y su material se libera con el conjunto de recursos de escena.

## Alcance

Solo estrellas convencionales de `SystemScene`. Las estrellas compactas y sus pipelines de laboratorio no se modifican, tampoco planetas, fichas, órbitas, intensidades, velocidad, datos científicos o IndexedDB.

## Validación

- Auditor orientado a contratos de oclusión: comprobación estática/sintáctica.
- Vitest orientado: materiales y orden de dibujo, paridad LOD, selección por raycast.
- Regresiones de escena/LOD y auditorías anteriores.
- **Pendiente de ejecutar en el repositorio completo:** pruebas Angular, build, E2E y validación WebGL2 sobre Shianaos (planeta por detrás y por delante).

Nota: las pruebas estructurales y sintácticas no sustituyen un test con un framebuffer WebGL2 real. La validación visual es imprescindible antes de cerrar la incidencia.
