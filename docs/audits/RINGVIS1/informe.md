# GENESIS RINGVIS.1 — Informe técnico

## Base y alcance
Base 39.6 reconstruida con los incrementales hasta HF9 y 39.8. Se conserva el modelo científico, la presencia de anillos, la geometría radial canónica de bandas y separaciones, la escala, orientación y mecánica orbital. No se modifican los generadores científicos, las partidas, los terrenos, la infraestructura artificial ni los módulos de optimización 39.8.

## Implementación
- Renderizador común de anillos naturales utilizado en ficha, escena científica y cielo superficial. Perfil radial determinista de 2048 muestras RGBA por banda, ruido multiescala irregular, densidad óptica y reflectividad diferenciadas por hielo/polvo. Texturas con mipmaps y filtrado; el perfil no cambia con la cámara. Se conservan las separaciones originales y se suavizan ópticamente los bordes.
- Material con transmisión exp(-tau/mu), mu acotado a 0.075, reflexión y dispersión angular por fuente, sin emisión artificial. Se reutilizan las transmisiones ORBVIS.1R8, con binding independiente para anillos en las vistas de ficha y anfitrión; se conserva el tratamiento HOSTVIS. Se mantiene la oclusión mediante profundidad, escritura de profundidad desactivada para la lámina transparente y una pasada por banda.
- Se aumenta la teselación angular de 96 a 512 segmentos por banda sin añadir mallas. No se altera el espesor físico ni se crean partículas individuales. La sombra proyectada sobre el planeta conserva el modelo aprobado por bandas, no el detalle fino de la textura nueva.
- Texturas canónicas de gigantes: cizalladura, filamentos, gradientes y vórtices deterministas; contraste diferenciado por familia gaseosa, helada y minineptuno. Se conservan las paletas, semillas y niveles de detalle, y se aumenta moderadamente la rugosidad de los gigantes en escena científica.
- Caché LRU CPU de 64 perfiles de 8192 bytes (512 KiB de buffers como máximo, sin contar metadatos ni referencias activas), con clave dependiente de parámetros visuales. Cada banda posee su textura GPU y la libera con los recursos de la escena. No se comparte material mutable. No se introduce un nuevo Worker ni un pool GPU: la generación del perfil es síncrona y acotada; se mantienen intactos los Workers existentes de 39.8.
- Las propiedades ópticas y estructuras finas son reconstrucciones visuales, no observaciones nuevas. No se incorpora animación atmosférica adicional ni detalle azimutal.

## Validación efectivamente realizada
| Prueba | Resultado |
|---|---|
| audit-ringvis1.mjs | 690085 comprobaciones CPU superadas: perfiles, transmisión, caché, geometría de eclipses y atlas de gigantes |
| auditar-genesis-orbvis1r8-eclipses-multiestelares.spec.cjs | 757 comprobaciones CPU y ensamblaje con dobles |
| audit-surface-398.mjs | 20 comprobaciones, 25600 triángulos, Worker de Node |
| audit-environment-396.mjs | 232054 comprobaciones |
| audit-surface-rim-hf9.mjs | 123470 comprobaciones |
| verify-architecture.mjs | Correcto, 1465 TS de producción; se creó temporalmente el directorio vacío src/app/observation omitido por el ZIP base |
| TypeScript estricto aislado | Correcto para perfil radial, textura atmosférica y núcleo de eclipses |
| Transpilación sintáctica | 9 archivos TS modificados/nuevos, sin errores |
| VISCATM1b/c | 26 y 27 comprobaciones, respectivamente, con normalización LF temporal para las aserciones textuales; se restauraron los finales CRLF originales |
| git diff --check | Correcto, con configuración CRLF apropiada |

## Limitaciones
No están disponibles las dependencias completas de Angular/Three.js. El intento de validación WebGL en Chromium falló al inicializar EGL/ANGLE y agotó el tiempo de ejecución. No se ha certificado compilación GLSL real, pruebas Angular completas, build, E2E, responsive, apariencia final, paridad visual ni rendimiento comparativo. El auditor de CPU y las pruebas de ensamblaje no sustituyen esa validación. Tampoco se ha medido el coste GPU de la teselación y los perfiles. Revisar especialmente la vista de canto, contraluz, sombras multiestelares, superficies lunares con y sin atmósfera y sistemas con infraestructura artificial. No cerrar RINGVIS.1 hasta comprobar estos casos.

## Archivos y SHA-256 de la base
- `src/app/presentation/infrastructure/colsurf-n2-hf9-lunar-material.ts`: `cb6b67ac829c3162c0215869a9c085dc5fed8fba6da6bafdadb2463574da1bb7`
- `src/app/presentation/scientific-body-preview/scientific-body-preview.ts`: `0e5e4eec55b6b8973cee78ae47afdb867d47e792de9184a26a029733645df20a`
- `src/app/presentation/system/system-scene-giant-atmosphere-texture.ts`: `64c6f5fe480b5593741e9a6c68f875eaed5a04f244826f1d36e990eb20d94708`
- `src/app/presentation/system/system-scene-ring-renderable.spec.ts`: `69407bf56a5373bbcbc82166845da2aa0b7e073f775587ffb61b2b7db57bdebc`
- `src/app/presentation/system/system-scene-ring-renderable.ts`: `f03cdc8bc89fd8939610990a9a4ba3bb588c2653b433fc38c174d2cc475e46b6`
- `src/app/presentation/system/system-scene.ts`: `4e8c1a251413cf789b0defd628a586c6836506db654417d0ed5fcbe0c0c991de`

## Archivos nuevos
- `scripts/audit-ringvis1.mjs`
- `src/app/presentation/system/system-scene-ring-preview-light-ringvis1.ts`
- `src/app/presentation/system/system-scene-ring-profile-ringvis1.spec.ts`
- `src/app/presentation/system/system-scene-ring-profile-ringvis1.ts`
- `docs/audits/RINGVIS1/informe.md`


## RINGVIS.1-HF1

- Activada la variación tonal visible por banda mediante `presentationBaseColorHex` y `presentationAccentColorHex`.
- Atenuado el brillo aparente global de los anillos aproximadamente un 30 %.
- Sin cambios en radios, huecos, densidad óptica, geometría, sombras ni eclipses.
