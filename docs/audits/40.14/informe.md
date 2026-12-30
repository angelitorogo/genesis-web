# GENESIS 40.14 — Informe de implementación

Base reconstruida: 40.11-HF1 + UI.1 + 40.12 + 40.12-HF1 + 40.13 y sus incrementales HF1, HF2, HF3, HF3R1, HF4 y HF5. El ZIP anterior de 40.14 no es un prerrequisito. No contiene HF2 (iluminación de inspección, descartada). Esta entrega consolida contratos físicos sin rehacer renderizado, ecosistemas ni persistencia.

## Cambios

- Reconciliación de tres archivos comunes con 40.13-HF5 (ficha, plantilla y escena) por fusión a tres bandas sin conflictos. Se conservan las auroras HF4, el modelo espectral HF3, fondo galáctico y controles HF5.
- `skyOpticalChannels4014`: reutiliza los motores de 40.13, separa columna local de columna de referencia auroral y distingue estimación óptica de reconstrucción estadística. El adaptador de superficie conserva la orientación y los parámetros del shader. No alimenta la irradiancia.

- `sky-model-4014`: referencia estelar y orbital compartida, observador, resultado local 40.1 y canales derivados del diagnóstico. El presupuesto visual no representa irradiancia física. No reutilizar un estado estacional de otra fecha, región o cuerpo.
- `sky-ephemeris-4014`: composición baricéntrica, cancelación de anclajes comunes, muestra orbital, fase geométrica y ley de Lambert, horizonte esférico. HF14 conserva su calibración; HF11R4 conserva su límite de fase llena.
- `sky-eclipse-4014`: mismo integrador de discos HF14 para render y calendario de pares. No se convierte una cobertura de un par en cobertura conjunta de varios ocultores.
- Panel: utiliza dirección física reconstruida cuando se dispone de ella. La elevación sigue medida respecto al plano tangente; la visibilidad considera la depresión del horizonte. El calendario y las trayectorias usan ese mismo horizonte de referencia. Los efectos de relieve, atmósfera y magnificación siguen en sus adaptadores.
- Reloj: propietarios explícitos de las vistas, caché de hasta 64 relojes inactivos más los activos. Una vista viva no puede ser expulsada por visitar otros sistemas. Se libera la referencia al destruir la vista.
- Órbitas: WeakMap con una única muestra exacta por objeto de movimiento inmutable. No cachea objetos mutables, no interpola ni comparte escenas Three.js.
- Sin cambios en IndexedDB, geometría, nombres, mapas científicos, ganancias luminosas, interfaz estructural ni escalas ópticas.

## Resultado comprobado en el entorno de preparación

- 21 auditorías CPU y de contratos ejecutadas individualmente: todas código de salida 0 tras reconciliar dos auditorías históricas. Nueva auditoría: 8638 comprobaciones. No se suman los recuentos solapados de las auditorías históricas.
- Arquitectura: 6 capas, 1549 archivos TypeScript de producción verificados.
- Semántica estricta de los siete módulos del núcleo y sus dependencias puras: 0 diagnósticos con TypeScript 5.8.3 disponible en el entorno. Las auditorías incluyen comprobaciones de sintaxis de consumidores. La versión TypeScript 6 del proyecto no está instalada aquí.
- La auditoría antigua 40.1 fallaba también en la base validada por el literal «Ciclo visual» y el antiguo formato de pausa. Se han reconciliado las expectativas con el texto vigente, conservando las comprobaciones numéricas. La auditoría 40.9 sustituye la aproximación plana por casos analíticos de disco proyectado y tolerancia de cuadratura, y añade pruebas de altitud; el kernel de render no se recalibra. La auditoría 40.6 sigue ejecutando el método real del panel con dobles.
- Dos fallos reproducidos también en 40.13-HF5: la auditoría 404-HF1 esperaba que la lista de argumentos terminase antes de los nuevos canales; la de escena 407-HF4 carecía de un doble para `updateSeasonal4012`. Se comprueba el mismo prefijo de argumentos con posibilidad de argumentos posteriores y se verifica explícitamente la llamada estacional y su fecha.
- El shader auroral de HF4, el modelo físico/óptico 4013 y el módulo de controles HF5 son idénticos byte a byte a la base. Se ha vuelto a compilar y enlazar el fragmento GLSL ES 3.00 de HF4 con Mesa.
- Pendientes: Angular/Vitest, compilación global, Workers completos, Playwright, WebGL de la aplicación y medición comparativa de memoria/FPS del equipo del usuario. No existe certificación gráfica o de rendimiento definitiva.

## Auditorías ejecutadas

- `audit-aerial-optics-409-hf1.cjs`: superada (salida 0).
- `audit-artificial-lighting-408.cjs`: superada (salida 0).
- `audit-fiche-animation-407-hf11.cjs`: superada (salida 0).
- `audit-lunarvis1-hf6-mega-orbit.cjs`: superada (salida 0).
- `audit-natural-night-lighting-4011.cjs`: superada (salida 0).
- `audit-seasonal-climate-4012.cjs`: superada (salida 0).
- `audit-sky-401.cjs`: superada (salida 0).
- `audit-sky-402.cjs`: superada (salida 0).
- `audit-sky-403.cjs`: superada (salida 0).
- `audit-sky-404-hf1.cjs`: superada (salida 0).
- `audit-sky-404.cjs`: superada (salida 0).
- `audit-sky-405.cjs`: superada (salida 0).
- `audit-sky-406.cjs`: superada (salida 0).
- `audit-sky-407.cjs`: superada (salida 0).
- `audit-sky-calendar-409.cjs`: superada (salida 0).
- `audit-sky-orientation-4010.cjs`: superada (salida 0).
- `audit-skymodel-4014.cjs`: superada (salida 0).
- `audit-system-scene-clock-407-hf4.cjs`: superada (salida 0).
- `audit-system-scene-frame-407-hf5.cjs`: superada (salida 0).

- `audit-sky-phenomena-4013.cjs`: 72441 comprobaciones, superada.
- `audit-fiche-zoom-407-hf2.cjs`: 30490 comprobaciones, superada.

Ejecutar nuevamente con `node scripts/audit-skymodel-4014.cjs --integral`. El parámetro añade las 20 auditorías de regresión enumeradas. La ejecución consecutiva integral excedió el límite del entorno; los resultados se obtuvieron en grupos e individualmente.
