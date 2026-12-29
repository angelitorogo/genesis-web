# GENESIS 40.7-HF11 — Animación independiente de la ficha y alineación de colonias

Base: 40.7-LUNARVIS.1-HF3R1. Se recuperaron explícitamente las versiones de los archivos de ficha de sus últimos incrementales propietarios (HF1 lunar, HF8, 40.1-HF4 y 40.5). No se reemplaza el motor de cielo superficial.

- La animación básica del visor usa `scientificBodyPreviewAnimationStepV1`, `autoRotate`, y las cadencias visuales originales. El reloj astronómico compartido solo controla la fase de la ficha durante inspección superficial. En el retorno se recuperan los días orbital y de giro, los desfases y el estado de pausa de la ficha; la inspección directa de colonia conserva el encuadre automático histórico. El reloj astronómico sigue compartido con la escena científica y conserva sus ajustes para las superficies.
- Se conserva el encuadre al salir de exploración superficial. El botón de centro de colonia se alinea al borde inferior del grupo de coordenadas; las etiquetas largas admiten salto de línea.

## Validación efectuada

Auditoría específica HF11: 4.331 comprobaciones CPU; encuadre HF2/HF3: 26.514; HF7: 1.473; HF8: 126; cielo 40.7: 32.636; LUNARVIS.1: 18.764; HF3R1: 6.778. Transpilación sintáctica del spec modificado. No equivale a compilación Angular completa ni a ejecución de Vitest/Playwright o render WebGL. No hay node_modules del proyecto. Pendiente comprobar la alineación real en el navegador.

No se modifica persistencia, semilla, geometría, iluminación ni el motor óptico de HF3R1. No es necesario reindexar.
