# GENESIS GASVIS.1-HF2 — Diferenciación morfológica efectiva y rendimiento

## Base y alcance

Base reconstruida aplicando los ZIP de 39.6, HF1–HF9 (incluido HF8-HF1), 39.8, RINGVIS.1, RINGVIS.1-HF1/HF2/HF3, GASVIS.1 y GASVIS.1-HF1, en orden. No se modifican archivos del dominio, propiedades científicas, anillos naturales o artificiales, iluminación, eclipses, HOSTVIS, ni navegación. No se modifican `package.json` ni dependencias. Se conservan las semillas visuales y las 26 paletas base de GASVIS.1 y sus modificadores físicos; una tercera zona usa un tono distinguible derivado de esa misma paleta. La reconstrucción visual no se persiste como ciencia.

## Morfología

Doce caminos de composición: liso, liso con tormentas aisladas, liso con nubes, bandas suaves, bandas intensas, bandas anchas, bicolor, tricolor, gradiente, velado, turbulento y vórtices. La elección usa una sal de semilla independiente de la paleta. El reparto de las tres familias predominantemente lisas es 28 % en gigantes gaseosos, 52 % en gigantes helados y 47 % en minineptunos (pesos teóricos, no una garantía de la composición de una galaxia concreta). Las bandas usan anchuras irregulares, contrastes y transiciones diferenciados; las tormentas y nubes tienen soporte espacial limitado. El atlas liso no recibe campos de ruido longitudinal. El velo superior mantiene alpha acotada y no crea bandas globales.

## Resolución y refinado

Se mantienen 256×128, 512×256 y 1024×512. El refinador VISCATM cambia su versión de caché visual de 3 a 4 (no cambia versión de ciencia). Elimina el refinado genérico GAS seguido de otro pase completo de ruido y deformación. Usa interpolación bilineal en una pasada, con coordenadas horizontales precalculadas. Solo se añade microdetalle acotado y respaldado por contraste local existente en familias compatibles; cero en campos constantes y en familias lisas, bicolor, tricolor y gradiente. No se añaden mallas ni capas de renderizado. Los consumidores de ficha, escena científica y LODGRP siguen llamando a los mismos módulos y contratos. El constructor real de atlas de LODGRP produce los mismos bytes que la generación directa; no se ha ejecutado un Worker real de navegador en esta revisión.

## Corrección de los tres timeouts

Se conserva `15_000` ms en los casos GAS_GIANT, ICE_GIANT y MINI_NEPTUNE. Se reemplaza la comparación recursiva de grandes arrays por una comparación exhaustiva byte por byte; no se reduce la cobertura de datos ni el número de resoluciones. Las pruebas antiguas que obligaban a añadir ruido a todas las atmósferas se actualizan para exigir detalle efectivo en familias bandeadas, ausencia de ruido en lisas, error RGB acotado frente a una referencia bilineal independiente, preservación de alpha, costura, determinismo, identidad y paridad exacta. La versión de caché esperada se actualiza a 4. En VISCATM.1c se normalizan CRLF para las aserciones de código existentes, sin eliminar sus controles.

Comparación CPU, Node v22.16.0, misma máquina, misma carga de los tres casos originales, `assert.deepEqual` exhaustivo en ambas versiones, una medición por caso (no benchmark WebGL ni Angular):

| Régimen | HF1 | HF2 |
|---|---:|---:|
| GAS_GIANT | 3437,5 ms | 197,1 ms |
| ICE_GIANT | 2988,4 ms | 160,9 ms |
| MINI_NEPTUNE | 2772,9 ms | 91,9 ms |

Auditor HF2 final: 170,6 / 115,0 / 81,6 ms para los tres contratos en su propia muestra de entrada. No es una promesa de tiempos en otro equipo.

## Validación efectivamente realizada

- Auditor `audit-gasvis1-hf2.mjs`: 25.818 comprobaciones, 24.576 semillas, 36 combinaciones de régimen/familia, igualdad de píxeles de ficha y refinador, constructor LODGRP, morfología en grises y misma paleta, transparencia, fuente inmutable, costuras y límites.
- Auditor GASVIS.1: 5.560 comprobaciones.
- RINGVIS.1: 690.085 comprobaciones; HF2: 222.236; HF3: 9.724.
- Auditores VISCATM.1, 1b, 1c y LOD2.1: 55, 26, 27 y 37 comprobaciones.
- 41 casos ejecutados mediante un adaptador local de aserciones Node (no Vitest ni Angular). Se ejecutaron los cuerpos de cinco archivos spec puros; los casos que requieren Three.js no se ejecutaron con este adaptador.
- TypeScript estricto del generador, refinador, módulo de morfologías, helper y grafo de dependencias del Worker LODGRP, con lib ES2022/WebWorker. Comprobación de tipos de specs puros con declaraciones de prueba temporales y transpilación del spec con Three.js. No se incluye el adaptador temporal ni esas declaraciones en el ZIP.
- Auditoría de arquitectura: correcta tras recrear únicamente en la copia de trabajo el directorio vacío `src/app/observation`, omitido por el ZIP base. No se modifica esa auditoría ni se incluye un cambio de arquitectura en la entrega.
- `muestras-morfologicas.png`: proyecciones esféricas de los atlas RGBA realmente producidos por el código, a 1024×512, en color y escala de grises. Se ha orientado la vista de diagnóstico hacia las perturbaciones locales para mostrar su forma. No se representa el renderizador Three.js ni el tratamiento de anillos/atmósfera final.

## Pendiente

No se dispone de las dependencias completas del proyecto para ejecutar Angular/Vitest, build, E2E, render WebGL y benchmark de FPS. Debe validarse la escena científica real, fichas, anfitriones desde lunas y ausencia de regresiones visuales. Se mantiene la resolución y el pipeline de consumo existentes; el resultado visual final depende del renderizador. No se certifica una mejora de FPS ni la ausencia de regresiones de integración únicamente con pruebas CPU.
