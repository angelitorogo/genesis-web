# GENESIS COLSURF.6J-HF2 — Nubosidad visible en el horizonte (2026-11-30)

## Reproducción y diagnóstico

El vídeo recibido, de unos 15,6 s, muestra un cielo azul sin bancos nubosos reconocibles al cambiar el encuadre, aunque la imagen orbital muestra nubosidad blanca cerca de la marca colonial.

En HF1 la posición de los sprites se calculaba **una sola vez con la cámara del primer fotograma**. Cuando el usuario modificaba el zoom óptico o el ángulo después, las nubes podían quedar fuera del campo visible. Además, el `hash` usado para dispersión devolvía ocasionalmente valores negativos por no aplicar `>>>0` al final, degradando las coordenadas y escalas.

## Cambio estructural

- Se elimina la dependencia del primer `updateFrame` para posicionar las nubes.
- `colsurf6HorizonCloudLayoutHF2` produce bancos deterministas en una corona en coordenadas **locales del planeta**, alrededor del enclave, no en coordenadas de la pantalla.
- Se mantiene el rumbo aproximado del banco nuboso cuando el atlas identifica una nube próxima. Cuando la región está bajo nubes se permite cobertura en ambos lados del horizonte.
- El primer zoom ya no decide dónde permanecen las nubes: el mismo grupo sirve para las vistas de colonia y panorámica.
- Se corrige el hash firmado para que tamaños y distancias nunca salgan de los rangos válidos.
- Se permite la nube registrada por el atlas de un planeta tenue (>=500 Pa) aunque su presión sea inferior a 7 kPa. No se generan nubes en lunas, en vacío ni en regiones que el atlas clasifique como CLEAR.
- El indicador `colsurf6CloudDiagnosticsHF2` se conserva en el `userData` del emplazamiento y se imprime una vez al abrir: clasificación, cobertura y bancos creados. El recuento `visibleCentres` se actualiza al cambiar el ángulo, sin mover nubes.

## Lo que NO cambia

- `scientific-body-preview.ts` no se modifica: encuadre, zoom, cámara orbital y controles permanecen intactos.
- Tampoco se modifican terreno, rock meshes, arquitectura, persistencia ni modelos ambientales.
- Se conservan las máscaras de nubes del atlas orbital de HF1, con la misma clasificación regional en cuatro estados.

## Tests

- Nueva prueba `colsurf6j-hf2-horizon.spec.ts` para posiciones y tamaños, múltiples semillas, vista panorámica en más de un azimut, inmovilidad de la nube ante giro/zoom y exclusión de cielos limpios y cuerpos sin atmósfera.
- Test previo de HF1 actualizado: la exigencia de que **todos** los sprites estuvieran dentro del primer encuadre contradecía el requisito de que permaneciesen fijos a la geografía. El nuevo contrato verifica posiciones fijas y diagnóstico, no seguimiento artificial de pantalla.
- Auditoría HF2 de 28 comprobaciones, además de las regresiones previas.

## Limitaciones de validación

- No se ha ejecutado Angular, Vitest/Three.js ni WebGL en esta sesión: el ZIP fuente disponible no contiene `node_modules`.
- La proyección numérica de horizonte valida geometría aproximada, pero no representa una captura WebGL final. Requiere inspección en los mismos planetas de referencia.
- Si todavía no aparecen nubes, abrir la consola del navegador y revisar `[GENESIS COLSURF.6J-HF2] Nubosidad colonial` permitirá diferenciar una región `CLEAR`, un dato no disponible o bancos colocados fuera de lo visible.
