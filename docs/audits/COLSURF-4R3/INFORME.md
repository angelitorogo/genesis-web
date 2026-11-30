# GENESIS COLSURF.4R3 — Horizonte continuo y cielo atmosférico mejorado

## Objetivo

Corregir los defectos residuales detectados tras COLSURF.4R2:

- rocas o puntos visibles sobre la franja de cielo/horizonte,
- corte prematuro de la superficie antes del cielo,
- fondo atmosférico demasiado plano en planetas con atmósfera.

## Medidas implementadas

1. Añadida una **malla opaca de continuidad de horizonte** que prolonga visualmente la superficie del anfitrión sin recuperar la antigua placa translúcida problemática.
2. Replegado del **campo de rocas local** para que no contamine la línea del horizonte.
3. Sustitución del fondo atmosférico plano por un **background procedural con gradiente y nubes blancas sutiles**.
4. Reajuste moderado de la bruma para mejorar la transición superficie → horizonte → cielo.

## Restricciones respetadas

- no se toca la cámara restaurada,
- se conserva la solución nativa estable del terreno,
- se mantienen las auditorías previas y el presupuesto geométrico.
