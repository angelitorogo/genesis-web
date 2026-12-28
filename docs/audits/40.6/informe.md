# GENESIS 40.6 — Estaciones y forzamiento astronómico local

## Base y alcance

Base reconstruida de 4.075 archivos, con hashes SHA-256 comprobados contra el ZIP FASE40-BASE y los incrementales aplicados en su orden hasta 40.5-HF2 (incluidos ARCHFAST.4 y 40.3-PERF.1). La carpeta vacía `src/app/observation` del ZIP base se repuso en la reconstrucción local para la auditoría de arquitectura; no es un cambio del incremental.

40.6 aporta autoridad matemática de forzamiento estacional y diagnósticos; no cambia el render del cielo ni las estaciones visuales (40.12), la simulación climática generativa ni el reloj compartido (40.7). No cambia generación, datos persistidos, IndexedDB, ARCHFAST, VIDA, NAMEGEN, CT-0, superficies, shaders, materiales, geometrías, luces, Workers o cachés.

## Auditoría y diseño

- SystemOrbitalMotionEngine resuelve elipses por día de simulación. Se reutilizan sus posiciones y el estado del reloj actual. Anomalía media/progreso temporal y anomalía verdadera son magnitudes distintas. Las épocas y orientaciones orbitales son coordenadas de presentación reconstruidas, no efemérides absolutas.
- HF14 ya calcula distancias físicas, direcciones y luminosidades por estrella. Conserva todos los resultados anteriores; añade la dirección relativa al centro del anfitrión antes del giro que ancla el cielo de inspección. Es necesaria porque el campo simple puede mantener fija su dirección visual mientras avanza la órbita. No se toca su cálculo de eclipses ni la composición de luces. Se reutilizan skyFlux403 y skySolarCycle401/skyDaylight401.
- El polo se reconstruye usando la normal del plano orbital (convención de GENESIS +Y norte), la oblicuidad disponible y la proyección de -X como referencia azimutal. Si esa proyección es degenerada se usa +Z. Es una reconstrucción determinista, no una orientación inercial certificada: el azimut absoluto del eje y la época de equinoccio no se han persistido. Por ello, sectores y solsticios/equinoccios son relativos a dicha reconstrucción. Las fases solo se asignan a una referencia estelar con una órbita relativa simple; no se impone un calendario terrestre global.
- Para cada estrella se conserva la irradiancia relativa al Sol a 1 UA, independiente de ganancias de representación. Los presupuestos totales son nulos/no resueltos si falta alguna fuente. Un canal confirmado sin emisión aporta cero incluso si su posición no está resuelta; no se usa un objeto compacto de inspección como fuente física. Se calculan declinación, culminaciones superior/inferior, fracción geométrica y promedio angular de coseno positivo. La duración física y la media diaria solo se estiman cuando una frecuencia solar media está resuelta y el ciclo es suficientemente corto (criterio conservador: ciclo/período × velocidad angular máxima relativa al movimiento medio <= 0,05). El promedio angular con posiciones congeladas se identifica por separado; no representa necesariamente un día. En un sistema múltiple no se suman horas de luz. Una referencia circunestelar simple puede tener duraciones propias, pero las de los demás componentes permanecen sin resolver. El sector de una estrella no equivale a estación global.
- En sistemas simples, rango de horas y alturas máximas a partir de la oblicuidad efectiva; intervalo estimado de forzamiento diario con 72 muestras de anomalía verdadera, ponderado por la ley de distancia inversa al cuadrado. Tendencia local por diferencia simétrica angular de 0,0001 radianes en dirección orbital creciente. El intervalo es muestreado, no una garantía de extremos exactos. Clasificación descriptiva por inclinación efectiva >=5° y excentricidad >=0,05; extremo si >=60° o >=0,35. No son umbrales de clasificación climática. Las zonas cenitales y polares son geométricas y pueden solaparse con oblicuidad extrema.
- La incidencia instantánea sobre plano tangente usa la dirección de HF14 orientada al cielo actual (reconstruida) y la irradiancia física. No equivale necesariamente a la fase estacional del eje reconstruido. El cálculo adicional tras eclipses usa cobertura física calibrada de HF14 solo si el disco completo está por encima del horizonte tangente, y cero si está completamente por debajo. Si el disco cruza ese horizonte o no hay calibración se deja no resuelto. Aproximación por coseno del centro del disco; no se multiplica por otra máscara de horizonte, no usa anillos ópticos, no aplica transmisiones de presentación. El forzamiento diario no integra eclipses, anillos, refracción, relieve ni absorción atmosférica; estos fenómenos siguen en sus autoridades actuales. No se confunde con planetshine ni emisión artificial.
- En lunas se muestran progreso de la órbita del anfitrión y de la órbita lunar (misma muestra HF11R3/40.5), irradiancia local y declinación del cielo orbital reconstruido. No se inventa una orientación lunar estacional: los snapshots lunares actuales no resuelven el eje inercial y su oblicuidad física. No se deduce una estación absoluta ni una duración solar de la órbita alrededor del anfitrión. Las alturas y fracciones angulares con declinación representada fija son diagnósticos condicionales, no predicciones. La sincronización lunar con su anfitrión no equivale a bloqueo respecto a una estrella.
- Reutilización de `exposure396` para la exposición climatológica relativa y de la amplitud térmica existente en EnvironmentFacts396/ClimateVariabilityEngine. La respuesta térmica instantánea permanece no resuelta. No se asigna un nuevo bioma ni una región climática artificial. Sin cambios en ClimateVariabilityEngine ni en el muestreo ambiental existente.
- El panel existente incorpora la sección plegable «Estaciones y exposición local» en español. Se conserva inicialmente cerrado. El cálculo nuevo solo se ejecuta en la cadencia existente de 300 ms del panel abierto, sin modificar la animación. El único dato extra por muestra del cielo es la dirección previa a su giro. No se recalculan mapas ni recursos del paisaje. Se preserva la capacidad de abrir y cerrar el panel, y el diagnóstico no altera el modo temporal ni el estado de pausa.

## Archivos

Modificados (4):
- `src/app/presentation/infrastructure/colsurf-hf14-planet-sky.ts`
- `src/app/presentation/scientific-body-preview/scientific-body-preview.ts`
- `src/app/presentation/scientific-body-preview/scientific-body-preview.html`
- `src/app/presentation/scientific-body-preview/sky-panel-401.ts`

Nuevos (6):
- `src/app/simulation/astronomy/sky-season-406.ts`
- `src/app/simulation/astronomy/sky-season-406.spec.ts`
- `src/app/presentation/scientific-body-preview/sky-panel-406.ts`
- `src/app/presentation/scientific-body-preview/sky-panel-406.spec.ts`
- `scripts/audit-sky-406.cjs`
- `docs/audits/40.6/informe.md`

## Validación efectuada

| Comprobación | Resultado |
|---|---|
| audit-sky-406.cjs | 116.600 aserciones; motor Kepler real, inclinaciones 0–180°, excentricidades 0–0,9, orientaciones completas, cuadratura independiente de coseno, área esférica, límites polares, triple S/P real en HF14, régimen sin emisión, datos ausentes, eclipses de disco, coherencia de muestras, climatología existente, panel real extraído con dobles CPU. |
| 40.1 / 40.2 / 40.3 | 53.545 / 11.006 / 3.546 comprobaciones superadas |
| 40.4 / 40.4-HF1 | 83.988 / 61.224 superadas |
| 40.5 / HF1 / HF2 | 62.018 / 90.589 / 39.709 superadas |
| Planetshine HF5R5 / HF6 | 18.470 / 96.120 superadas |
| HF14 / HF16 | 9.653 / 3.189 superadas |
| RINGVIS / STARVIS.SURF.2 / HF1 | 8.842 / 37.451 / 460.830 superadas |
| PERF.1 / ARCHFAST.4 | 12.616 / 9.287 superadas |
| Auditor ambiental 39.6 | superado, incluida paridad de 32.768 muestras de mapa sintético y comprobaciones HF1–HF6 |
| Arquitectura | 6 capas, 1.524 TS de producción; 1.446 specs excluidos por contrato de producción |
| Tipado estricto aislado | núcleo, adaptador y specs nuevos con declaración temporal de Vitest; correcto |

Pruebas de specs mediante transpilación TypeScript y dobles de aserción locales: 18 casos (10 nuevos y 8 del panel 40.1), 106 aserciones superadas. No equivale a Vitest ni a Angular.

El typecheck completo de la aplicación se intentó y no pudo completarse por dependencias ausentes (Angular, Three.js, Dexie, tslib, etc.). No se detectaron errores específicos de los nuevos módulos ni del bloque modificado del componente en ese intento; no certifica el build. No se ejecutaron Angular/Vitest completo, cobertura, Workers completos, Playwright ni WebGL. Las cifras de auditoría son verificaciones numéricas/CPU, no mediciones reales de rendimiento gráfico.

## Validación pendiente

Probar con panel abierto y reloj físico/visual, avance y retroceso: planeta de inclinación terrestre en ambos hemisferios; oblicuidad 0° y cercana a 90°; órbita excéntrica; planeta sincronizado; sistemas circunestelares, circumbinarios y triples; luna con anfitrión con anillos; fuente compacta sin emisión. Comparar valores con la ficha científica y conservar visualmente HF5R5, HF6, 40.4-HF1, 40.5-HF2 y las mediciones de apertura PERF.1. No considerar 40.6 cerrada hasta la validación del usuario.
