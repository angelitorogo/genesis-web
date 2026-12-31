# GENESIS 41.4 — Composiciones planetarias y geología exótica (CT-0)

Base: 41.3, reconstruida desde 40.11-HF1 y los incrementales validados. Alcance exclusivamente de lectura y presentación del snapshot científico; no cambios en física, generación, VIDA, persistencia, recursos gráficos, estados de descubrimiento ni evolución temporal.

## Matriz de cobertura

| Familia / contrato | Evidencia | Resultado |
|---|---|---|
| Interiores metálicos, silicatados y ricos en volátiles | `planet-internal-composition.ts`, `planet-internal-composition-generator.ts`, `planet-physical-properties.ts` | Cinco reservas de masa ya existentes; se preservan. |
| Rarezas metálica y volátil | `planet-rarity-assessment.ts`, `planet-rarity-generator.ts` | Los umbrales existentes son 40 % y 60 % de sólidos, respectivamente. La ficha mostraba los porcentajes de la masa total sin explicar el distinto denominador. Ahora muestra también ratios de sólidos en una nota, sin recalcular etiquetas de rareza ni introducir umbrales propios. |
| Densidad y gravedad extremas | `planet-physical-properties.ts`, `planet-rarity-assessment.ts` | Contratos existentes; ocho planetas reales en la nueva suite, con relaciones masa-radio-gravedad y composición comprobadas en los sistemas múltiples. Los extremos de 8 g/cm³ y 3 g terrestres no aparecieron en la muestra general 41.0; no se acredita su cobertura visual positiva. |
| Albedo extremo | `planet-rarity-assessment.ts`, `planet-scientific-fiche-layout.ts` | El campo de albedo de Bond ordinario se descartaba de la ficha compacta. Se incorpora su valor ya calculado a la nota de base superficial de mundos sólidos, sin alterar la plantilla ni el orden de campos. No se convierte albedo en color visible. |
| Geología profunda | `planet-geology-state.ts` | La envoltura profunda exige índices geológicos de superficie nulos. La ficha podía interpretar el booleano de actividad como baja actividad. Ahora distingue la falta de superficie sólida resuelta y marca tectónica/vulcanismo de superficie como no aplicables. No altera el campo magnético. |
| Vulcanismo/tectónica de cuerpos sólidos | `planet-geology-engine.ts`, `planet-geology-regime.ts` | Regímenes globales existentes; las notas delimitan su alcance, sin inferir erupciones, lava ni fronteras de placas. |
| Lunas ricas en roca/hielo | `moon-scientific-target-resolver.ts`, `system-scene-moon-presentation.ts`, `moon-interior-structure-32-f-2b.ts` | Se conserva el índice inferido y la familia macroscópica. La ficha distingue inferencia composicional de masa H2O y de cobertura de hielo. No altera los escenarios del interior ni el océano CT-0. |
| Materiales y geografía | `system-scene-planet-surface-presentation.ts`, `system-scene-planet-material-composition-vissurf5d.ts`, `system-scene-moon-geomorphology.ts` | Se reutilizan las clases y materiales procedurales existentes; cobertura mineralógica parcial. La composición interna macroscópica no es un mapa de mineralogía superficial. No se asigna metal expuesto por un núcleo metálico ni hielo superficial por una reserva interior. |
| Carbono, diamantes, minerales y yacimientos específicos | Presupuesto de composición V1 y `geochemistry-fields-pre33-07.ts` | No resueltos como mineralogía superficial en los contratos revisados; PRE-33.07 aporta rutas y escenarios geoquímicos, no una cartografía mineral. Ampliación no justificada con los datos actuales. |

## Validación reproducible

- Nueva suite `planet-exotic-geology-414.spec.ts`: cinco casos; fixtures V3 de Riakis, Baetia y Janurun (ocho planetas y dos lunas), más entradas inválidas sintéticas. No hay excepciones de producción por nombre ni semilla.
- Ejecución aislada de la nueva suite y las dos suites de secciones existentes: 11 casos, 183 aserciones, sin fallos. Se usó un adaptador local de SHA-256 con `node:crypto` y dobles de las aserciones de Vitest; no se incluyen en el ZIP.
- Comparación directa de los ensambladores 41.3/41.4 con las mismas fuentes generadas: 36 planetas y 95 lunas de Riakis, Baetia y Zatis; 16.615 campos, 559 cambios previstos de nota/valor, ningún cambio fuera de las cinco filas planetarias y cuatro filas lunares autorizadas. Se conservan etiquetas, orden, número de campos, comparación con Tierra y lista lunar planetaria. Los únicos valores cambiados son vulcanismo/tectónica para envolturas profundas.
- TypeScript 5.8.3: compilación estricta sin emisión del grafo de la nueva suite, con declaraciones locales de las dependencias externas Noble/Vitest. Cero diagnósticos. No equivale al typecheck Angular/TS6 con las dependencias instaladas.
- Arquitectura: 1.549 archivos de producción verificados. No se han ejecutado Angular/Vitest ni WebGL completos. La prueba 41.3 se debe repetir porque usa directamente las secciones modificadas. El resto de renderers no se cambia.

## Casos reales para validar en la partida

Semilla 7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5, universo 9137E49A2C0C6A59EBBDFAEE2986D7B8. Todos en Elixisis, localizadores del generador V3; el estado individual en IndexedDB no se conoce.

- Riakis B-1: `/system/0/42949672974/0/planet/0`, núcleo 44,1 % de masa total y 46 % de sólidos, densidad 6,1802 g/cm³.
- Riakis AB-1: `/system/0/42949672974/0/planet/9`, rocoso metálico, 6,8448 g/cm³.
- Baetia A-5: `/system/0/-30064771048/0/planet/4`, helado, 68 % de sólidos ricos en hielos/volátiles, rareza de albedo extremo.
- Baetia B-1: `/system/0/-30064771048/0/planet/8`, volcánico, índice de vulcanismo extremo.
- Janurun b: `/system/0/98784247832/0/planet/0`, volcánico SINGLE, 7,1237 g/cm³.
- Riakis AB-6: `/system/0/42949672974/0/planet/14`, gigante gaseoso, 68 % de sólidos ricos en hielos/volátiles, sin corteza superficial resuelta.
- Riakis B-5 II: `/system/0/42949672974/0/planet/4/moon/1`, rica en roca, índice de riqueza de hielo 0,124.
- Riakis AB-6 I: `/system/0/42949672974/0/planet/14/moon/0`, rica en hielo, índice 1; no equivale a cobertura superficial total.

No se requiere reindexación. El cierre científico de esta subfase es de cobertura de los contratos disponibles, no certificación de mineralogía de mundos no materializados.
