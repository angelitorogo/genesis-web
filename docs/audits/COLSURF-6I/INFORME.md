# GENESIS COLSURF.6I — Rocas orgánicas y estabilidad de la colonia

## Origen técnico comprobado

- COLSURF.6H utilizaba `IcosahedronGeometry(1,1)`, `DodecahedronGeometry(1,0)` e `IcosahedronGeometry(1,0)` para el campo de rocas. La deformación por índice y las geometrías no soldadas producían caras planas y aristas visibles.
- El contacto T7o colocaba los edificios contra la **esfera nativa** antes de construir el terreno COLSURF.6H. No reconciliaba después los módulos con la **superficie local renderizada**. La inspección podía mostrar partes enterradas y parpadeos por oclusión dependiente del ángulo.
- Las placas hexagonales oscuras de las capturas corresponden, al menos en el caso de la arquitectura reptiliana de COLVIS.2, a piezas reales con `role: FOUNDATION` y material `DARK`, no a ayudas de depuración. No se eliminan: se integran ópticamente solo durante la inspección.
- `frustumCulled` ya estaba desactivado en los InstancedMesh arquitectónicos relevantes. Desactivarlo otra vez no solucionaría la intersección con el terreno.

## Cambios realizados

1. **Rocas orgánicas**: nueva fábrica `colsurf6i-organic-rocks.ts`, icosfera indexada con vértices soldados por coordenadas, ruido multiescala, escala anisótropa, achatamiento gravitatorio, normales recalculadas y colores minerales por vértice.
2. **Familias y LOD**: grava, cantos y afloramientos. Resolución diferenciada cerca/lejos, LOD estático por distancia espacial al origen de la colonia y sin transiciones dependientes del ángulo de cámara. Recursos instanciados; dos variantes morfológicas por lote.
3. **Distribución natural**: grupos espaciales deterministas, variación por sedimento, pendiente y roca, exclusión de caminos, alejamiento de megabloques y protección del núcleo colonial.
4. **Contacto exacto**: interpolación baricéntrica del triángulo realmente renderizado del mismo parche COLSURF.6H; sin aproximación esférica ni alturas fallback arbitrarias. Apoyo y enterrado controlado.
5. **Reconciliación posterior de arquitectura**: `colsurf6i-colony-stability.ts` compara hasta nueve puntos de apoyo de cada instancia COLVIS con el terreno **después** de crear el parche. Modifica solamente las instancias que colisionan, dentro de un límite de seguridad; recalcula bounding box y sphere, y restaura matrices originales al cerrar.
6. **Cimentaciones**: clones de material solo durante la inspección planetaria, con albedo mineral y rugosidad ajustados. Se respetan el sombreado estelar y las cimentaciones arquitectónicas auténticas. Los clones se liberan al cerrar.
7. **Conservación de avances**: no se modifica COLSURF.6H heightfield, UV orbital, atmósfera, nubes, cámara, geografía, planeta/luna científica ni persistencia.

## Pruebas añadidas

- `colsurf6i-organic-rocks.spec.ts`: cierre de malla (dos caras por arista), áreas no degeneradas, normales finitas, determinismo, diferencia de semillas, LOD, contacto matemático.
- `colsurf6i-colony-stability.spec.ts`: corrección de módulos contra terreno simulado, cálculo de bounds, integración reversible de cimentaciones y conservación del estado de cámara.
- `colsurf6-native-patch.spec.ts`: actualizados los contratos para las familias orgánicas, muestreo en la geometría renderizada y cantidad de rocas.
- `scripts/auditar-genesis-colsurf-6i.spec.cjs`: auditoría estática/numérica independiente. Se actualiza el contrato obsoleto de 6G sobre la cota de apoyo de rocas; no se suprimen tests.

## Estado de validación

Realizadas localmente: auditorías Node de COLSURF.3, .4, .6R1, .6G, .6H, .6I, verificación de arquitectura y parseo TypeScript.

**No realizadas**: compilación Angular completa, Vitest con Three.js, pruebas de interacción WebGL/Playwright. Este repositorio no incorpora `node_modules`; una invocación de `tsc` informa falta de módulos de Angular/Three. No puede afirmarse estabilidad visual sin abrir las colonias del usuario y rotar 360°.

## Protocolo visual antes de aprobar

En las mismas colonias de las capturas: comprobar vista inicial, superior, oblicua, azimuts 0/90/180/270/360°, zoom cercano y panorama. Verificar que ningún módulo desaparece; que todas las rocas están apoyadas; que las plataformas reales parecen cimentaciones, no polígonos técnicos; que relieve/horizonte/cielo conservan el aspecto aprobado. Repetir apertura/cierre diez veces y comprobar el uso de memoria GPU.
