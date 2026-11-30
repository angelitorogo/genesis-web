# GENESIS COLSURF.6H — Auditoría de integración geológica, colonia y atmósfera

Fecha: 2026-11-29. Base: código completo de `genesis-web` con COLSURF.6G.

## Incidencias confirmadas

1. **Relieve limitado a la proximidad colonial.** El parche 6G se limitaba a un máximo de 165 huellas y además atenuaba las alturas a partir del 72 % de su extensión. El resto del planeta continuaba representado con la esfera de detalle limitado.
2. **Arquitectura parcialmente oculta/desalineada.** La malla 6G se creaba antes de ejecutar el apoyo COLVIS.3-T7o; T7o podía trasladar el pivote del asentamiento y, por tanto, desplazar también la malla ya calculada. En la primera revisión se detectó además que el montaje del relieve llamaba a `detachColonySurfaceContextT7e()` y deshacía el contacto recién creado; este orden se ha corregido también.
3. **Cielo no coincidente con la presentación orbital.** El perfil de COLSURF.4 recurría a un azul por defecto al no encontrar atributos cromáticos específicos, pese a que SystemScene calcula una presentación óptica de la atmósfera. La niebla también ocultaba el relieve lejano al finalizar a ~150–360 huellas.
4. **Ausencia de nubes.** El extractor no reconocía `presentationCloudCoverageFraction01`; el muestreo de una sola celda de la máscara orbital tampoco captaba bien nubosidad próxima a las coordenadas de la colonia.
5. **Error de Angular TS18047.** La aserción de `colsurf4r6-mineral-atlas.spec.ts` accedía directamente a `mineral.image.data.length` pese a que el tipo permite `null`.

## Implementación

- **Terreno continuo:** un único abanico radial adaptativo de 52 anillos cercanos + 74 intermedios/lejanos, 168 sectores (42.168 triángulos), alcance de hasta 850 huellas coloniales o 32 % del radio planetario, lo que sea menor. No se crean anillos de horizonte u overlays ajenos.
- **Alturas y materiales deterministas:** se conserva la procedencia orbital del mapa, se amplía el campo geológico con ruido continental de gran escala, alternancia entre cuencas y lomas y atenuación al borde del dominio visible. El mismo campo alimenta el terreno y el apoyo de rocas.
- **Colonia visible:** nueva zona de protección geológica gradual entre 20–54 huellas; T7o se ejecuta antes de montar el terreno, y al cerrar se desmonta el terreno antes de revertir el apoyo. Cota central controlada para que los módulos no queden cubiertos.
- **Geometría coherente:** la transformación desde coordenadas locales de colonia al atlas se calcula una sola vez; muestreo nativo en el centro/borde y rejilla para los demás vértices, sin recalcular todo el raycast en cada punto plano.
- **Atmósfera:** `PlanetAppearance` expone de forma únicamente lectora `presentationAtmosphereTintHex`, el color óptico ya usado por SystemScene. El perfil local prioriza el color explícito del cuerpo y, si falta, esa presentación orbital; cielos con nubes densas se lavan hacia blanco/gris sin confundir albedo de suelo con cielo. Se amplía la distancia de niebla para no borrar el relieve lejano.
- **Nubes:** reconocimiento del campo semántico `presentationCloudCoverageFraction01`, muestreo regional de la máscara orbital y sprites dispersos en la bóveda local solo si hay atmósfera y cobertura respaldada por datos.
- **Compilación de tests:** `mineral.image.data?.length` evita el acceso potencialmente nulo.
- **Cámara:** ningún método de encuadre se modifica.

## Pruebas realizadas aquí

- `node scripts/verify-architecture.mjs` — **PASS**: 6 capas, 1317 archivos TypeScript productivos.
- `tsc --noEmit --strict --target ES2022 --module ES2022` para módulos geológicos puros — **PASS**.
- Auditorías COLSURF.3: 56/56, COLSURF.4: 32/32, COLSURF.6R1: 29/29, COLSURF.6G: 35/35, COLSURF.6H: 37/37 — **PASS**.
- Comparación textual de los tres métodos de cámara anteriores: idénticos.
- Integridad ZIP, estructura de rutas e inclusión de las pruebas: comprobadas.

## Límites y pendientes

- El ZIP completo del usuario no incluía `node_modules`; en este entorno no se dispone de Angular/Three/Vitest/Playwright para ejecutar el `npx ng test`, `npx ng build`, WebGL y E2E. No se presentan como aprobados.
- El atlas orbital informa sobre clases superficiales y nubes, pero no contiene un campo global geodésico de elevaciones con cráteres reconstruidos exactamente. Las elevaciones continúan siendo reconstrucción geológica determinista compatible con la clase local, no observación directa del relieve orbital.
- Las nubes locales son sprites atmosféricos de reconstrucción, no simulación volumétrica con trazado de rayos. Su presencia y densidad sí se condicionan a datos del atlas/modelo.
- Una evaluación visual desde distintos ángulos sigue siendo obligatoria antes de declarar COLSURF.6H cerrado.
