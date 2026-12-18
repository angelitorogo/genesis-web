# GENESIS GASVIS.1-HF3 — Alta resolución atmosférica adaptativa y refinado procedural progresivo

## Base y alcance

Base `39.6-BASE` con todos los incrementales hasta `GASVIS.1-HF2` en orden, incluido 39.8 y RINGVIS.1-HF1/HF2/HF3. Los seis archivos de producción modificados coinciden, antes del cambio, con la reconstrucción HF2 utilizada en la entrega anterior. No se modifican las doce morfologías, sus ponderaciones, las 26 paletas, las semillas, los anillos, el modelo científico, los shaders de iluminación/HOSTVIS, las superficies sólidas ni los contratos de navegación.

## Atlas y niveles de detalle

- Se conserva el generador/refinador HF2 de 256 × 128 y 512 × 256, así como el atlas 1024 × 512 inicial de ficha/anfitrión. La API anterior mantiene su comportamiento por defecto y sus pruebas intactas.
- Un camino explícito de muestreo nativo reevalúa las mismas funciones continuas de HF2 (bandas, vórtices, tormentas, color y velo) en 1024 × 512 y 2048 × 1024. No añade una familia, tormenta ni ruido nuevos. Los lisos permanecen lisos. La identidad y el atlas de origen de cada planeta no se alteran.
- Los niveles nativos se solicitan por diámetro proyectado: 1024 desde 380 px (se mantiene hasta 270), 2048 desde 800 px (se mantiene hasta 640). Se respeta el máximo de textura del dispositivo. No se reserva alta resolución para cuerpos distantes. Se conserva el atlas de respaldo hasta tener listos los nuevos mapas.
- En escena científica se aplica a un único gigante visible, como ampliación del LOD existente, tanto sin grupo como en un grupo LODGRP ya activado. El presupuesto activo del grupo limita el máximo: se reserva espacio para 16 MiB o 4 MiB de datos según resolución. Si un grupo aún está preparándose o está limitado por memoria, mantiene su detalle anterior. Las lunas del grupo y sus mapas no se cambian.
- En ficha y contexto lunar se usa la proyección del globo real. En el cielo superficial se solicita el nivel tras colocar el anfitrión y verificar su visibilidad, con el radio del globo, no el de los anillos. Se cancela al ocultarlo. Se mantiene la semilla canónica y el contexto atmosférico de las tres vistas.

## Procesamiento, memoria y ciclo de vida

- Nuevo trabajo `gasvis` en el pool reutilizable de 39.8, con prioridad baja, reserva de los bytes de salida y transferencia de los dos buffers RGBA sin copia de envío. No crea otro Worker por planeta. No hay generación nativa de alta resolución en el hilo principal, tampoco si falla el Worker: permanece el LOD aprobado. Al cambiar de cuerpo o resolución se descartan respuestas obsoletas; el pool existente cancela/termina trabajos obsoletos. No se reintenta cada fotograma en caso de fallo.
- Partición CPU LRU separada de las superficies: 16 MiB en viewport inicial menor de 700 px, 32 MiB en el resto, hasta 4 entradas. Clave por versión, semilla, resolución y snapshot completo. Expulsión no destruye referencias activas. No se almacenan objetos GPU en caché.
- Un atlas de dos capas 1024 ocupa 4 MiB de datos RGBA; a 2048 ocupa 16 MiB. Los mipmaps GPU añaden aproximadamente un tercio al tamaño de cada textura, sin contar gastos internos del controlador. Durante sustitución coexisten temporalmente el nivel activo y el siguiente. Los presupuestos de caché no representan memoria total de la aplicación.
- El controlador sólo posee los mapas nativos que crea: prepara una textura por actualización, con `renderer.initTexture`, y cambia el albedo/velo juntos cuando están listos. Conserva los anteriores hasta el cambio, restaura las referencias del propietario al alejarse y libera sus texturas al cerrar o cambiar de grupo/cuerpo. Conserva colorSpace, flipY, wrapping y transformación UV. Usa filtrado lineal, trilineal con mipmaps y anisotropía hasta 4 cuando el dispositivo la soporta. No modifica globalmente antialiasing o shaders.
- El nivel puede permanecer en el atlas anterior si no hay Worker, falla su inicialización, la memoria de grupo no permite subir o la capacidad gráfica es insuficiente. Es una degradación controlada, no una pantalla vacía.

## Validación efectivamente realizada

- `audit-gasvis1-hf3.mjs`: 388 comprobaciones; 36 combinaciones de las doce familias en tres regímenes a 1024, 12 combinaciones a 2048, continuidad UV, forma/contraste, identidad del atlas base, bytes, claves, histéresis y paridad exacta de albedo/velo con un Worker real de Node adaptado al entry point de navegador de 39.8. Se encontraron 238.675 diferencias de canales respecto a la interpolación de referencia en las familias de detalle evaluadas; esto confirma el muestreo nativo, no una mera ampliación. El auditor no certifica el renderizador.
- Tiempos CPU nativos observados en la ejecución del auditor: 1024 entre 46,5 y 160,7 ms; 2048 entre 147,8 y 611,1 ms para las doce combinaciones medidas. No incluyen espera en cola, transferencia, compilación de shaders, subida a GPU ni FPS. No son garantía de rendimiento en el equipo del usuario.
- GASVIS.1-HF2: 25.818 comprobaciones; GASVIS.1: 5.560; RINGVIS.1: 690.085; RINGVIS.1-HF2: 222.236; RINGVIS.1-HF3: 9.724; LOD2.1: 37; 39.8: 20 (incluye Worker real de Node para terreno/materiales). Pasaron.
- 41 tests de los módulos CPU de GASVIS/VISCATM ejecutados mediante adaptador Node aislado, sin aumentar 15.000 ms. Cinco pruebas HF3 de ciclo de vida y selección también ejecutadas mediante simulación de las clases de textura y del uploader GPU; el spec entregado usa clases Three.js reales en Angular/Vitest y un uploader simulado. No equivale a una prueba WebGL ni al runner oficial.
- TypeScript estricto del entry point real `environment-parallel-398.worker.ts` y dependencias, usando ES2022/WebWorker y restricciones de proyecto: correcto. Verificación arquitectónica correcta después de recrear localmente `src/app/observation`, directorio vacío omitido al comprimir el proyecto; no se incluye en el ZIP.
- No se dispone de las dependencias completas (Three.js, Angular, Dexie, noble hashes); la prueba global `npm run test:worker` está bloqueada por imports ajenos sin resolver. El build Angular, los tests Three.js/Angular/Vitest completos, E2E, validación WebGL/responsive y comparación real de tiempos de apertura/FPS quedan pendientes. No se afirma que la fluidez real haya sido verificada.

## Prueba manual

Abrir un sistema con gigantes, comprobar carga inicial, acercarse hasta ocupar buena parte del visor y observar el refinado; acercarse más para 2048. Alejarse, reabrir el mismo planeta, cambiar de cuerpo durante la preparación, activar modo nocturno y observar al mismo anfitrión desde una luna. Repetir con liso, bandeado y tormentoso. Comparar FPS/tiempo de carga antes y después en el mismo equipo y cámara. Verificar anillos, transparencias, eclipses y HOSTVIS. Mantener el límite de test de 15.000 ms.
