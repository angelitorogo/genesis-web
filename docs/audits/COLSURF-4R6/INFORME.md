# GENESIS COLSURF.4R6 — Atlas mineral nuevo y apoyo de rocas sobre terreno real

## Diagnóstico reproducido

- En COLSURF.4R5-HF1 solo se retocaron escalas de muestreo y coeficientes del **mismo atlas anterior**; no se recuperó una textura nueva y la mejora no fue apreciable.
- Las rocas se situaban según `sqrt(R²-(r·footprint)²)-R`, una **esfera matemática** que no tiene por qué coincidir con la malla nativa del mundo ni con las escalas de lunas irregulares. El resultado podía ser roca suspendida.

## Cambios de la corrección

1. `colsurf4r6-mineral-atlas.ts`: atlas RGBA procedural **nuevo**, determinista, con canales de albedo granular, microaltura, depósitos/poros y rugosidad. Frecuencias 7/19/53/127/251, precálculo de nodos periódicos y sin `Math.random`.
2. `colvis3-native-terrain-t7i.ts`: integra el atlas nuevo en la textura y normal **de la malla nativa**. Tres escalas UV rotadas, muestreo con mipmaps y anisotropía, material mineral más definido a escala local y media, sin superficies o anillos nuevos. Se suma la microaltura después de la altura base (no se sobreescribe).
3. `colsurf3-colony-landscape.ts`: calcula el suelo real mediante `THREE.Raycaster` sobre la superficie anfitriona. Convierte el impacto al espacio local de la colonia; coloca la parte más baja de cada roca ligeramente enterrada y **descarta las instancias sin contacto válido**. Admite escalas/anidamientos diferentes.
4. Desactivadas como en R4 las mallas históricas y accesos transparentes causantes de artefactos.
5. `colsurf4r6-mineral-atlas.spec.ts`: pruebas para determinismo y amplitud de los cuatro canales, contacto real en superficie elipsoidal escalada, base enterrada, descarte sin intersección y liberación del atlas.
6. Adaptados auditores históricos que comprobaban literales de versiones previas (`rockCount` o valores de shader), preservando el significado de sus contratos.

## Restricciones

- **Sin modificaciones** en cámara COLSURF.3R2.
- **Sin modificaciones** en fondo, bruma o cielo de COLSURF.4R5.
- No se dibuja ninguna segunda corteza ni faldón para el horizonte.
- No se modifica la geología persistente ni el modelo de ciencias.
- Se conserva un radio de detalle finito y fundido suave para evitar corte abrupto, con extensión de 120 a 175 huellas para mantener mayor superficie visible detallada.
- Atlas de 256×256 y 4 canales para limitar generación y memoria; se muestrea en varias escalas y usa mipmaps.

## Comprobaciones aisladas

- Auditorías estructurales COLSURF.3, .4, .4R1, .4R2, .4R3, .4R4, .4R5, .4R5-HF1 y .4R6: correctas.
- `tsc --strict --noEmit` de geología y atlas nuevo: sin errores.
- Generación real de atlas en Node: determinismo y desviación de canal 0 de aproximadamente 42/255 para semilla de prueba.
- Sintaxis TypeScript de los ficheros modificados validada.

## Validación pendiente

Este contenedor no contiene el repositorio completo ni sus dependencias de Angular/Three.js. Por tanto no se ha ejecutado `ng test` integral, `ng build`, E2E ni render WebGL real. Deben pasarse en el proyecto del usuario y comprobarse específicamente **Chakos A-10 IV** y **Aetor b** con rotación de cámara y diferentes distancias.
