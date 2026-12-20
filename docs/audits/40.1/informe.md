# GENESIS 40.1 — Ciclo solar local, rotación y autoridad temporal física

## Base y alcance

Parche incremental sobre genesis-FASE40-BASE.zip (ARCHFAST.3-HF1). Candidato de integración; no certificación definitiva del navegador. Se conserva el comportamiento visual de inspección como predeterminado. No hay horas locales normalizadas ni calendarios terrestres. Las unidades h/min/s son duraciones físicas.

## Diseño

- `simulation/astronomy/sky-model-401.ts`: núcleo puro, sin Three.js, Angular, DOM o persistencia. Consume dirección en ejes fijos del cuerpo, instante, rotación y referencia orbital explícita. Reutiliza `apparentSolarDayHours` del dominio. Distingue períodos sideral y orbital, ciclo medio solar y configuraciones complejas. Para un ciclo uniforme resuelto permite calcular progreso desde la culminación inferior, y en sincronía exacta puede reconocer iluminación estacionaria. Para la luna se utiliza la referencia estelar del anfitrión, no su período alrededor de éste. Si faltan signo de giro o referencia adecuada, no se inventa el ciclo.
- `sky-panel-401.ts`: adaptador de solo lectura de la escena confirmada y fuentes existentes. Cancela contribuciones orbitales comunes al anfitrión y planeta para identificar el caso S-type simple; no asigna el período circumbinario a cada estrella. No suma fracciones de varias estrellas. Filtra luces de inspección sin canal luminoso resuelto. Las direcciones actuales son reconstruidas; la duración media es estimada y la fracción de iluminación usa declinación fija y horizonte geométrico. No equivale al tiempo de luz real incluyendo relieve/eclipses/refracción. No identifica luz continua de un ciclo con iluminación permanente anual.
- Visor superficial compartido: botón independiente, panel inicialmente cerrado, estado del visor, períodos, orientación, ubicación, altura de vuelo, fuentes, elevación y transmisión; barra solo si la fracción global es calculable. Actualización como máximo cada 300 ms, sin trabajo del panel mientras está cerrado. Sin nuevas peticiones de datos ni cambios de geometría, materiales o shaders. Modo temporal por instancia y recuperación del modo al reabrir el mismo cuerpo mediante el snapshot temporal 39.
- HF12: nuevo parámetro opcional de conversión de cadencia. En tiempo físico ×1 el incremento de días de órbita/giro es delta real/86400, durante reproducción activa; conserva velocidades de inspección, pausa, signo y política existente de descartar suspensiones largas (>2 s). El cambio de modo no reinicia el instante ni altera CT-0. Se sigue usando el reloj del visor, no se pretende sincronizar todavía todas las vistas.
- HF12 histórico: actualización del doble de prueba para el visor actual, conservando aserciones antiguas y añadiendo pruebas del bucle de producción para el nuevo modo. Auditor de retorno 39.1-HF2: carga del instrumento PERF1 real y doble de cancelación de precarga, pruebas de conservación del modo.

## Límites deliberados y trabajo pendiente

En 40.1 el cálculo de dirección utiliza las fuentes reconstruidas del visor. No se ha implementado la evolución dinámica de las posiciones relativas de las estrellas ni una nueva época física global. Tiempo físico garantiza la tasa de avance de los días internos, no la eliminación de las aproximaciones orbitales/ópticas actuales. Esto corresponde a 40.2/40.3 y 40.5/40.7. El ángulo horario queda interno; no se muestra progreso si no hay referencia uniforme resuelta. Para muchas lunas faltan parámetros de orientación/signo de giro, por lo que algunas duraciones aparecerán como No resuelto. La altura de vuelo no es una altitud astronómica física fiable; no se aplica a la depresión del horizonte en el adaptador actual. El núcleo admite horizonte esférico cuando radio y altitud física se proporcionan. No se calculan efemérides futuras en esta entrega (40.9). Las contribuciones luminosas del panel son relativas al visor, no irradiancias físicas en W/m². No se modifica la persistencia ni los generadores científicos.

## Validación efectivamente realizada

- audit-sky-401.cjs: 53.420 comprobaciones numéricas y de contratos.
- auditar-genesis-colsurf-n2-hf12.spec.cjs: 29.331 comprobaciones.
- auditar-genesis-39-1-hf2.spec.cjs: 11.035 comprobaciones.
- COLSURF N1R4: 17; N1R5: 22.
- HF14: 9.653; HF15: 41.628; HF15R1: 2.136; HF16: 3.189 (incluye 3 contratos); HF16R2: 1.856.
- Arquitectura: 1.506 archivos TypeScript de producción, 1.424 specs excluidos de reglas de producción; superada.
- Tipado estricto aislado del núcleo, adaptador y reloj con TypeScript disponible (5.8.3); superado.
- Incluye 11 nuevos casos Vitest/Angular y amplía una prueba de retorno existente; no ejecutados en Angular.

No se incluyen node_modules. Pendientes: ejecución con Angular/Vitest y TypeScript del proyecto, cobertura, worker, build, E2E, validación visual y medidas de CPU/GPU/memoria en navegador real. Los auditores con dobles no certifican WebGL ni el rendimiento de la partida real. No se declara cerrado 40.1 hasta verificar estos criterios.

## Archivos de la entrega

- `docs/audits/40.1/informe.md`
- `scripts/audit-sky-401.cjs`
- `scripts/auditar-genesis-39-1-hf2.spec.cjs`
- `scripts/auditar-genesis-colsurf-n2-hf12.spec.cjs`
- `src/app/presentation/infrastructure/colsurf-n1-local-night.ts`
- `src/app/presentation/infrastructure/colsurf-n2-hf12-clock.ts`
- `src/app/presentation/scientific-body-preview/scientific-body-preview-surface-hf2-return.spec.ts`
- `src/app/presentation/scientific-body-preview/scientific-body-preview.html`
- `src/app/presentation/scientific-body-preview/scientific-body-preview.scss`
- `src/app/presentation/scientific-body-preview/scientific-body-preview.spec.ts`
- `src/app/presentation/scientific-body-preview/scientific-body-preview.ts`
- `src/app/presentation/scientific-body-preview/sky-panel-401.spec.ts`
- `src/app/presentation/scientific-body-preview/sky-panel-401.ts`
- `src/app/simulation/astronomy/sky-model-401.spec.ts`
- `src/app/simulation/astronomy/sky-model-401.ts`
