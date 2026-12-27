# GENESIS 40.4 — Autoridad óptica atmosférica compartida

## Base y alcance

Base reconstruida y contrastada mediante SHA-256: 4.055 archivos, desde FASE40-BASE hasta 40.3-PERF.1 (incluidos HF5R5, HF6 corregido, HF6-HF1, 40.2-HF1 y ARCHFAST.4). Sin discrepancias en la base. No se modifican entidades, semillas, índices, versiones de IndexedDB, CT-0, VIDA, NAMEGEN, ARCHFAST, dependencias, scripts de package.json ni algoritmos de terreno/carreteras/cachés de PERF.1.

Especificación: reutilizar ATM-VIS.1/2, SkyModel 40.1–40.3, STARVIS.SURF.2, HOSTVIS, COLSURF, nubes HF6, horizonte HF16 y eclipses HF14; separar extinción estimada de ganancia visual. Conservar la calidad, las magnitudes orbitales y las correcciones previamente aprobadas. Sin transferencia radiativa multiespectral completa.

## Decisiones de arquitectura

- `sky-atmosphere-404.ts`: núcleo matemático puro, sin Three.js, DOM, Angular ni persistencia. Vacío, columna molecular evaluable o columna no resuelta. Altura de escala y profundidades ópticas a 450/550/650 nm provenientes de ATM-VIS. Columna exponencial y aproximación de masa óptica curva, finita en tangencia. Beer–Lambert para extinción; no es una integral exacta de Chapman. Las bandas diagnósticas no son primarias RGB calibradas.
- `colsurf-atmosphere-404.ts`: obtiene los datos retenidos del mundo observado desde el snapshot existente. Reutiliza el cálculo molecular de ATM-VIS.1 y el tinte de ATM-VIS.2 como alternativa al tinte explícito. Densidad ideal estimada cuando existe temperatura y masa molar. No se infiere composición, gravedad, aerosoles ni presión de la atmósfera del anfitrión para una luna. Sin datos suficientes se conserva la reconstrucción visual anterior y se señala su naturaleza no resuelta.
- El continuo fotosférico de ATM-VIS se expone para compartir la misma aproximación de Planck con fuentes ordinarias de temperatura conocida. Los colores de STARVIS se conservan; no se les atribuye un espectro medido. No se asigna un continuo de cuerpo negro a enanas marrones u objetos compactos desde este consumidor.
- El modelo acepta aerosoles explícitos (profundidad óptica a 550 nm, exponente de Ångström y parámetros opcionales de altura, albedo simple y asimetría). No genera una distribución de polvo ficticia. La fase Henyey–Greenstein es un diagnóstico opcional; no se introduce un renderizador angular Mie completo. Los snapshots actuales no proporcionan una caracterización aerosol completa para este recorrido.
- Cielo y bruma consumen columna y altura del observador de 40.2; si la cota absoluta no está resuelta se usa la altura de vuelo estimada cuando existe. No se sustituye el horizonte físico por un filtro atmosférico. No se atribuye una transmisión física a rayos bajo el plano tangente. La continuación óptica en crepúsculo conserva el carácter aproximado.
- Ganancias de presentación acotadas: no se emplea la transmisión estimada como calibración radiométrica absoluta. La cromática de cada fuente y la extinción directa son independientes de las transmisiones de HF14/HF16. Se mantiene la exposición heredada del ambiente y de las luces artificiales para evitar cambiar el criterio de noche y las correcciones urbanas. La luz difusa permanece aproximada.
- Se aplican filtros de color y ganancia a luces y materiales existentes, sin añadir shaders ni cambiar sus variantes. HOSTVIS y la óptica de infraestructuras reciben una densidad local ajustada; no se altera la geometría, los límites del velo ni las fases. Se conservan las entradas y coeficientes del cálculo de planetshine HF5R5. La iluminación de las nubes mantiene su opacidad y su referencia local, independiente de la columna del ojo: no hay datos físicos de altura de cada banco. Se conserva el modelo difuso y el presupuesto sin renormalizar.
- La visibilidad diurna es una aproximación de contraste acotada, no una predicción fotométrica de detección. Se mantienen los catálogos y ocultaciones existentes, sin crear astros. Se conserva el comportamiento legado para columnas no resueltas, salvo la transición continua de presiones positivas inferiores a 20 Pa.
- Panel existente: estado de óptica, fracción molecular vertical estimada cuando hay altura, transmisión atmosférica estimada en tres bandas por estrella y ganancia visual. Español; no se añaden horarios ficticios. El diagnóstico de reducción geométrica por ocultaciones mantiene su etiqueta y se distingue de la atenuación atmosférica.

## Rendimiento

La columna se calcula al preparar la superficie, no por triángulo. Se reutiliza el estado de columna para la misma altura; el continuo de temperatura se conserva en una pequeña caché local de hasta 8 entradas. Una evaluación óptica por fuente y muestra, y una estimación por planeta proyectado cuando procede, sin nuevos pases, Workers, geometrías, texturas, luces o compilaciones de shaders. No se alteran las cachés, la indexación numérica de carreteras, los límites de memoria ni la instrumentación 40.3-PERF.1. La iluminación de las nubes usa una referencia separada. No se asegura el mismo FPS o tiempo de apertura sin mediciones en navegador.

## Matriz de alcance

| Requisito | Estado |
|---|---|
| Composición, presión, densidad | Reutilización ATM-VIS; gases retenidos, densidad ideal y escala aproximadas |
| Rayleigh y espectro estelar | Integración molecular en visor y diagnóstico; continuo de tres bandas |
| Aerosoles, Mie, polvo y turbidez | Contrato explícito de extinción, fase opcional; sin datos no se inventan partículas ni parámetros |
| Atenuación de estrellas y planetas lejanos | Adaptación óptica y ganancia directa independiente |
| Atenuación anfitrión, anillos e infraestructuras | Reutilización del velo existente con columna local |
| Color, amaneceres, atardeceres y crepúsculos | Cromática acotada y continuidad; conserva estado diurno y geometría |
| Visibilidad diurna y vacío | Contraste de presentación; no fotometría absoluta |
| Presiones extremas | Rutas finitas, sin corte de vacío para presión positiva; aproximaciones hidrostáticas/no ideales limitadas |
| Altitud | Columna estimada a partir del observador; no confundir zoom con altura |
| Nubes | Transmisión directa por fuente y referencia local independiente del observador |
| Planetshine, órbitas, eclipses, anillos | Algoritmos y escalas existentes conservados, auditores aprobados |
| PERF.1 | Sin cambios en geometría, cachés ni instrumentación; auditor aprobado |
| Integración visual y rendimiento real | Pendiente de Angular, Three.js y navegador |

## Validación ejecutada

- `audit-sky-404.cjs`: 83.988 comprobaciones numéricas de producción. 3 composiciones, 7 presiones, 3 gravedades, 5 temperaturas estelares, 4 alturas, 5 elevaciones; paridad ATM-VIS, extinción analítica, límites, determinismo, vacío/desconocido, aerosoles explícitos, luces y nubes con dobles CPU. No equivale a una simulación WebGL.
- SkyModel 40.1: 53.545; 40.2: 11.006; 40.3: 3.546.
- HF5R5: 18.470; HF6: 96.120; HF14: 9.653; HF16: 3.189; HF11R5: 399.524 (auditor inicial).
- STARVIS.SURF.2: 37.451; STARVIS.SURF.2-HF1: 460.830; RINGVIS: 8.842.
- VISCATM.1/1a/1b/1c: 55/7/26/27.
- PERF.1: 12.616 comprobaciones, incluida igualdad exacta del resultado de indexar 2.058.816 vértices en 469.189 vértices de salida. El benchmark aislado no mide la apertura del paisaje.
- ARCHFAST.4: 9.287 comprobaciones con dobles.
- `npm run test:architecture`: 1.520 archivos de producción, seis capas, aprobado.
- TypeScript estricto aislado del núcleo, adaptador atmosférico, ATM-VIS y adaptadores del panel: aprobado. Transpilación sintáctica de los 13 TS modificados/nuevos: aprobada. No equivale a typecheck completo Angular.
- Se añaden dos suites Vitest, una matemática y otra de integración con el visor y Three.js real. No se pudieron ejecutar aquí: faltan las dependencias del proyecto.
- `npm run test:worker` bloqueado por ausencia de Dexie y otros tipos; `npm run test:e2e:typecheck` por falta de tipos Node; `npm run build` y `npm run test:unit:coverage` por CLI Angular ausente; `npm run test:e2e` por runner Playwright del proyecto no instalado. No se afirman como superados.

## Validación local pendiente

Probar la misma región y configuración antes/después, con apertura fría y tres reaperturas, además de mundos sin atmósfera, presión positiva muy baja, atmósfera densa, sistema simple/binario/triple y compactos. Revisar visualmente el ascenso, cielo diurno, anfitriones con anillos, eclipses y planetshine. Confirmar que las nubes conservan opacidad, distribución y transiciones, que CRYOSURF conserva el aspecto del hielo y que no se altera la iluminación artificial. Revisar latencia y fluidez con la instrumentación `GENESIS.39.5.PERF1.open`, con ARCHFAST activo y pausado en condiciones comparables. Los valores de densidad ideal y columnas exponenciales no sustituyen modelos de gases no ideales ni de absorción espectral en atmósferas extremas.

## Archivos

- Nuevo: `docs/audits/40.4/informe.md`
- Nuevo: `scripts/audit-sky-404.cjs`
- Nuevo: `src/app/presentation/infrastructure/colsurf-atmosphere-404.spec.ts`
- Nuevo: `src/app/presentation/infrastructure/colsurf-atmosphere-404.ts`
- Modificado: `src/app/presentation/infrastructure/colsurf-n1-local-night.ts`
- Modificado: `src/app/presentation/infrastructure/colsurf-n2-hf6-cloud-light.ts`
- Modificado: `src/app/presentation/infrastructure/colsurf-n2-stellar-horizon-occlusion.ts`
- Modificado: `src/app/presentation/infrastructure/colsurf-starvis-surf2.ts`
- Modificado: `src/app/presentation/infrastructure/colsurf4-colonial-atmosphere.ts`
- Modificado: `src/app/presentation/scientific-body-preview/scientific-body-preview.ts`
- Modificado: `src/app/presentation/scientific-body-preview/sky-panel-401.ts`
- Modificado: `src/app/presentation/scientific-body-preview/sky-panel-402.ts`
- Modificado: `src/app/presentation/system/system-scene-atmosphere-optical-science.ts`
- Nuevo: `src/app/simulation/astronomy/sky-atmosphere-404.spec.ts`
- Nuevo: `src/app/simulation/astronomy/sky-atmosphere-404.ts`
