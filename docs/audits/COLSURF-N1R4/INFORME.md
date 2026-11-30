# GENESIS COLSURF.N1R4 — Recuperación de la animación del cielo

## Incidencia
N1R3 reemplazó la velocidad de N1R2 por un período visual mínimo de 1.200 segundos. Un planeta con rotación de 24 h tardaba 20 min reales en completar un giro y, para períodos mayores, el límite de 1/240 día/s alargaba el ciclo todavía más. Esto daba la impresión de escena congelada y dificultaba observar atardeceres y estrellas nocturnas. Además, el animador recibía `0` cuando no se había podido resolver un período de giro, bloqueando también el movimiento orbital colonial.

## Corrección acotada
- Ritmo visible mínimo: 180 s por ciclo para rotadores cuyo avance no supera el límite físico de inspección.
- Límite de avance compartido: 1/24 día simulado por segundo real para no reintroducir las órbitas de 1 día/s anteriores.
- Tiempo unificado entre giro planetario y lunas cuando se conoce el período real.
- Para período de giro no disponible, el fallback recupera el tiempo orbital limitado sin inventar una rotación estelar física.
- Conservadas todas las transformaciones de cámara, luces y efectos de N1R2/N1R3.
- **No se altera la física del dominio**: 180 s es solamente la aceleración elegida para visualizar la evolución.

## Contrato para pruebas WebGL
En un planeta con giro de 24 h, tomando como referencia una colonia bajo el Sol:
- 15 s: el cielo debe desplazarse unos 30°.
- 45 s: el horizonte debe pasar por el crepúsculo.
- 90 s: cielo nocturno y estrellas si la atmósfera y nubes lo permiten.
- 180 s: un ciclo completo.

En rotadores lentos, la duración aumenta según el período real y el límite lunar. La visibilidad nocturna depende también de la orientación inicial de la colonia.

## Alcance de validación
Auditoría Node basada en los cálculos del módulo TypeScript, comprobación de fuente e inspección estática; tests Vitest incorporados. No se afirma validación WebGL o Angular sin ejecución real en el equipo del usuario.
