# GENESIS 40.5-HF2 — Coherencia óptica ficha/cielo del sistema anular y prueba de intersección

## Diagnóstico

Las capturas de Etuvezisiat I I / I II muestran anillos cercanos y diferentes perspectivas. Una banda puede ocupar gran parte del cielo desde una luna próxima al plano; los segmentos tras el globo pueden desaparecer detrás del hemisferio oscuro. La imagen por sí sola no determina la distancia al plano ni prueba una intersección con partículas (el modelo es una lámina fina de presentación). No se dispone de las entidades concretas de esa partida.

Sí existe una discrepancia verificable de escala. La ficha (`buildPlanetaryContext`) usa `viscorbLocalOrbitLayoutV1`: multiplica las órbitas por `scenePerPlanetRadius`, pero dibuja el planeta/anillos con `planetRadius`, calculado separadamente y limitado a [.18,.78]. Por tanto un radio orbital físico `d` se ve en la ficha como `d * scenePerPlanetRadius / planetRadius`. HF1 usaba `d` directamente para decidir si el ojo está dentro de la envolvente anular. No son necesariamente el mismo intervalo radial. Un ejemplo sintético reproducible (apoapsis exterior 65 R, periapsis de 5 y 9 R, anillos hasta 4.4 R) da factor 0.3717948718: ambas lunas físicamente exteriores se representan en la ficha aproximadamente en 1.859 y 3.346 R, respectivamente. No son medidas de Etuvezisiat.

## Cambios

- El mismo helper VISCORB de la ficha define la referencia de reconstrucción óptica del cielo lunar. Su layout se reutiliza por modelo de visor; no se modifican las órbitas ni la ficha. La distancia al observador (incluido el desplazamiento físico de superficie de 40.2) se convierte mediante una semejanza uniforme. La inclinación y altura relativa se conservan; no se inventa una capa de partículas ni se recortan bandas arbitrariamente.
- `hostRingFicheDistance405HF2` rechaza datos inválidos y layouts cuyo periapsis conservador podría introducir el observador en la envolvente sólida. La ruta HF1 queda como respaldo. La proyección local usa la distancia de referencia válida; fuera de su intervalo de transición conserva el ajuste exterior HOSTVIS. La misma referencia óptica se usa en ciclo visual y tiempo físico, para no saltar al cambiar el reloj.
- `colsurf-n1-local-night` recibe la distancia óptica por un campo separado. La geometría física (`distancePlanetRadii`, `reflectionHF11R4.observer`, direcciones y radios físicos) no se sustituye. Los rayos visuales, el near del pase celeste y el diagnóstico de la proyección consumen el mismo plano óptico. HF6 y HF5R5 reciben el tamaño efectivamente dibujado, como ya ocurría en HF1. El cambio puede variar el diámetro visual del anfitrión dentro del sistema anular; no cambia su radio científico, presupuesto de planetshine ni algoritmos de eclipses.
- En el panel astronómico se muestran además región radial, radio y altura ópticos de la proyección efectivamente dibujada, separados de los valores del modelo. Las referencias de ficha solo son comparables si el conjunto de lunas del modelo es el mismo y los instantes/orientaciones coinciden. No se fuerza la misma perspectiva entre cámaras.
- Test fallido: el rayo anterior apuntaba exactamente al azimut cero, sobre la unión radial de los triángulos de `RingGeometry`. Es un caso degenerado para comprobar cobertura positiva. Sin afirmar que se ha reproducido el fallo exacto de Three.js, se sustituye por intersecciones con los centroides de triángulos reales a ambos lados de la unión, en ambas bandas, con observador por encima y por debajo del plano. Se comprueba que existe intersección, que corresponde a la malla correcta y que coincide con el punto objetivo, además de conservar el rayo negativo a un hueco. Se amplía la prueba de integración para distinguir un observador físicamente exterior de su posición óptica en la primera banda. No se elimina ninguna aserción de cobertura ni se cambia el motor de intersección para hacer pasar el test.

## Validación efectuada

| Auditor | Resultado |
|---|---:|
| audit-host-ring-fiche-405-hf2.cjs | 39709 |
| audit-host-ring-local-405-hf1.cjs | 90589 |
| audit-sky-405.cjs | 62018 |
| audit-sky-404-hf1.cjs | 61224 |
| audit-sky-403.cjs | 3546 |
| audit-sky-402.cjs | 11006 |
| audit-host-projected-reflection-hf5r5.cjs | 18470 |
| audit-sibling-orbit-hf6.cjs | 96120 |
| audit-ringvis1-hf4.mjs | 8842 |
| audit-surface-open-perf-403.cjs | Superado |
| auditar-genesis-colsurf-n2-hf14.spec.cjs | 9653 |
| auditar-genesis-colsurf-n2-hf16.spec.cjs | 2449 + 737 + 3 |
| verify-architecture.mjs | 1522 archivos TS; 6 capas |

Núcleo óptico y dependencias locales: `tsc --strict --noImplicitReturns --noEmit --target es2022 --module commonjs --skipLibCheck ...` superado. Transpilación sintáctica de los archivos modificados incluida en el nuevo auditor. Auditor CPU de equivalencia de rayos, regiones, transiciones, fallback y despacho real de producción con dobles. No es un ensayo WebGL ni un test Vitest con Three.js real. El typecheck completo de la aplicación y las pruebas están bloqueados por dependencias ausentes (Angular, Three.js, Vitest/globals, etc.); npm no dispone de Three.js 0.185.1 en caché y no se pudo obtener. Pendiente el resultado del test real de Raycaster y la comparación visual de la partida. No se afirma que la regresión visual esté certificada como resuelta.

## Alcance protegido

Sin modificaciones de RINGVIS, compositor, materiales, geometría de anillos, escalas de ficha, terreno, HF5R5, HF6, SkyModel, 40.4-HF1, PERF.1, ARCHFAST, IndexedDB, NAMEGEN, VIDA o CT-0. No se requiere reindexación. No se introduce una autoridad orbital nueva. El nuevo layout se calcula por modelo, no por píxel ni por vértice. No se certifica una mejora de FPS ni una corrección de la composición de profundidad individual entre anillos y lunas; esta última conserva la aproximación anterior.

## Prueba en la partida

Abrir las lunas I y II del mismo anfitrión, activar «Información astronómica» y abrir el detalle del anfitrión. Comparar «Región radial de los anillos (modelo)» y «Región radial representada en el cielo» con sus radios y alturas. Girar alrededor del cielo y comprobar la perspectiva y las bandas. No esperar necesariamente que los anillos exteriores desaparezcan: desde un ojo interior pueden atravesar el cielo. Comparar una luna exterior y verificar que se conserva HOSTVIS. Repetir el test anterior y las pruebas generales.
