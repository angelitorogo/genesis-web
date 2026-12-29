# GENESIS 40.7-HF8 — Limpieza visual del reloj y la cabecera

Base: 40.7-HF7. Solo presentación y pruebas: no se modifica ningún TypeScript de producción.

- Indicador de velocidad: ×1 en avance, −×1 en retroceso (y el multiplicador seleccionado para otras velocidades). Sin etiquetas redundantes de velocidad o sentido. La pausa se muestra mediante el botón Reanudar y su estado accesible; se conserva el signo de retroceso.
- Panel flotante: dos columnas iguales para los modos y controles de reproducción; botones de velocidad simétricos; restablecimiento del instante inicial a ancho completo. El botón de ajuste de velocidad se denomina VELOCIDAD ×1 y conserva su función. No cambia la altura de la barra.
- Cabecera de la escena: solo ESCENA CIENTÍFICA 3D. Se retiran los dos rótulos informativos, no las estructuras Dyson ni sus fichas.

## Comprobaciones ejecutadas

| Auditoría | Comprobaciones |
|---|---:|
| HF8 (expresiones reales de plantilla, estructura, reglas CSS y transpilación de specs) | 126 |
| HF7 | 1473 |
| HF6 | 62996 |
| HF5 | 3098 |
| HF4 | 47972 |
| HF2/HF3 | 26514 |
| 40.7 | 32636 |
| HF1 (acontecimientos) | 64 |
| Arquitectura | 1516 archivos TS |

Prueba aislada con Chromium, usando los elementos del panel y las reglas SCSS aplanadas, sin Angular ni WebGL: 1440×900, 768×1024, 390×844. Alturas de barra idénticas antes y después (60,9; 112; 204,2 px respectivamente). Alineación, tamaños simétricos, reinicio a ancho completo, acceso al último botón mediante scroll y ausencia de desbordamiento horizontal confirmados. Esta prueba no equivale a una ejecución completa de GENESIS.

Se adaptan los specs de ambos componentes a la presentación simplificada. Pendientes: ejecución real de Angular, Vitest, Playwright, build y validación visual de la escena completa, por ausencia de dependencias del proyecto en la reconstrucción local. No requiere reindexación.
