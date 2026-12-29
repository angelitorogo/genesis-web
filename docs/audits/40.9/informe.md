# GENESIS 40.9 — Efemérides dinámicas, calendario astronómico local y navegación temporal por acontecimientos

## Base y alcance
Incremental sobre 40.8. Se han contrastado los archivos de partida con los últimos ZIP que los modificaron. No se modifica la generación, IndexedDB, iluminación, cámara, tamaños ópticos ni el renderizador del cielo.

## Implementación
- Amplía el buscador de 40.7 con culminación inferior, salidas/puestas lunares, fases del anfitrión, ocultaciones lunares, tránsitos de planetas, conjunciones y oposiciones respecto a una estrella y entre dos lunas.
- Panel opcional en el inspector superficial existente. Selección de estrella, luna, segunda luna y otro planeta, intervalo, categoría y resultados sin localizar/no resueltos. Resultados ordenados por instante, referencias explícitas y tiempo físico restante. Se calcula el próximo acontecimiento de cada tipo para los cuerpos seleccionados, no un catálogo exhaustivo de todos los pares ni de todas las recurrencias.
- El Worker procesa las búsquedas individuales en segundo plano, emite resultados progresivos y se termina al cancelar/cerrar/cambiar de emplazamiento. Si no puede crearse se usan tareas sucesivas de presupuesto reducido. No se inicia trabajo durante la apertura de la superficie si el calendario permanece cerrado.
- El salto usa el reloj compartido existente, exclusivamente visual, en tiempo físico y pausa. En contactos se ofrece inicio, interior estimado y final si fue localizado. No se certifica el máximo fotométrico ni la cobertura conjunta de varios ocultadores.
- Presupuesto por búsqueda: hasta 8192 pasos de barrido, más refinamiento acotado; tope temporal de 3650 días físicos. El tramo realmente examinado se informa. No localizado no implica inexistencia.
- La geometría utiliza radios físicos, efemérides existentes y ubicación del observador. Se usa el horizonte geométrico de referencia, no se resuelven aquí relieve, refracción, transparencia ni los tamaños ópticos amplificados. Fases relativas a la estrella elegida, desde el centro del cuerpo observador; no equivalen a fracción de iluminación total en campos multiestelares. Conjunciones/oposiciones dentro de 5 grados respecto de la alineación exacta; no garantizan visibilidad.
- En sistemas con referencia estacional insuficiente se conserva la declinación aparente etiquetada como estimación. Se muestra tolerancia numérica objetivo, paso e intervalo examinado; no se atribuye incertidumbre física numérica sin datos.

## Verificación realizada
- `audit-sky-calendar-409.cjs`: 2355 comprobaciones CPU y de contratos.
- `audit-sky-407.cjs`: 32636 comprobaciones CPU (incluye 64 controles HF1).
- `audit-artificial-lighting-408.cjs`: 7405 comprobaciones.
- `audit-fiche-animation-407-hf11.cjs`: 4331 comprobaciones.
- `audit-lunarvis1-hf6-mega-orbit.cjs`: 8652 comprobaciones.
- `npm run test:architecture`: 1535 archivos TS de producción.
- Transpilación aislada de los seis TS modificados/creados, sin diagnósticos sintácticos. Diagnósticos semánticos estrictos dirigidos a los cuatro módulos de efemérides/calendario/Worker: cero en esos archivos (no equivale a compilar el proyecto entero).
- Se añade `sky-calendar-409.spec.ts` para Vitest.

## Pendiente
Angular y sus dependencias (incluidas Three.js/Dexie) no están instalados en este entorno. No se certifica compilación completa, test:worker completo, Vitest/Playwright, maquetación real ni WebGL. Un tránsito geométrico calculado puede tener tamaño subpíxel en el render existente. Las pruebas sintéticas no certifican los resultados concretos de Xephus en la base de datos del usuario. No requiere reindexación.
