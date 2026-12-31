# GENESIS 41.5 — Reconciliación hidrológica, criogénica y del volcanismo extremo CT-0

## Alcance y cambios

- La ficha planetaria y el panel hidrológico de exploración comparten la auditoría de persistencia existente. La falta de convergencia del modelo de fases y una incompatibilidad térmica no pueden acreditarse como agua persistente. Las coberturas, fracciones e inventarios se conservan; el índice relativo no es masa, el área no es espesor y la clase océano global (≥85 %) no equivale necesariamente a ausencia de tierras emergidas. Hielo de alta presión: escenario, no confirmación.
- Para las lunas, el resultado físico 32.F.2c presente/ausente/no resuelto tiene prioridad sobre el régimen V1 en las fichas y la exploración. El estado se proyecta desde los datos científicos ya autorizados, no desde una máscara. El modelo heredado queda como potencial cuando falta el dato físico. Se identifica el carácter reconstructivo de la cobertura lunar.
- La ficha compacta conserva los diagnósticos de balance de agua, flujo térmico mareal y radiogénico y criovulcanismo ya calculados. La energía interna no certifica erupciones, géiseres, agua líquida ni habitabilidad; sin inventario H₂O no se acredita criovulcanismo acuoso. No se resuelven volátiles distintos del agua por esta vía.
- Se mantienen los motores existentes de criosuperficie, volcanismo, texturas, geometría, mapas y clima. Pruebas CPU ejercitan máscaras y costuras, separación hielo/líquido/lava, reconstrucción lunar y determinismo. No se añaden géiseres ni simulación eruptiva o evolución.
- Ningún cambio en generadores, composición, masas, órbitas, identidades, especies/civilizaciones, IndexedDB o índices. No reindexar.

## Casos reales V3 de Elixisis

| Cuerpo | Observación reproducida | Ruta relativa |
|---|---|---|
| Baetia B-5 | 12,15 % de cobertura líquida modelada, mares; persistencia a contrastar con saturación | /system/0/-30064771048/0/planet/12 |
| Baetia A-1 | 0,716 % de líquido local, no persistente | /system/0/-30064771048/0/planet/0 |
| Baetia A-5 | 13,70 K, hielo 100 %, líquido 0 % | /system/0/-30064771048/0/planet/4 |
| Baetia B-1 | índice volcánico 86,93 %, no implica ese porcentaje de lava | /system/0/-30064771048/0/planet/8 |
| Riakis B-5 II | océano H₂O ausente, sin inventario de formación; mareas extremas | /system/0/42949672974/0/planet/4/moon/1 |
| Riakis B-5 IV | océano modelado presente; flujo total 0,018254 W/m² | /system/0/42949672974/0/planet/4/moon/3 |
| Riakis B-5 VII | océano modelado presente; flujo total 0,003499 W/m² principalmente radiogénico | /system/0/42949672974/0/planet/4/moon/6 |
| Riakis AB-6 I | 40,82 K, flujo total 3,064421 W/m²; dominio de transporte térmico no válido | /system/0/42949672974/0/planet/14/moon/0 |

Riakis AB-6 I: la temperatura superficial es inferior a 100 K, límite constitutivo del modelo radial actual. No resolver el océano no es demostrar su ausencia. La evaluación biológica y sus tres especies no se cambian; reconciliación de habitabilidad/VIDA prevista en 41.10.

Búsqueda acotada de océanos globales de semilla V3: 80 sistemas/467 planetas examinados, sin candidatos de clase OCEAN o régimen GLOBAL_OCEAN en esa muestra; no permite inferir ausencia en el universo. Límites de 85 % y 100 % y reconstrucción del 90 % probados con entradas sintéticas.

## Validación de esta entrega

- Base recuperada 40.11-HF1 más incrementales disponibles hasta 41.4; no acceso al árbol local del usuario.
- Ejecución aislada de 42 casos / 486 aserciones con adaptador de pruebas Node y transpilación TypeScript (no Angular/Vitest real); SHA-256 equivalente mediante Node crypto. Tipado estricto aislado de la nueva suite y dependencias con TypeScript 5.8.3 y declaraciones locales de dependencias externas.
- `npm run test:architecture`: superado (1550 archivos TypeScript, 6 capas).
- Prueba de paridad de la proyección y prueba de tarjeta lunar incluidas; ejecución Angular/Vitest, compilación Angular y validación WebGL pendientes en la instalación con dependencias. El intento aislado de cargar la suite de paridad se detuvo al faltar @angular/core.
- Instalar el ZIP desde la raíz de genesis-web, ejecutar las pruebas concretas indicadas en la entrega y comparar ficha, panel y apariencia superficial con los casos de arriba.
