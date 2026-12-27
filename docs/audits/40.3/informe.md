# GENESIS 40.3 — Informe de implementación y validación

## Base y alcance
Base reconstruida: FASE40-BASE, incrementales 40.1 y hotfixes hasta HF5R5, HF6 ZIP corregido, HF6-HF1, 40.2, 40.2-HF1 y ARCHFAST.4. No se ha modificado la persistencia, el catálogo ni la generación científica. No se ha encontrado un incremental posterior de ARCHFAST en la base disponible; no se incluyen archivos de Archivo GENESIS en esta entrega.

## Auditoría previa y matriz de cobertura
| Autoridad | Estado y actuación |
|---|---|
| SystemOrbitalMotionEngine / HF14 planetario | Existente: reutilización de posiciones y jerarquía, nueva muestra estelar compartida con marco de referencia fijo por visor. |
| SkyModel 40.1/40.2 | Existente: extensión pura del contrato de fuentes, geometría relativa y presupuesto directo. |
| HF14 | Existente: unión de discos, profundidad, tipos de eclipse; extensión a geometría estelar topocéntrica y planetas como ocultadores físicos. Separación de cobertura óptica estelar y transmisión de energía. |
| HF16 | Existente: perfil topográfico y transmisión condicionada; reutilizado, no sustituido. |
| RINGVIS | Existente: densidad y transmisión anular; se mantiene su integración local y se alimentan las direcciones actualizadas. No se introduce un nuevo modelo radiativo de anillos artificiales. |
| ORBVIS | Existente: luminosidad física de compactos y protección de campos sin emisión; reutilización del contrato de luminosidad. No se altera SystemScene. |
| Cielo superficial | Integración de direcciones dinámicas en fuentes múltiples, seguimiento y luces existentes; conservación de la presentación de estrella única. |
| Planetshine y HF6 | Se conservan algoritmos y límites. Para el campo dinámico se usan direcciones desde el anfitrión y su propia ocultación, no la transmisión directa del observador. |
| Tránsitos | Discos físicos planetarios, sin usar el tamaño de marcadores; silueta visual cuando el tránsito resuelto alcanza el umbral de píxel. |
| Panel | Extensión del panel existente con datos por fuente y presupuesto directo; español, sin reloj local ficticio. |
| Sombras | Reutilización de iluminación y contrato geométrico previos, sin nuevos mapas dinámicos por estrella. Certificación gráfica pendiente. |

## Decisiones y límites
- Las efemérides emplean las muestras del motor existente y el reloj del visor; el marco de referencia de inspección no se recalibra con el movimiento de cada estrella. Se mantienen los pesos visuales aprobados. La irradiancia relativa a la terrestre (Lsolar/distancia_AU²) se calcula aparte cuando hay datos; no se impone una nueva calibración radiométrica de brillo al renderizador.
- Se conserva el comportamiento óptico anterior para eclipses por lunas y anfitrión; se separan los solapamientos estelares magnificados de las pérdidas físicas nuevas. No se afirma que todas las transmisiones históricas sean integraciones radiométricas exactas. No se rediseñan las sombras ni los materiales.
- Los objetos oscuros con geometría resuelta pueden ocultar fuentes; no se inventa una fuente luminosa. Los datos insuficientes conservan la reconstrucción disponible. La composición visual exacta de objetos compactos y de solapamientos complejos requiere WebGL. No se dibujan tránsitos subpíxel ni siluetas planetarias ambiguas en solapamientos estelares.
- La integración se concentra en el visor superficial compartido, no en la sincronización integral de todas las vistas (40.7). No se altera el modelo atmosférico (40.4), ni se amplía la iluminación artificial (40.8).
- No se ha certificado la transmisión conjunta por anillos artificiales con geometría física insuficiente, ni sombras independientes completas de cada estrella sobre todos los objetos. No se ha medido rendimiento real de GPU o latencia de apertura.

## Validación efectivamente ejecutada
Auditor nuevo: 3.546 comprobaciones CPU con motor orbital real, geometría, HF14/HF16, RINGVIS y presupuesto luminoso (70/20/10 con transmisiones 0/1/.5 = .25). Incluye reversibilidad, paralaje, objetos oscuros, cobertura múltiple y separación física/óptica. Se añaden pruebas Vitest de contrato e integración del visor; no ejecutadas aquí.

Tipado estricto aislado: sky-stellar-403, HF14, HF16 y óptica RINGVIS. Transpilación de los TS modificados: sin diagnósticos sintácticos. Arquitectura: 1517 archivos de producción, seis capas. No se dispone de dependencias completas de Angular/Three.js para compilar ni ejecutar Vitest/Playwright/WebGL; queda pendiente la validación integral y visual.

Fallo histórico reproducido tanto en la base intacta (git archive HEAD) como en esta implementación: auditar-genesis-orbvis1r7-iluminacion-multiestelar.spec.cjs, doble de SystemScene sin eclipseArtificialBindingsR8, TypeError en .get(). No se altera la aserción. El cambio del auditor HF14 se limita a raíz de compilación y ruta de salida por el nuevo tipo compartido; no se debilitan sus comprobaciones.

### Resultados de la batería CPU y arquitectura
audit-sky-403.cjs: 0
GENESIS 40.3: 3546 comprobaciones numéricas superadas (motor orbital, HF14, HF16, RINGVIS y contrato luminoso).

audit-sky-402.cjs: 0
GENESIS 40.2: 11006 comprobaciones numéricas y de consumidores reales/dobles superadas. No incluye Angular/WebGL.

audit-sky-401.cjs: 0
GENESIS 40.1: 53545 comprobaciones numéricas y de contratos superadas. No incluye validación WebGL/Angular.

audit-sibling-orbit-hf6.cjs: 0
HF6: 96120 comprobaciones numéricas de la proyección superadas

audit-host-projected-reflection-hf5r5.cjs: 0
GENESIS 40.1-HF5R5: 18470 comprobaciones CPU y de integración estática superadas.

audit-host-lit-horizon-hf5r4.cjs: 0
GENESIS 40.1-HF5R4: 35265 comprobaciones CPU y de integración estática superadas.

audit-host-horizon-sync-hf5r3.cjs: 0
GENESIS 40.1-HF5R3: 67070 comprobaciones CPU y de integración estática superadas.

audit-host-reflection-continuity-hf5r2.cjs: 0
GENESIS 40.1-HF5R2: 191439 comprobaciones CPU y de integración estática superadas.

audit-host-reflection-chroma-hf5r1.cjs: 0
GENESIS 40.1-HF5R1: 12059 comprobaciones numéricas y de integración estática superadas.

audit-host-night-fill-hf5.cjs: 0
GENESIS 40.1-HF5: 281984 comprobaciones CPU y de integración estática superadas.
Pendientes: Angular/Vitest, compilación GLSL en WebGL y comprobación visual en la partida real.

auditar-genesis-colsurf-n2-hf11r5.spec.cjs: 0
GENESIS COLSURF.N2-HF11R5: 399524/399524 comprobaciones numéricas y contratos de integración estática correctos.
Pendientes: compilación Angular completa, tests Vitest y comprobación de píxeles WebGL reales.

auditar-genesis-colsurf-n2-hf12.spec.cjs: 0
GENESIS COLSURF.N2-HF12: 29331/29331 comprobaciones correctas (numéricas, bucle real con consumidores simulados y contratos estáticos).

auditar-genesis-colsurf-n2-hf14.spec.cjs: 0
GENESIS COLSURF.N2-HF14: 9653/9653 comprobaciones correctas (geometría, contraste independiente, consumidores de producción con dobles de Three.js y contratos estáticos).
Pendiente: Vitest/Three.js real, Angular, WebGL y datos locales de Chakos A-8 VI.

auditar-genesis-colsurf-n2-hf15.spec.cjs: 0
GENESIS COLSURF.N2-HF15: 41628/41628 comprobaciones correctas (reloj, órbitas, giro, eclipse y contrato de reinicio).

auditar-genesis-colsurf-n2-hf15r1.spec.cjs: 0
GENESIS COLSURF.N2-HF15R1: 2136/2136 comprobaciones correctas (óptica/reloj/eclipse reales, referencia CPU de silueta y compositor con renderer simulado).
Pendiente: Vitest con Three.js real, Angular y validación de píxeles WebGL.

auditar-genesis-colsurf-n2-hf16.spec.cjs: 0
GENESIS HF16: 2449 comprobaciones geométricas, numéricas, de consumidores con dobles e integración estática correctas.
DYSON.6-HF15: 737 comprobaciones adicionales de horizonte del observador, transición y transmisión directa/difusa en vacío; 3 contratos de integración estática.

audit-ringvis1-hf4.mjs: 0
RINGVIS.1-HF4 / HF4R1: 8842 comprobaciones CPU superadas. 1000 consultas de disco: 64.5 ms (sin renderizador).

auditar-genesis-orbvis1r7-iluminacion-multiestelar.spec.cjs: 1
<anonymous_script>:80
            const rankedIdsHF2R5 = this.eclipseArtificialBindingsR8.get(body.id)?.some(entry => entry.irradianceHF2R3)
                                                                    ^

TypeError: Cannot read properties of undefined (reading 'get')
    at Object.run (eval at extract (/tmp/g403/scripts/auditar-genesis-orbvis1r7-iluminacion-multiestelar.spec.cjs:116:62), <anonymous>:80:69)
    at Object.<anonymous> (/tmp/g403/scripts/auditar-genesis-orbvis1r7-iluminacion-multiestelar.spec.cjs:173:87)
    at Module._compile (node:internal/modules/cjs/loader:1730:14)
    at Object..js (node:internal/modules/cjs/loader:1895:10)
    at Module.load (node:internal/modules/cjs/loader:1465:32)
    at Function._load (node:internal/modules/cjs/loader:1282:12)
    at TracingChannel.traceSync (node:diagnostics_channel:322:14)
    at wrapModuleLoad (node:internal/modules/cjs/loader:235:24)
    at Function.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:171:5)
    at node:internal/main/run_main_module:36:49

Node.js v22.16.0

auditar-genesis-orbvis1r8-eclipses-multiestelares.spec.cjs: 0
ORBVIS.1R8: 757 comprobaciones CPU, índice espacial, controlador y ensamblado GLSL con dobles superadas.

auditar-genesis-orbvis3.spec.cjs: 0
ORBVIS.3: 19399 comprobaciones CPU y controlador de producción con dobles superadas

audit-archfast4.cjs: 0
ARCHFAST.4: 9287 comprobaciones del flujo de lectura con dobles de IndexedDB/Angular superadas. No mide latencia real ni sustituye las pruebas de integración.

verify-architecture.mjs: 0

GENESIS architecture verification PASSED.
Layers verified: 6
TypeScript files checked: 1517
Archivos spec excluidos de reglas de producción: 1437


## Validación visual pendiente
1. Sistema simple: comparar amanecer, atardecer, halo e intensidad con 40.2.
2. Binario y triple: comprobar separación dinámica, seguimiento, dirección de luces, avance/retroceso/pausa, cambio de observador y de vista.
3. Eclipse de una fuente y otras visibles: no compensar la pérdida; comprobar cobertura y transmisión en panel.
4. Luna de gigante con anillos: comprobar HF5R5, cromática, horizonte y HF6; anillos, tránsitos y sombra natural.
5. Compactos: comprobar emisión reducida/nula, ausencia de luces ficticias y ocultaciones.
6. Colonias: preservar luces artificiales, terreno, carreteras y nubes. Comparar apertura de superficies, FPS y consumo de memoria antes/después.
7. Confirmar que Archivo GENESIS conserva datos, ordenaciones e indexación sin reinicio inducido por el incremento.

## Archivos de la entrega
- ` docs/audits/40.3/informe.md `
- ` scripts/audit-sky-403.cjs `
- ` scripts/auditar-genesis-colsurf-n2-hf14.spec.cjs `
- ` src/app/presentation/infrastructure/colsurf-hf14-planet-sky.ts `
- ` src/app/presentation/infrastructure/colsurf-n1-local-night.ts `
- ` src/app/presentation/infrastructure/colsurf-n2-hf14-eclipses.ts `
- ` src/app/presentation/infrastructure/colsurf-n2-stellar-horizon-occlusion.ts `
- ` src/app/presentation/infrastructure/colsurf-ringvis1-hf4-optics.ts `
- ` src/app/presentation/infrastructure/colsurf-sky-403-integration.spec.ts `
- ` src/app/presentation/scientific-body-preview/scientific-body-preview.ts `
- ` src/app/presentation/scientific-body-preview/sky-panel-401.ts `
- ` src/app/presentation/scientific-body-preview/sky-panel-402.ts `
- ` src/app/simulation/astronomy/sky-stellar-403.spec.ts `
- ` src/app/simulation/astronomy/sky-stellar-403.ts `
