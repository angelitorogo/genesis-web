# GENESIS COLSURF.3 — Informe de implementación

## Alcance y fuentes

Se implementa terreno colonial tridimensional exclusivamente en el **modal de inspección de colonias verificadas**, sin alterar los datos VIDA, la caracterización científica ni el Archivo. Se reutiliza `colvis3-native-terrain-t7i` (atlas ya proyectado sobre la malla anfitriona), `COLVIS.2` (huellas y anclajes físicos), `T7o` (contacto de edificios), `VISSURF` (material y color original), el renderizador Three.js y el encuadre óptico T7m.

## Contratos nuevos

- `colsurf3-colonial-geology.ts`: generador matemático determinista de relieve regional y cráteres de impacto. Familias: roca, regolito, hielo, volcánico y mixto. Su centro está preparado para construcciones, los cráteres evitan ese centro y su altura converge a la geometría base cerca del borde.
- `colsurf3-colony-landscape.ts`: una única malla circular radial que utiliza segmentos más densos cerca de la colonia, normales geométricas, materiales de su paleta, opacidad decreciente en el contorno, rocas instanciadas y accesos compactados. No genera un segundo planeta ni superficies rectangulares.
- `colvis3-native-terrain-t7i.ts`: conserva el atlas tonal T7l y crea/libera el paisaje local con el mismo ciclo de vida. No se modifica `SystemScene`.
- `scientific-body-preview`: inyecta información de geología y color disponible, bruma local únicamente con presión atmosférica conocida, dos vistas de cámara. Conserva `MOONCAD.3`, con velocidades orbitales por luna.

## Geografía y trazabilidad

Se heredan el tipo superficial y color de la ficha; las estructuras geológicas menores son **reconstrucciones deterministas**, no observaciones ni coordenadas científicas verificadas. El generador conserva las posiciones entre sesiones para igual semilla colonial. Una colonia de tipo extracción obtiene accesos compactados, sin inventar nuevas instalaciones científicas.

No existe en este contrato un mapa de elevaciones global con coordenadas absolutas certificadas para todas las colonias: por ello el paisaje es **consistente en su familia material**, pero no se afirma que sea una muestra exacta del texel orbital.

## Presupuesto de complejidad

La malla radial de radio máximo 120 huellas tiene normalmente 83 anillos y 96 sectores, unas 7.968 posiciones y ~15.700 triángulos (orden de magnitud), y un máximo de 135 rocas instanciadas. Sólo se construye en inspección. Una o dos cintas de acceso incluyen 30 segmentos cada una. Se reutiliza el atlas nativo de 512×512 y se liberan todos los recursos al cerrar. Las mallas no se regeneran por fotograma ni al girar la cámara. El parche se omite si la huella es demasiado grande respecto al cuerpo.

Estas son estimaciones del presupuesto de geometría, **no mediciones de GPU, memoria ni FPS**. Requieren pruebas reales en navegador y hardware del usuario.

## Verificaciones

- Auditor Node: determinismo, craterización, entorno, continuidad, presupuesto estructural y conservación de MOONCAD.3.
- Vitest: generador geológico, continuidad radial, construcción y liberación Three.js, geometría física y reproducibilidad.
- En el entorno de preparación no están disponibles los paquetes `three`, Vitest y Angular; por tanto, los tests Angular, E2E, build, WebGL2 y medidas reales de rendimiento **quedan pendientes**.

## Criterios de inspección visual

1. Aetor b: relieves ocres, accesos extractivos, rocas y cámara más cercana a un puesto avanzado.
2. Chakos A-10 IV: craterización lunar, relieve gris, bloques rocosos y asentamiento reconocible.
3. Aproximar y alejar: continuidad del suelo y sin cuñas, aparición de detalles y ausencia de superficies flotantes.
4. Reabrir: reproducibilidad.
5. Cerrar: retorno a escena original sin pérdidas de recursos o bruma residual.

## Limitaciones pendientes de aceptación en WebGL2

Las mallas reconstruidas son overlays de presentación sobre el cuerpo nativo; su aspecto visual, su integración con el relieve orbital y su relación con edificios deben revisarse en WebGL2 antes de dar la mejora por cerrada. El proyecto de referencia no contiene `node_modules`. La iluminación de estos nuevos materiales reutiliza las luces existentes del visor, no introduce físicas o estrellas nuevas.
