# GENESIS COLSURF.N1R3 — Cadencia astronómica lenta coherente

## Diagnóstico

En COLSURF.N1R2, `scientificBodyPreviewAnimationStepV1` seguía recibiendo
`spinPlaybackDaysPerRealSecond` y, para lunas, podía usar `1` día simulado por
segundo real, incluso durante la inspección colonial. La vista planetaria de
rotación libre tiene una cadencia de presentación máxima de 30 s/vuelta.
Ambos mecanismos ocasionan tránsito solar y lunar excesivamente rápido en
un escenario de superficie, aunque la proyección geométrica fuese correcta.

## Corrección

Se ha creado un reloj de inspección **único** exclusivamente para colonias
planetarias, independiente de las cadencias de la ficha orbital:

- Período visual planetario mínimo de 1.200 segundos (20 minutos) por giro.
- Avance máximo de 1/240 día físico por segundo para evitar aceleraciones
  excesivas de lunas en planetas con días muy largos.
- Evolución de spin del planeta basada en su **período de rotación real**.
- Las lunas de la bóveda y las órbitas contextuales utilizan los mismos días
  simulados transcurridos, sin duplicar factores de presentación.
- El ángulo visual al entrar se conserva y no se aplica un salto inicial.
- Al salir, se guarda un desplazamiento de presentación para restablecer la
  cadencia de la ficha sin un salto súbito de orientación.
- Sin período de rotación válido, la corrección no inventa movimiento.

## Alcance de archivos

1. `src/app/presentation/infrastructure/colsurf-n1r3-sky-cadence.ts` (nuevo)
2. `src/app/presentation/infrastructure/colsurf-n1r3-sky-cadence.spec.ts` (nuevo)
3. `src/app/presentation/scientific-body-preview/scientific-body-preview.ts` (modificado)
4. `scripts/auditar-genesis-colsurf-n1r3.spec.cjs` (nuevo)

## Restricciones conservadas

No se modifican los métodos de cámara, la lógica diurna de atmósfera,
COLSURF.6H/6I ni la generación, textura, proximidad o posición de las nubes HF4R2.
No se modifica el motor de rotación/orbita ni la persistencia del dominio.

## Validaciones efectuadas

- Auditorías COLSURF.3, .4, .6R1, .6G, .6H, .6I, nubes HF1-HF4R1 y
  N1/N1R1/N1R2: correctas.
- Auditoría nueva N1R3: 16/16.
- Arquitectura: 6 capas, 1.321 archivos TypeScript.
- Módulo puro de cadencia: TypeScript estricto, correcto.
- Sintaxis/transpilación TS de los módulos afectados: sin errores.

**Pendiente:** `ng test`, `ng build`, E2E y comprobación visual WebGL,
con los módulos instalados en la máquina del usuario.

## Escenarios visuales prioritarios

- Planeta 24h: aproximadamente 0,3 grados por segundo de giro celeste.
- Planeta de día corto: limitar la vuelta visual a 20 minutos sin alterar la
  duración física del día.
- Planeta con rotación prolongada: ritmo aún más lento cuando el avance
  de días simulados haría orbitar lunas demasiado rápido.
- Entrar/salir de inspección: sin saltos de fase ni pérdida de módulos.
- Luna real en el cielo: movimiento orbital relativo lento y consistente con
  el mismo tiempo que rige el movimiento aparente de las estrellas locales.
