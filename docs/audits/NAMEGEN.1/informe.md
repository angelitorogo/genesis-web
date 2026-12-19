# GENESIS NAMEGEN.1 — candidato de integración

Base de trabajo reconstruida: GENESIS 39.6-BASE y entregas incrementales disponibles hasta 39.9-HF1. Este ZIP contiene únicamente archivos de nomenclatura, proyecciones, migración de índices, auditoría y pruebas. No sustituye una copia completa del proyecto.

## Contrato de nomenclatura

- Un universo/semilla constituye el ámbito de unicidad; la versión científica no se incrementa.
- Localizador estelar: 63 bits de galaxia, 64 bits de sector firmado, 63 bits de objeto. Codificación de rango reversible con ramas pares/impares disjuntas; la rama corta admite sectores locales y ordinales pequeños. La representación silábica biyectiva de base 80 usa dígitos de dos letras consonante-vocal y permutación invertible (31² ≡ 1 módulo 80). Los prefijos de familia separan galaxias, sistemas y objetos galácticos. El guion separa raíces históricas de extensiones. No se usa un hash truncado ni un registro mutable para resolver colisiones.
- Reserva inmutable por localizador de 4.999 nombres del universo canónico auditado, incluidas 11 galaxias y 4.988 sistemas. Incluye una reserva separada de vectores Android V1. La galaxia índice cero conserva su raíz. La mayoría de los sistemas fuera de las reservas recibirán una extensión nueva, aun cuando su nombre antiguo no estuviera duplicado en una muestra concreta.
- Nombres científicos VIDA.6/7/8, semillas, identificadores y digests no se sustituyen. Las extensiones biológicas se proyectan para presentación a partir de las coordenadas del cuerpo, grupo y ordinal. Registros antiguos no canónicos conservan el nombre de origen. Los nombres locales de componentes y objetos menores pueden seguir siendo breves en la escena; su ámbito es su anfitrión. El catálogo de cuerpos menores incluye la designación del sistema, el anfitrión y el nombre local. Los alias históricos pueden tener varias coincidencias y no son claves de identidad.
- Migración prevista: nueva revisión de índices derivados, reconstrucción de fragmentos previamente indexados y renovación de cachés de nomenclatura. Las fuentes de descubrimientos y datos científicos no se deben borrar ni regenerar por este motivo.

## Resultados reproducibles

`node scripts/audit-namegen1.cjs 11 1000000`

La auditoría local se ejecutó sobre fuentes TypeScript reales con el compilador global disponible y un adaptador de Node crypto equivalente para las funciones SHA-256 de @noble/hashes (las dependencias npm del proyecto no estaban instaladas). Véase resultados.json. La prueba sintética evalúa un millón de rangos consecutivos, más extremos del localizador y 70.000 nombres biológicos sintéticos; no equivale a un censo de todos los cuerpos posibles.

- 11 galaxias, 64.855 sistemas y 19.609 objetos galácticos en la distribución V2 de la semilla canónica. 0 colisiones entre los nombres astronómicos evaluados.
- Generador histórico: 41.149 nombres distintos, 17.036 grupos repetidos y 23.706 repeticiones excedentes. 4.988 nombres estelares retenidos.
- Gliaroria no apareció como grupo duplicado en este censo concreto; el caso de las capturas no se ha localizado por semilla y dirección.
- Verificación de arquitectura: 1.489 archivos TypeScript de producción; 6 capas. Se restauró un directorio vacío requerido por el auditor en la copia de trabajo.
- Tipado estricto aislado del núcleo y de los ayudantes biológicos: correcto. Transpilación de 28 archivos TS modificados: sin diagnósticos de sintaxis/transpilación.

## Pendiente antes de certificar

Angular/Vitest, compilación del proyecto, E2E, migración real de IndexedDB con una copia de la partida del usuario, paridad visual de las vistas y rendimiento. No se ha certificado una auditoría exhaustiva de todas las especies, colonias, lunas o cuerpos menores del universo. Tampoco se garantiza que todas las cadenas visibles de contextos históricos se hayan reconciliado; los nombres locales y alias no son identificadores globales. La diversidad de nuevas extensiones se obtiene con la codificación silábica, no con las doce familias fonéticas propuestas inicialmente. El espacio de identidades es matemáticamente amplio, a cambio de extensiones largas en los localizadores extremos.

Exportar una copia de la partida y crear un commit antes de instalar. No modificar manualmente semillas ni identificadores. No declarar la migración completada hasta ejecutar las pruebas y verificar el archivo y las fichas sobre la partida actual.
