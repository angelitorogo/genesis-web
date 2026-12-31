# GENESIS 41.3 — Gigantes gaseosos, gigantes helados y envolturas extremas

Base: 41.2 validada. Alcance CT-0: auditoría y reconciliación de diagnóstico de ficha convencional; no se modifica generación, identidad, clasificación, masa, radio, atmósfera, órbitas, VIDA, anillos, texturas, GASVIS, SkyModel ni IndexedDB. No hay evolución histórica/futura.

## Matriz de cobertura

| Familia/contrato | Evidencia | Resultado |
|---|---|---|
| Gigantes gaseosos, helados, minineptunos | `planet-type-generator.ts`, `projectPlanetGiantAtmosphere`, GASVIS.1/HF3; casos reales SINGLE/S-type/P-type | Reutilizar clasificación y perfil visual existentes; perfil compartido ficha/escena comprobado. |
| Sin superficie sólida | `AtmosphereBulkProperties` declara presión superficial nula, `surfaceWorld39` rechaza envolturas; el campo de agua superficial de la ficha decía «No persistente» | Distinguir no aplicable de ausencia de agua. Rugosidad, coberturas, presión, radiación y temperaturas superficiales no aplicables. La distribución interna de fases no se resuelve. |
| Densidad y gravedad | Densidad de referencia de gas ideal a 101325 Pa y 288,15 K; gravedad de referencia a radio físico | Conservar valores, explicitar qué representan. No confundir densidad media planetaria y gaseosa. |
| Mezcla gaseosa | Composición retenida de referencia; sin perfil vertical de nubes | Conservar proporciones; no inferir condensación, disociación o nubes químicamente confirmadas. |
| Calientes y ultracalientes | Sin caso positivo en la búsqueda acotada; el proxy GASVIS `thermal01` se satura a 705 K | Casos sintéticos: comprobar límites, finitud, determinismo y conservación de tipo y química. Añadir nota de temperatura de equilibrio: inferior a 1000 K, elevada desde 1000 K, extrema desde 2200 K. Son intervalos de inspección operativos, no taxones científicos ni medidas de temperatura diurna. No recalibrar el shader ni certificar meteorología de gigantes calientes. |
| Muy baja densidad / gran masa | Inventario 41.0 y muestra adicional; masa, radio, densidad y envoltura ya presentes | No recalcular estructura ni umbrales de clasificación. |

## Muestra dirigida adicional

Semilla 7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5, V3. En cada galaxia se seleccionaron los primeros 20 sectores con sistema de la secuencia determinista `makeCandidates(seed,String(galaxyIndex),halfExtentInSectors,3000)` de `scripts/pre33/pre33-audit-core.cjs`, tomando el primer localizador del sector y los cuerpos de `StellarMultihostFormation.generateOrNull` o `generateSingleOrNull`. Se contaron únicamente los cuerpos con `atmosphere.isDeepEnvelope`. Phaquium (618136846955087647): 71; Thalveloria (1429005600170949080): 26; Phazenyria (1946996987221881615): 54. Total 60 sistemas / 151 envolturas (143 minineptunos, 6 gigantes helados, 2 gaseosos). Temperatura de equilibrio de la muestra: 7,4266–147,8242 K. No es un censo ni prueba de ausencia de una familia. Estas cifras no representan temperaturas de nubes.

## Referencias reales para validación

URL base `http://localhost:4200/system/`, ruta `galaxia/sector/ordinal/planet/índice?u=9137E49A2C0C6A59EBBDFAEE2986D7B8`. Las identidades se han recuperado mediante el resolver científico V3. No se conoce el estado individual de descubrimiento en IndexedDB.

| Cuerpo | Ruta (después de /system/) | Tipo | Masa M⊕ | Densidad g/cm³ | Equilibrio K |
|---|---|---|---:|---:|---:|
| Riakis B-5 (Elixisis) | 0/42949672974/0/planet/4 | Gaseoso | 159,535 | 0,809 | 130,703 |
| Riakis B-8 (Elixisis) | 0/42949672974/0/planet/7 | Helado | 9,842 | 0,994 | 38,116 |
| Riakis AB-5 (Elixisis) | 0/42949672974/0/planet/13 | Minineptuno | 2,403 | 1,925 | 6,597 |
| Riakis AB-6 (Elixisis) | 0/42949672974/0/planet/14 | Gaseoso | 19,898 | 0,774 | 6,189 |
| Baetia B-7 (Elixisis) | 0/-30064771048/0/planet/14 | Helado | 9,423 | 1,621 | 66,764 |
| Janurun f (Elixisis) | 0/98784247832/0/planet/4 | Minineptuno | 2,597 | 1,570 | 48,099 |
| Milae B-9 (Phaquium) | 618136846955087647/8589934599/0/planet/14 | Gaseoso | 27,508 | 0,699 | 47,244 |
| Fethos f (Phaquium) | 618136846955087647/21474836472/0/planet/4 | Minineptuno | 2,564 | 2,274 | 147,824 |
| Talaum f (Phazenyria) | 1946996987221881615/-51539607524/0/planet/4 | Helado | 18,033 | 1,669 | 81,007 |

Control sólido: Janurun d, `0/98784247832/0/planet/2`. En los gigantes, comprobar secciones Superficie, Atmósfera y Clima, conservación del globo/anillos y que no existe exploración de una superficie sólida. Las lunas conservan acceso y diagnóstico propios.

## Validación

Prueba nueva `planet-giant-envelope-413.spec.ts`: 5 casos (7 envolturas reales en 3 sistemas, 1 control sólido, paridad ficha/escena, ausencia de acceso superficial gaseoso, atlas CPU repetible y límites sintéticos). Prueba previa `planet-scientific-sections.spec.ts`: 3 casos. Ejecución aislada Node mediante transpileModule TypeScript 5.8.3, dobles locales de Vitest y módulo Three sin llamadas gráficas, adaptador SHA-256 equivalente y fachada de descubrimiento aislada: 8/8, 274 aserciones. Arquitectura: 1549 archivos de producción. TSC con strict y reglas relevantes: ningún diagnóstico en los dos archivos del incremental; la compilación del grafo completo está bloqueada por dependencias ausentes (Angular, Dexie, Three y otras). No se certifica Vitest real, Angular, GPU ni FPS. No reindexar. La cobertura de atmósferas calientes/ultracalientes reales permanece pendiente; no se fabrican cuerpos ni nubes para completarla.
