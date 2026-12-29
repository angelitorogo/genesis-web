# GENESIS 40.7-HF7 — Panel flotante y ritmo de exploración predeterminado

Base: 40.7-HF6. Aplicar sobre el proyecto actualizado; no revertir HF4–HF6.

## Cambios
- El panel temporal es una superposición absoluta bajo la barra, con ancho máximo de 24 rem, desplazamiento interno y cierre explícito o Escape. La barra conserva su altura y el botón tiene texto constante para evitar saltos por ON/OFF. No se modifica la cámara, la escena WebGL ni el navegador de objetos.
- `INSPECTION` pasa a ser el estado inicial del reloj compartido (×1, avance, sin pausa). El botón «Restablecer tiempo inicial» también vuelve a ese estado. La preferencia explícita durante la sesión se conserva al abrir/cerrar el panel y entre vistas del mismo sistema. Los saltos a acontecimientos mantienen el modo físico en pausa.
- «Ritmo de exploración» sustituye a «Ciclo visual» en las dos interfaces, sus resúmenes y diagnósticos; «Tiempo físico» se conserva. Los códigos internos no cambian.
- Al entrar/salir de una superficie o inicializar una ficha se instala la cadencia existente de esa vista aunque el reloj ya esté en modo de exploración. Se conserva el instante, la dirección, la pausa y el multiplicador. El ajuste HF4 de la escena científica no cambia.
- No se modifican las fórmulas físicas, la interpolación HF6, el seguimiento HF5, la cadencia orbital HF4, ni el encuadre HF2/HF3. No hay migraciones ni reindexación.

## Validación efectuada
| Prueba | Resultado |
|---|---|
| `audit-clock-presentation-407-hf7.cjs` | 1473 comprobaciones CPU |
| `audit-sky-407.cjs` | 32636 |
| `audit-system-scene-clock-407-hf4.cjs` | 47972 |
| `audit-system-scene-frame-407-hf5.cjs` | 3098 |
| `audit-viscorb-stability-407-hf6.cjs` | 62996 |
| `audit-fiche-zoom-407-hf2.cjs` | 26514 |
| `audit-sky-406.cjs` | 116600 |
| `audit-sky-405.cjs` | 62018 |
| `audit-sky-403.cjs` | 3546 |
| `verify-architecture.mjs` | 1516 archivos TS |

Prueba de geometría en Chromium (maqueta DOM con controles representativos de Xephus y las reglas de la hoja SCSS convertidas a CSS; no es la aplicación Angular):
- 1440 × 900: altura de barra 60,9 px, idéntica antes y después; panel 384 × 225,3 px.
- 768 × 1024: altura de barra 112,0 px, idéntica; panel 384 × 225,3 px.
- 390 × 844: altura de barra 204,2 px, idéntica; panel 364 × 225,3 px.
- Las coordenadas de botones y leyenda permanecieron iguales al abrir y cerrar; el panel se mantuvo dentro de la escena.

Pruebas Vitest actualizadas para solicitar explícitamente el modo físico cuando esa era la hipótesis, verificar el nuevo inicio y restablecimiento, así como las nuevas etiquetas y el cierre. La auditoría HF4 también selecciona explícitamente el modo físico para su prueba de transición de modos; sus aserciones se conservan.

Limitaciones: reconstrucción parcial a partir de los incrementales recuperados, sin node_modules locales. No se ha ejecutado el compilador Angular completo, Vitest ni Playwright del proyecto; tampoco se ha probado WebGL. Se requiere validación final en el navegador de GENESIS.
