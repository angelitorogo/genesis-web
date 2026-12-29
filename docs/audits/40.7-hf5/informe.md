# GENESIS 40.7-HF5 — Estabilización del seguimiento de cámara

## Alcance

Base de la modificación: `system-scene.ts` recuperado del incremental HF4 exacto.
El vídeo aportado muestra un planeta seguido con una luna próxima, en tiempo físico.
La reproducción gráfica no está disponible en este entorno. Se identificaron dos
incoherencias del pipeline de animación, no una confirmación visual de causalidad exclusiva:

- La proyección local VISCORB se aplicaba después del seguimiento de cámara salvo al seguir una nave.
- El callback síncrono `change` de OrbitControls solo estaba protegido cuando existía una flota Dyson. En los demás casos podía producir un segundo render en el mismo fotograma.

## Cambio

Cada RAF aplica el tiempo natural, prepara la proyección local, actualiza el seguimiento
con la pose definitiva y publica un único render. La flota sigue recibiendo el reloj
decorativo de HF4; cuando se sigue una nave se actualiza antes de la cámara, en los
demás casos después de la cámara para preservar la evaluación LOD. La protección se
libera incluso si hay excepción. Los renders independientes de entrada, resize y
worker conservan su preparación local; la telemetría se emite tras publicar la pose.
No se modifican las velocidades, escalas, relojes, cuerpos físicos ni las fichas.

## Validación efectuada

- `audit-system-scene-frame-407-hf5.cjs`: 3.098 comprobaciones CPU con métodos reales extraídos y dobles de escena/cámara/flota; seguimiento de planeta, luna, estrella, menor, estación, nave, sin seguimiento, ambos modos, reversión, pausa, salto y render independiente. La secuencia de HF4 incumple el orden local antes de cámara.
- `audit-system-scene-clock-407-hf4.cjs`: 47.972 comprobaciones CPU. Se adaptan los dobles al nuevo contrato de métodos; sin rebajar las aserciones anteriores.
- `audit-sky-407.cjs`: 32.636 comprobaciones CPU (incluye 64 controles HF1).
- `audit-sky-405.cjs`: 62.018; `audit-sky-406.cjs`: 116.600; `audit-sky-403.cjs`: 3.546.
- `verify-architecture.mjs`: 6 capas, 1.516 archivos TS de producción en la base parcial reconstruida.
- `auditar-genesis-orbvis2.spec.cjs`: error anterior a HF5 (`0.125 !== 0.5`, línea 21) reproducido en HF4. Solo se adapta el doble de runtime a la nueva secuencia; no se cambia la expectativa de escalas ni se da por superado el test.

Entorno: código de escena HF4 exacto, base de fase 40 y los incrementales astronómicos necesarios para las auditorías indicadas, no copia íntegra del estado local del usuario.
No se dispone de las dependencias Angular/Three/Vitest/Playwright del proyecto; quedan pendientes build, pruebas Angular y E2E y verificación gráfica real. El vídeo no permite confirmar por sí solo si hay además otra causa de vibración. No se necesita reindexar el Archivo GENESIS.
