# GENESIS STARVIS.2R5m — Informe de implementación

## Objetivo

Introducir un efecto de lente gravitacional **no emisiva** alrededor de los agujeros negros aislados, oscuros y sin disco. La corona de distorsión ocupa exclusivamente el intervalo comprendido entre el horizonte aparente de radio `R` y el borde `1,3 × R` (30 % adicional de radio), con transición continua.

## Implementación

El fondo de la escena científica se representa mediante un conjunto de 700 estrellas procedurales en una geometría de puntos `THREE.Points`. Sobre su **mismo `THREE.PointsMaterial`** se instala una modificación del shader de vértices (`onBeforeCompile`) con tres uniformes: centros proyectados, cantidad de lentes y relación de aspecto. No se añade una malla ni otra capa de halo ni se captura la pantalla.

En cada fotograma, solo si hay agujeros negros aislados, se proyectan hasta tres centros de horizonte de sucesos mediante la cámara actual; se calcula el radio aparente del horizonte, teniendo en cuenta distancia y escala del objeto. El shader desplaza radialmente una estrella de fondo si:

- está **detrás** del agujero negro respecto a la cámara;
- su posición proyectada está dentro de la corona `R < r < 1,3R`.

La deformación es continua, nula en ambos extremos y máxima aproximadamente a mitad de la corona. Se mantiene el color y el tamaño original de los puntos. El aspecto `16:9`, `4:3`, etc. no convierte la lente en una elipse.

## Activación

La lente se registra exclusivamente cuando `compactHostKind === STELLAR_MASS_BLACK_HOLE` y `compactHostHasOrbitingPlanets === false`, coincidiendo con la ruta del agujero negro aislado **sin disco**. No se activa en compactos con disco activo, estrellas convencionales, púlsares ni en anfitriones con planetas.

## Limitación visual

El efecto de lente es un **desplazamiento óptico de puntos del fondo estelar**, no un trazador de rayos relativistas ni una captura de toda la escena. Por tanto, solo se nota al pasar estrellas de fondo cerca del borde del agujero negro. Si la corona no contiene ninguna estrella en esa orientación, permanece prácticamente invisible; el círculo oscuro y el borde discreto existentes siguen iguales.

## Rendimiento y preservación

- Sin textura/canvas/render target nuevo, sin nuevo contexto WebGL, sin malla extra.
- Material y 700 posiciones de estrellas del fondo originales, compartidos con la escena.
- Máximo tres lentes simultáneas; coste constante por estrella en GPU.
- Sin cambios en controles de cámara, datos científicos persistidos, jerarquía de iluminación, órbitas, LOD estelar ni sombras.
- Reutiliza los recursos de Three.js ya liberados en el desmontaje de la escena.

## Pruebas

`system-scene-black-hole-background-lensing-starvis2r5m.spec.ts`: zona R–1,3R, deformación radial, shaders y uniformes, proyección al mover la cámara, ausencia de efecto sin anfitrión, filtrado por profundidad y límites máximos.

`node scripts/auditar-genesis-starvis2r5m.spec.cjs`: invariantes de integración estructural.

**Limitación de validación**: la copia de trabajo no incluye `node_modules` ni permite comprobar la imagen final de WebGL2. La comprobación visual debe realizarse en el repositorio del usuario.
