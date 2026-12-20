# GENESIS 40.1-HF3 — Clarificación y simplificación de los controles del reloj astronómico

Base: FASE40-BASE + 40.1 + 40.1-HF1 + 40.1-HF2.

## Alcance
- `INSPECTION` conserva su identidad interna y todas sus cadencias; su nombre visible pasa a «Ciclo visual».
- `PHYSICAL` conserva su identidad interna y equivalencia de segundos durante la reproducción. El texto explica el modo activo y la velocidad elegida, incluida la pausa.
- La rotación visual de referencia no se presenta como duración del día solar ni como período físico de un cuerpo. Si la rotación es síncrona o no está resuelta, la cadencia sigue siendo una referencia visual, no una garantía de giro completo.
- Se elimina el signo positivo del multiplicador. El signo negativo se conserva al elegir retroceso; se muestra «Avance», «Retroceso» o «En pausa». Los botones de sentido mantienen su estado seleccionado.
- «Pausar reloj» / «Reanudar reloj», explicación breve de que solo cambia la visualización y estilos adaptables a ancho reducido.
- La terminología coincide en el panel astronómico y diagnósticos; `skyClockSummary401` únicamente formatea texto.
- Se conservan identificadores de pruebas, handlers, señales, modo inicial, seis factores y duraciones de referencia. No se toca el reloj HF12/HF15, SkyModel físico, efemérides, iluminación, materiales, sombras, eclipses, CT-0, VIDA ni persistencia.

## Validación efectuada
- `audit-sky-401.cjs`: 53.545 comprobaciones.
- `auditar-genesis-colsurf-n2-hf12.spec.cjs`: 29.331.
- `auditar-genesis-colsurf-n2p1.spec.cjs`: 19 (adaptada solamente la aserción de etiqueta del botón de pausa).
- `auditar-genesis-colsurf-n2-hf15.spec.cjs`: 41.628.
- `auditar-genesis-colsurf-n2-hf14.spec.cjs`: 9.653.
- `auditar-genesis-39-1-hf2.spec.cjs`: 11.035.
- Arquitectura: 1.506 archivos TS de producción.
- Tipado estricto aislado del adaptador y transpilación de los cuatro TS modificados.
- Pruebas de integración ampliadas para verificar texto, equivalencias, seis velocidades, pausa, dirección y cambio de modo sin alterar velocidad ni pausa.

Pendiente: Angular/Vitest, build y Playwright, así como comprobación visual en navegador. No hay node_modules en el entorno. Los auditores independientes no sustituyen dichas validaciones.
