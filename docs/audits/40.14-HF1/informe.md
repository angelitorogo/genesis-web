# GENESIS 40.14-HF1 — Reconciliación de la batería de cierre

Base: 40.13-HF5 + 40.14 R2; reconstruida desde 40.11-HF1-BASE y los incrementales validados (sin aplicar 40.14 R1 ni la iluminación auxiliar descartada).

## Resultados de la instalación del usuario
- 21 auditorías CPU y arquitectura superadas.
- Vitest: 1456 archivos correctos, 11 fallidos; 8254 casos correctos y 21 fallidos.
- Worker: TS7017 en dos accesos a localStorage.
- Typecheck e2e correcto; 43/43 Playwright correctos.
- Build de producción bloqueado por 28,56 kB de estilo frente al límite de 20 kB.

## Correcciones
1. Dieciocho errores unitarios de nueve suites físicas: recuperar únicamente el nombre histórico como alias del fixture V2, en su mismo sector, exigiendo coincidencia única. En planetas simples usar su ordinal original; en la regresión de gigantes distinguir el nombre histórico del componente físico privado y el sufijo. Sin modificaciones de física, catálogo, nomenclatura, persistencia o umbrales científicos.
2. Dos errores de control aéreo/colonial: no consultar el modelo orbital de ficha mientras haya una inspección superficial activa. Los controles de cámara superficial y los de ficha conservan sus propios parámetros.
3. Un timeout de LUNSURF.2: comparar longitudes y todos los bytes de los cuatro atlas mediante findIndex, evitando la comparación profunda genérica de arrays grandes. Resolución 512×256, determinismo, costuras, original científico y timeout 15_000 ms conservados.
4. Worker: tipo estructural mínimo del almacenamiento opcional, con los mismos bloques try/catch; no añadir DOM al tsconfig de Worker.
5. Estilos: tres hojas del mismo componente, en el mismo orden y con concatenación byte a byte idéntica (15.000, 7.597 y 10.256 bytes de fuente SCSS). Se conserva encapsulación y presupuesto global. El auditor de orientación consulta las tres hojas; no se elimina ninguna aserción.

## Identidades históricas verificadas con el generador real (V2, galaxia 0)
| Alias | Sector | Índice galáctico | Nombre generado |
|---|---:|---:|---|
| Pulaer | 64424509449 | 7 | Irhalivael |
| Vathum | 12884901913 | 2 | Hajakreram |
| Heriia | 8589934609 | 11 | Aglijuhail |
| Triaraia | 94489280532 | 4 | Idotitiat |
| Chuthoria | -94489280488 | 3 | Ifahikail |
| Kiraum | 94489280524 | 1 | Iphutivian |
| Menaar | 81604378594 | 5 | Tuzuferun |
| Phoseria | 171798691853 | 6 | Nopavreval |
| Stinaion | 16 | 3 | Ezinael |
| Tromia | 38654705632 | 0 | Tromia |

## Validación efectuada en el entorno de entrega
- 22/22 casos de las nueve suites físicas, ejecutando sus cuerpos de prueba con un adaptador de aserciones Node y sustitución de SHA-256 por la implementación de Node crypto; no es Vitest.
- 5/5 casos de LUNSURF.2 por el mismo adaptador de aserciones; el caso que agotaba el tiempo tardó aproximadamente 3,24 s en ejecución aislada (no equivale a carga concurrente con cobertura).
- 16 combinaciones de teclado (dos índices, dos modos, cuatro teclas) ejecutando el método real extraído: reproducido el fallo anterior y comprobado el resultado corregido.
- Auditoría de controles: 30.490; orientación: 513. Arquitectura: 1.549 archivos TS; 1.465 spec excluidos.
- TypeScript estricto del módulo de almacenamiento con lib ES2022,WebWorker: sin diagnósticos. Casos de almacenamiento inexistente, bloqueado y disponible comprobados con Node.
- SCSS concatenado: paridad exacta. No hay modificación de angular.json.

## Pendiente en la instalación real
Vitest de los once archivos fallidos, npm run test:worker y npx ng build. No se dispone de las dependencias Angular/Three/Vitest de la versión del proyecto en este entorno; no se afirma que el build haya pasado ni se certifica el timeout bajo carga. No repetir pruebas ya superadas para esta corrección puntual.
