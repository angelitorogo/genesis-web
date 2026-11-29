# Informe técnico — GENESIS STARVIS.2R3

## Alcance y decisiones

### Iluminación
La fuente física no se modifica. El motor recoge el color óptico calculado por STARVIS.2R1 y mantiene una terna de colores **alineada con las tres mayores contribuciones** de luz en cada planeta, luna y cuerpo menor. Estas referencias se precalculan por sistema; se actualizan en el GLSL día/noche sin recrear colores por objeto y fotograma. La luz Three.js de las estrellas convencionales usa el mismo tono de presentación. Las enanas marrones reducen en un 32 % la contribución de inspección respecto del estado anterior, sin cambios en luminosidad física.

### Fotosfera y efectos
Se sustituyen las bandas basadas en azimut y latitud (con discontinuidades angulares) por patrones en normales cartesianas 3D; el borde suaviza alfa progresivamente. El halo mínimo para gigantes se amplía sin convertirse en radio sólido o de colisión, conservando la protección STARVIS.1.

### Compactos
La actualización del laboratorio usa un reloj visual compensado por el playback de días por segundo. La jerarquía ilustrativa es 2.2×, 4.4×, 10.5× y 15.5× para estrellas de neutrones, púlsares, púlsares de milisegundo y magnetares. Esto NO representa sus períodos físicos. Agujeros negros con planetas reutilizan el disco aprobado. Sin planetas se sustituye la quiescencia naranja por una silueta oscura con anillo de lente muy tenue; **no se trata de ray tracing gravitacional**.

### Órbitas
Se preservan semiejes físicos, eccentricidades y períodos. En sistemas simples y compactos, si la distancia proyectada entre corredores es insuficiente, se aplica una escala visual local a las posiciones **y a sus órbitas** mediante linearScenePerAu. Se mantiene un margen entre periapsis/apoapsis de planetas adyacentes con su envolvente lunar. Las lunas separan aditivamente la distancia visual local y garantizan despeje del planeta en periapsis. Este último espaciado evita crecimiento exponencial en anfitriones con muchos satélites. La cámara reconsidera el radio exterior presentado al abrir la escena.

### Regresiones
La luna pública con anfitrión ausente se omite de la proyección compacta (fail closed); las lunas legítimas siguen su proyección normal. La prueba de selección se actualiza a «Anfitrión», sin reintroducir inglés. Los auditores de R1/R2 se ajustan exclusivamente a los nuevos nombres de los contratos sustituidos.

## Límites
No se certifica visualmente WebGL2 aquí. No hay distorsión real por lente gravitacional de imágenes de estrellas: el anillo es una representación estilizada. El espaciado de corredores planetarios es visual, y bajo alta excentricidad puede requerir un encuadre más amplio; no se altera ni se certifica la estabilidad gravitatoria. La batería completa Angular, compilación y pruebas E2E debe ejecutarse en el repositorio original con dependencias.
