# GENESIS COLSURF.4R4 — Diagnóstico audiovisual y corrección de regresiones

**Base:** COLSURF.4R3. **Cámara:** COLSURF.3R2, sin modificaciones.

## Fuentes examinadas (29/11/2026)

- `WhatsApp Video 2026-11-29 at 18.03.17.mp4` (6,90 s, 478×850): al girar la cámara sobre una colonia de planeta árido, el suelo se mantiene razonablemente uniforme, pero el cielo muestra una banda luminosa y nubosidad artificial que varían con la dirección de vista; aparece además un rectángulo blanco durante la grabación cuyo origen no puede determinarse inequívocamente solo con el vídeo.
- `WhatsApp Video 2026-11-29 at 18.03.19.mp4` (16,44 s, 478×850): en colonia lunar se observan bandas blancas y oscuras en el horizonte que cambian notablemente de ancho y posición con la rotación, separadas de la superficie texturada. El relieve óptico muy detallado también genera brillo y moteado angular.

## Causa localizada en la implementación

1. R3 creó otra malla opaca de horizonte (`horizonMesh`) con una superficie geométrica separada de la esfera nativa. Aunque se elevó ligeramente, las dos superficies se intersecan y muestran discontinuidades de oclusión, sobre todo al mirar con ángulos rasantes. 
2. R3 reemplazó el color atmosférico homogéneo por `CanvasTexture` en `scene.background`, creando una franja de gradiente asociada a la proyección de fondo, no a la atmósfera espacial de la escena. No corresponde necesariamente a las nubes físicas del planeta.
3. R2 introdujo derivadas de una altura sintética para alterar las normales del terreno nativo. A incidencia rasante, esas derivadas pueden exagerar el brillo y la variación aparente (no es una altura geométrica excavada).

## Corrección implementada

- Se **elimina completamente** `horizonMesh` (no solo `visible=false`) y su geometría/material/índices.
- El horizonte depende **exclusivamente de la malla nativa del cuerpo anfitrión**; ninguna segunda corteza visible.
- Rocas instanciadas limitadas al entorno próximo (máximo 24,2 huellas en la función actual), tamaño reducido, determinismo conservado.
- Se elimina `CanvasTexture` del fondo de inspección; el cielo vuelve al color óptico del perfil atmosférico con una única niebla uniforme del mismo tinte. Sin pseudo-nubes flotantes en fondo.
- Para la luna, se reduce la fuerza del relieve óptico y albedo granular y se sube el mínimo de rugosidad.
- Se limita la pendiente óptica máxima y se desvanece su efecto cerca de observación rasante para evitar anomalías en normales.
- Se actualizan auditorías R1/R2/R3 y tests de superficie nativa con los contratos correctos; **no se rebajan las pruebas de continuidad ni se toca la cámara**.

## Validación realizada en entorno aislado

- COLSURF.3: 56/56
- COLSURF.4: 32/32
- COLSURF.4R1: 21/21
- COLSURF.4R2: 29/29
- COLSURF.4R3, contrato sustituido: 8/8
- COLSURF.4R4: 26/26
- Parseo sintáctico TS de archivos del parche, comprobación de ZIP y SHA-256.

## Pendiente

La comprobación visual requiere el motor WebGL real y el proyecto completo; quedan pendientes las suites Angular/Vitest/E2E y el build. R4 no integra aún una topografía tridimensional científica compartida entre superficie orbital y colonia; **no se afirma** que un cráter/costa de la representación orbital ya tenga correspondencia geométrica exacta.
