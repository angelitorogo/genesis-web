# GENESIS COLSURF.4R5 — Recuperación de textura del suelo y corrección de franja azul residual

## Objetivo

Conservar las mejoras de horizonte y estabilidad de COLSURF.4R4, pero recuperar la definición del suelo y eliminar la franja azulada residual sobre el terreno planetario.

## Medidas implementadas

1. Incremento del contraste mineral multiescala del shader nativo del suelo.
2. Recuperación de detalle macro y fino en primer plano y media distancia.
3. Aumento moderado del relieve óptico, manteniendo el control anti-parpadeo de la luna.
4. Separación explícita entre `skyHex` y `horizonHex` para que el azul quede reservado al cielo.
5. Mezcla de la bruma de horizonte con una base superficial neutra/cálida, sin alterar el color del cielo.

## Restricciones respetadas

- sin cambiar cámara,
- sin reintroducir placas o anillos de horizonte,
- manteniendo el control de normales a ángulos rasantes,
- conservando el determinismo.
