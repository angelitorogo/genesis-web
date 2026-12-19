# GENESIS NAMEGEN.1-HF1 — Reconciliación lingüística natural

## Alcance e instalación

Incremento sobre NAMEGEN.1, sin cambios de versión científica ni de semillas. No modifica materiales, órbitas, terreno, biología científica ni identificadores persistidos. Los nombres de especies visibles se proyectan a partir de sus coordenadas biológicas; `proceduralName` continúa intacto en VIDA.6/7/8.

## Diseño

- Doce familias fonéticas de composición CV/VC, con 24 ataques, cinco vocales y terminaciones distintas. La palabra completa, sin guiones ni sufijo técnico concatenado, codifica el rango.
- Cada rango y categoría se transforma mediante una numeración biyectiva de base 120. Los doce estilos se distinguen por terminaciones disjuntas; el dígito se permuta por una transformación reversible (37 × 13 = 1 mod 120), dependiente de posición y dígitos anteriores. No se trunca ningún localizador.
- Los nombres históricos reservados ocupan un espacio disjunto de las terminaciones nuevas. Los nombres se reservan por localizador, no por orden de descubrimiento.
- 1.545 índices compactos congelados: referencias originales, ocho galaxias de la captura y candidatos elegibles de ciclos 0–127 de búsqueda V1/V2 para la semilla canónica. No son un listado de galaxias descubiertas por el jugador.
- Censo denso congelado de 80.748 direcciones distintas en 19 galaxias de referencia; búsqueda binaria de coordenadas. Las ramas compacta y completa son disjuntas y reversibles. El universo fuera de ese censo sigue admitido.
- 19.314 reservas históricas para la semilla canónica, conservando el catálogo anterior y ampliándolo con ocho galaxias observadas, candidatos y sus sistemas censados. Se conservó explícitamente Gliaroria en Thalvelea. Los otros dos son Pidoguval (Phaquium) y Tajesiret (Lyrdraa).
- El número de reservas no implica que todos los nombres históricos de todas las partidas estén reservados. Un universo/galaxia no cubierto puede recibir nombres nuevos. Los rangos extremos y los objetos biológicos fuera del dominio compacto pueden tener nombres más largos que 16 caracteres: la inyección no puede garantizar longitud acotada para un dominio arbitrario. La unicidad es por semilla y familia de identidad canónica, no entre partidas independientes.

## Persistencia y búsquedas

Revisión de instantáneas derivadas 18 y alcance del Archivo v4-namegen1-hf1. Migración idempotente de fragmentos y trabajos v2 y v3-namegen1. Se reconstruyen las proyecciones confirmadas, sin borrar descubrimientos ni reescribir registros científicos. El índice derivado Dexie v5 añade un índice de alias históricos; se unen resultados por ID y se ordenan antes de paginar. La búsqueda local conserva los alias astronómicos y los de las especies fundadoras de civilizaciones conocidas. No se promete búsqueda por todos los nombres compuestos temporales de NAMEGEN.1. Los alias no son únicos y pueden devolver varios objetos. Se conserva temporalmente la caché antigua para una migración no destructiva.

## Resultados ejecutados

| Prueba | Resultado |
|---|---:|
| Galaxias de referencia censadas | 19 |
| Nombres galácticos evaluados | 1.545 |
| Sistemas reales | 80.583 |
| Otros objetos galácticos | 24.585 |
| Rangos sintéticos reversibles | 1.000.000 |
| Nombres biológicos sintéticos sobre localizadores estelares reales | 70.000 |
| Nombres biológicos de extremos | 24 |
| Colisiones nominales nuevas en las muestras | 0 |
| Alias estelares contrastados | 62.750 |
| Sistemas que mantienen el nombre histórico en el censo | 17.833 |
| Sistemas de 5–12 letras | 80.319 (99,67 %) |
| Sistemas históricos de 4 letras | 264 |
| Nombres galácticos de 5–11 letras | 1.545 |
| Otros objetos de 5–12 letras | 24.585 |
| Muestras biológicas de hasta 16 letras | 68.084 de 70.000 |
| Comparación de propiedades galácticas, excluido el nombre | 19/19 |

La muestra biológica no constituye un censo de especies reales: se usan direcciones estelares reales con coordenadas biológicas sintéticas. La auditoría CPU se ha ejecutado con los generadores reales, TypeScript transpilado y SHA-256 de Node como sustituto compatible de la dependencia noble no instalada. Se superó la revisión de arquitectura (1.493 archivos de producción), el tipado estricto del núcleo con declaraciones de las dependencias externas y la transpilación de los 25 archivos TypeScript modificados/añadidos. La ejecución Angular/Vitest, los tests Dexie, la migración real de la partida, el build, Playwright y el rendimiento en navegador quedan pendientes. No se certifica el estado visual integral ni se afirma haber auditado todas las 21 galaxias conocidas del jugador.

## Validación local

```powershell
node scripts/audit-namegen1.cjs 11 1000000
npx ng test --watch=false --include="src/**/namegen1*.spec.ts" --include="src/**/*namegen1*.spec.ts" --include="src/**/*designation*.spec.ts" --include="src/**/genesis-universal-archive*.spec.ts" --include="src/**/galaxy-knowledge*.spec.ts" --include="src/**/galaxy-civilization*.spec.ts"
npm run test:architecture
npm run test:unit:coverage
npm run test:worker
npm run test:e2e:typecheck
npx ng build
npm run test:e2e
```
