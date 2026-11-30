# GENESIS COLSURF.N1 — Informe de implementación

## Base y ámbito

Incremental sobre **COLSURF.6J-HF4R2**, con HF3 de proximidad y HF4R1 de textura integrados. Se parte de la reconstrucción del repositorio completo de GENESIS y de los ZIPs incrementales históricos, en ese orden.

Solo cambia la inspección de **colonias planetarias**: no se altera la ficha orbital fuera de la inspección, ni el terreno, materiales, edificios, las reglas de nubes ni la cámara T7m/T7n restaurada.

## Integración realizada

1. **Reloj colonial**: durante una inspección planetaria continúa el tiempo de órbita y rotación cuando el giro automático de cámara está apagado. Fuera de inspección se respeta la animación precedente. La cámara se sigue actualizando con su método original, sin cambios internos.
2. **Estado de iluminación**: se calcula la elevación de las fuentes estelares de la propia ficha respecto a la normal mundial del enclave y una transición suave de día a noche. Se usa la misma información estelar existente, sin introducir estrellas principales ajenas.
3. **Cielo nocturno**: el color de la atmósfera de COLSURF.4 y la bruma se oscurecen gradualmente sin cambiar su geometría, densidad, límites ni la base diurna. La visibilidad estelar depende de luz solar, nubosidad local y presión.
4. **Estrellas contextuales**: 280 puntos estables por semilla, representación de contexto no identificada astrométricamente (no confundir con una observación). No aparecen con luz diurna y se atenúan por atmósfera/nubes.
5. **Lunas**: se emplean datos reales del listado de lunas de la ficha, incluso si la opción «Mostrar lunas» está desactivada. Para cada luna, la trayectoria la proporciona SystemOrbitalMotionEngine; la proyección tiene altura local, tamaño angular basado en radio/distancia y luz de las fuentes estelares existentes. Se usa el mismo renderizador lunar SystemScene en LOD 128×64 para conservar el aspecto de la ficha. Se priorizan hasta 10 cuerpos por tamaño angular estimado, sin crearlos cuando no existen.
6. **Colonia iluminada**: dos focos de rango local y un relleno nocturno de intensidad modulada por luz solar, sin emisión diurna añadida ni modificación de materiales nativos. Se mantienen las luces preexistentes T7r.
7. **Nubes nocturnas**: se reutilizan los bancos HF4R2, modificando solamente su color/opacidad en la inspección nocturna y restituyendo sus materiales al salir.
8. **Recursos**: estrella, luna, focos y luz temporal se liberan al salir. Las geometrías, materiales e iluminación previas se restauran mediante los contratos COLSURF ya vigentes.

## Limitaciones declaradas

- El campo de **estrellas distantes** es un recurso gráfico determinista de reconstrucción, no un catálogo celeste confirmado por posiciones físicas.
- No se modela la dinámica radiativa volumétrica de atmósferas ni la ocultación individual exacta de cada estrella tras cada nube; se modula la visibilidad general mediante la cobertura local autorizada.
- Se respeta el reloj de presentación acelerado de la ficha para la órbita lunar; no se introduce un tiempo real astronómico global diferente del existente.
- El visor debe verificar visualmente tamaño lunar, fase, oclusión por relieve y transición crepuscular en WebGL antes de dar por cerrada la fase N1. Las pruebas ejecutadas en este entorno **no** incluyen renderizado WebGL, Angular completo, Vitest ni Playwright.
- Alcance **planetario**: mostrar el planeta anfitrión desde una colonia lunar queda fuera de N1 para evitar modificaciones en el sistema de inspección lunar ya estabilizado.

## Verificaciones realizadas en el entorno

- Auditoría nueva `COLSURF.N1`: 17/17 verificaciones estáticas correctas.
- Arquitectura GENESIS: 6 capas y 1.320 archivos de producción, correcta.
- Auditorías anteriores COLSURF.3, .4, .6R1, .6G, .6H, .6I y nubes HF1-HF4R1: correctas.
- Los dos métodos de cámara de inspección y selección de vista son idénticos byte por byte a la base anterior.
- Sintaxis/transpilación aislada TypeScript: sin errores de parseo.

## Validación pendiente en el repositorio del usuario

- `npx ng test` con todos los includes en un único comando.
- `npm run test:architecture`, `npm run test:unit:coverage`, `npm run test:worker`, `npm run test:e2e:typecheck`, `npx ng build`, `npm run test:e2e`.
- Pruebas WebGL con colonias de noche: planeta con luna realmente visible, sin luna, con nubes, sin atmósfera, día/crepúsculo y rotación temporal; mantener cámara, terreno, edificios, nubes y contactos aprobados.
