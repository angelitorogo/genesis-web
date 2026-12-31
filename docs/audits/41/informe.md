# GENESIS 41.0 — Inventario científico V3 y auditoría transversal

**Base:** 40.14-HF1 reconstruida. Los 17 archivos del último incremental coinciden byte a byte con la base local. No se modifica ningún archivo de producción, pruebas existentes, dependencias, IndexedDB o nombre.

## Alcance inmutable

Universo CT-0: estado actual de los cuerpos. Se reutilizan las proyecciones científicas y los resultados de VIDA ya definidos por el generador. No se ejecutan escenarios de evolución de sistemas, historia orbital, supernovas, migración futura ni nuevos procesos físicos temporales. Las propiedades de procedencia histórica que ya existan no se alteran. El reloj visual queda intacto.

## Metodología

Se ejecutó el generador V3 sobre tres semillas, dos galaxias por semilla y ocho sistemas por galaxia, elegidos mediante el muestreador PRE-33 por sectores, sin seleccionar por nombre ni por rareza. La búsqueda adicional de compactos se detuvo al alcanzar dos casos por lote o el límite de sondeo; no se mezcla con la frecuencia general. Se comparó una repetición exacta por lote. No se leyó IndexedDB ni se cambió ningún estado de descubrimiento. El resultado es una muestra determinista no representativa, no un censo.

| Semilla | Índice/galaxia | Sistemas | Compactos dirigidos | Sondeos |
|---|---|---:|---:|---:|
| `7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5` | 0 · Elixisis | 8 | 2 | 258 |
| `7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5` | 1 · Elisoune | 8 | 2 | 402 |
| `1234-5678-90AB-CDEF-0123-4567-89AB-CDEF` | 0 · Taemonor | 8 | 2 | 176 |
| `1234-5678-90AB-CDEF-0123-4567-89AB-CDEF` | 1 · Florun | 8 | 2 | 365 |
| `A135-0246-B975-ACE0-1357-2468-9ABC-DEF0` | 0 · Naemonum | 8 | 0 | 500 |
| `A135-0246-B975-ACE0-1357-2468-9ABC-DEF0` | 1 · Florun | 8 | 1 | 156 |

## Resultado

- 48 sistemas generales: 37 simples ordinarios, 9 binarios, 1 triple y 1 compacto sin planetas.
- 9 compactos dirigidos adicionales; 1857 sistemas sondeados fuera de muestra general.
- 263 planetas ordinarios, 504 lunas relevantes, 565 menores solo identidad; 7 planetas y 1 luna compactos. Total 1.340 filas.
- 6 repeticiones exactas. 0 incidencias de los contratos comprobados.
- 263 planetas evaluados VIDA2–7 y 504 lunas VIDA2–3; 1 planeta y 8 lunas con vida procedimental. 66 plausibles sin vida, 443 indeterminados, 249 no plausibles; no aparecieron civilizaciones en la muestra general. Las 565 identidades menores y los 8 cuerpos compactos no se evalúan mediante VIDA ordinaria.

## Raridades nativas de PlanetRarityTrait

| Rasgo | Planetas |
|---|---:|
| PUFFY_LOW_DENSITY | 9 |
| ULTRA_DENSE | 0 |
| EXTREME_SURFACE_GRAVITY | 0 |
| RAPID_ROTATOR | 28 |
| EXTREME_OBLIQUITY | 0 |
| STRONGLY_RETROGRADE_ROTATION | 1 |
| HIGH_ORBITAL_ECCENTRICITY | 0 |
| EXTREME_IRRADIATION | 0 |
| EXTREME_TIDAL_HEATING | 13 |
| MASSIVE_SOLID_WORLD | 0 |
| METAL_RICH_INTERIOR | 30 |
| VOLATILE_RICH_INTERIOR | 126 |
| EXTREME_BASE_ALBEDO | 23 |

Los rasgos se superponen; no sumarlos como categorías exclusivas. Se reutilizan los umbrales existentes. Los ceros no prueban ausencia en V3.

## Tipos ordinarios

| Tipo | Cantidad |
|---|---:|
| DESERT | 19 |
| GAS_GIANT | 8 |
| ICE | 59 |
| ICE_GIANT | 10 |
| MINI_NEPTUNE | 97 |
| ROCKY | 46 |
| SUPER_EARTH | 1 |
| VOLCANIC | 23 |
| OCEAN | 0 |

## Contratos comprobados

- Concordancia de masa, radio, período de rotación y tipo entre el planeta materializado y su proyección científica. Coherencia de clasificación del motor.
- Identidad lunar, masa y radio en fichas relevantes; conteos de lunas menores y relevantes; unicidad de locators con semilla y sistema.
- Identidad y estados condicionales de compactos; no se reinterpretan como planetas con fotosfera ordinaria.
- Evaluación VIDA real, sin promover una simple hipótesis de agua o energía a presencia de vida.
- Proyección óptica de anillos con la entrada estándar de la escena individual: presenceAuthoritative:false. En la ruta P-type la entrada real es distinta; los 17 resultados no son censo de anillos renderizados.
- No se ejecutó el compositor completo de escena: el entorno carece de @angular/core. El hallazgo P-type está verificado en el código fuente, no como regresión visual observada.

## Hallazgos principales

1. **41.1:** el proyector P-type omite surfaceEnvironment/giantAtmosphere y giantMoonProfile. Hay 15 casos P-type, incluidos tres gigantes; verificar consumidores antes de modificar.
2. **41.2:** el terminador ya dispone de exposición fija y redistribución, pero la referencia multifuente no resuelta se conserva.
3. **41.6:** anillos visuales no autoritativos y lunas de solo identidad.
4. **41.7:** compactos tienen contrato propio; los menores interestelares no son evidencia de un generador de planetas errantes.
5. **41.10/11:** indeterminación biológica no es fallo; faltan casos positivos de civilizaciones para colonización.

## Reproducción y datos

Desde la raíz: `node scripts/audit-exotic-worlds-410.cjs` y `node --test scripts/phase41/inventory-410.spec.cjs`. Configurables `--seeds`, `--galaxies`, `--systems`, `--compact-scan` y `--out`. La salida solo se escribe en la carpeta de auditoría elegida. No se requiere reindexación.

Los CSV/JSON contienen IDs de auditoría y no son un índice público de descubrimiento. Las magnitudes mass/radius/gravity son unidades terrestres, density g/cm³, temperature K, pressure Pa, tilt grados, rotation horas, insolation S terrestre. Null/empty = no disponible en la columna, no cero. Para compactos temperatura y presión son escenarios; para lunas la presión solo se exporta cuando hay balance independiente, no una presión hipotética. Los nombres se muestran únicamente como referencia; ninguna comprobación los usa como excepción.

## Límites

Se ejecutó en Node 22.16.0 y TypeScript 5.8.3, sin dependencias de Angular del usuario. La ejecución local empleó un adaptador externo SHA-256 con node:crypto equivalente en bytes para las importaciones de noble/hashes; el adaptador no se entrega ni se modifica la aplicación. La comprobación semántica estricta aislada se hizo con declaraciones locales de esas importaciones. El usuario puede ejecutar el auditor con su dependencia instalada. No se certifican Angular/WebGL, FPS, la población completa ni familias no encontradas. El PDF histórico de fase 29 no está presente en la base recuperada; se utiliza el alcance de 41 y los contratos actuales, no se afirma haber cotejado el documento completo.

## Siguiente actuación

41.1: tomar Riakis y el triple encontrado como casos de prueba de las arquitecturas reales, confirmar brechas de proyección y corregir solo las demostradas. 41.8 queda redefinida al estado actual, sin evolución del sistema.

## Validación de herramientas nuevas

- Auditor inicial completo: 0 incidencias; la última comprobación adicional de unicidad compacta complementa la comprobación global ya ejecutada.
- `node --test scripts/phase41/inventory-410.spec.cjs`: 2/2 (muestra real pequeña y contratos de opciones).
- TypeScript estricto aislado: 0 diagnósticos, versión local 5.8.3 con declaraciones externas de hash.
- Huellas SHA-256 de módulos seleccionados en `fuentes-sha256.json`.
- Compositor de escena Angular: no ejecutado por dependencias ausentes.
