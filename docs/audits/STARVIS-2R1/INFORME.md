# GENESIS STARVIS.2R1 — Informe técnico de reconciliación integral

## Alcance aplicado

**Catálogo y Archivo:** la rama STARCAT que reconstruía una enana blanca convencional a partir de un localizador compacto queda subordinada al detector canónico `CompactHostPlanetarySystemGenerator.generateOrNull`, utilizado también en la sesión científica del sistema. Se almacena una **única fila de componente A** con estado físico (`NEUTRON_STAR` o `STELLAR_BLACK_HOLE`) y subtipo real (`PULSAR`, `MILLISECOND_PULSAR`, `MAGNETAR`, `NEUTRON_STAR` o `STELLAR_MASS_BLACK_HOLE`). No se inventan radios, temperaturas, luminosidades ni edades para los cuales el anfitrión compacto no disponga de modelo científico: se presentan como «No determinado» y quedan fuera de las magnitudes numéricas de ordenación. Se conservan su masa científica y su localizador original. Las listas de catálogo y Archivo ofrecen filtros del subtipo y etiquetas en español.

**Persistencia y migración:** cambia únicamente la cadena de revisión del fragmento **Estrellas** a `compact-identity-starvis2r1-v2`. La cola existente detecta fragmentos antiguos al iniciar la aplicación y programa su actualización. Se reutilizan los índices persistidos del resto de categorías; no se modifica el estado de descubrimiento de planetas, lunas, sistemas o galaxias, ni las tablas de ciencia de IndexedDB. Las ordenaciones de Estrellas se invalidan por revisión y se recalculan con las filas corregidas a través de ARCHFAST.1.

**Representación estelar:** política independiente, limitada a la óptica de `SystemScene`, para desplazar los tonos de enanas marrones hacia ocre/ámbar y los de gigantes RGB/AGB hacia rojo/anaranjado. Las supergigantes calientes mantienen su color científico azulado; solo las frías reciben una corrección cálida. No se alteran los valores físicos ni las fichas de espectros. Se rebaja la saturación del shader de fotosfera y se refuerzan mínimos de corona, halo y destello. Todos los tamaños continúan sujetos a `starvisOpticalBudgetScene`, las envolturas y la protección de periapsis STARVIS.1. No se recrean geometrías por fotograma.

**Compactos:** se mantiene la instancia exacta de `createCompactHostLaboratoryVisual`, que llama a las fábricas de Three.js aprobadas del laboratorio. Su reloj se reduce *solo* en `SystemScene` con multiplicadores deterministas 0,085–0,15 por segundo visual equivalente; no se alteran el spin físico, los períodos orbitales ni los shaders del laboratorio. La ficha de selección muestra ahora el subtipo compacto real en español.

**Iluminación planetaria:** `compactInspectionLightingSTARVIS2R1` ajusta únicamente `compactHostInspectionLightFlux` y `compactPlanetPresentationFill01` en la escena. Si la energía compacta modelada es cero, la contribución es expresamente ilustrativa; el agujero negro en reposo conserva `sourceLuminositySolar: null`, acreción nula/no acreditada y ninguna conclusión de habitabilidad. No se registra esta luz como física, espectro, calentamiento ni fuente científica. Los niveles están acotados y mantienen un lado nocturno visible. La iluminación convencional de estrellas normales no cambia.

## Limitaciones explícitas

La calibración visual requiere prueba real en navegador WebGL2, especialmente el equilibrio entre corona, fotosfera y distancia de cámara. Este parche no aporta datos científicos de espectro visible para estrellas compactas sin espectro resuelto, ni pretende acreditar que un agujero negro quiescente emita luz por sí mismo. El modelo de laboratorio se conserva sin cambios, incluidos los discos ilustrativos.

## Verificación ejecutada en el entorno de trabajo

- `node scripts/auditar-genesis-starvis2r1.spec.cjs`: **68 comprobaciones** de AST, contratos y ejecución real de la política visual.
- `node scripts/auditar-genesis-starvis2.spec.cjs`: **39/39** tras actualizar sus aserciones para los nuevos mínimos de brillo.
- `node scripts/auditar-genesis-starcat1.spec.cjs`: **40/40** con el subtipo compacto canónico y revisión nueva.
- `node scripts/auditar-genesis-starcat1a.spec.cjs`: **31/31**.
- `node scripts/auditar-genesis-starcat-1b.spec.cjs`: **29/29** tras corregir la etiqueta pública de agujero negro.
- `node scripts/auditar-genesis-starcat1c.spec.cjs`: **13/13**.
- `tsc --noEmit --strict ... system-scene-stellar-calibration-starvis2r1.ts`: **OK**.
- Análisis sintáctico de todos los módulos TypeScript modificados: **OK**.

**No ejecutables aquí:** tests Vitest/Angular completos, `npx ng build`, E2E y la validación gráfica WebGL2: la copia fuente reconstruida no incluye `node_modules`. `npm run test:architecture` tampoco se puede certificar en esta copia porque falta la capa `observation` de la raíz original; debe repetirse en el repositorio completo del usuario.

**Estado:** parche incremental integrado y comprobado estáticamente; pendiente de compilación completa y comprobación visual en la instalación real de GENESIS.
