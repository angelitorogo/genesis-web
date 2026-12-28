# GENESIS 40.7 — Autoridad temporal astronómica y navegación por acontecimientos

## Base y alcance
Reconstrucción de la base FASE40 y sus incrementales aprobados hasta 40.6, incluido ARCHFAST4. Se han contrastado los 4.081 archivos originales por SHA-256: 4.075 intactos, seis modificados, ninguno eliminado; siete incorporaciones contando este informe. El incremental no incluye dependencias, cambios de package.json ni scripts PowerShell.

No se introduce selector de fecha, hora ni desplazamiento manual. Se mantiene la interfaz del reloj (pausa, dirección y velocidad), se unifican las velocidades de escena y superficie, y se añade restablecimiento. Las escenas de juego y fichas con fuente confirmada comparten una autoridad por universo, identidad de sistema, versión y época. Los visores independientes sin fuente confirmada y laboratorios conservan el reloj anterior. La caché temporal en memoria conserva hasta 64 sistemas recientes; no persiste al recargar la aplicación. En ×1 físico se usa 1/86400 días por segundo. Se conserva la política HF12 de descartar suspensiones superiores a dos segundos; no se recupera tiempo de una pestaña suspendida. El ciclo de inspección selecciona la cadencia existente en la vista donde se activa y la conserva al navegar hasta volver a tiempo físico. La etiqueta de duración de rotación visual usa esa cadencia efectiva.

`sky-clock-407.ts` no depende de persistencia ni de generación. La escena usa una copia privada de contribuciones orbitales para retirar multiplicadores de tiempo de los cuerpos mayores, no sus factores espaciales. Las cadencias particulares de órbitas de cuerpos menores se conservan. Se evalúan las rotaciones planetaria/lunar y las posiciones orbitales en el instante común. Las fichas y la proyección HF14 usan la orientación de presentación y un campo estelar geométrico compartido, incluyendo la estrella única. No se crean geometrías ni luces adicionales. El retorno de superficie conserva la cámara pero no sobrescribe el instante común. La caché de fuentes de la ficha evita repetir la proyección en una misma muestra; no se certifica el rendimiento WebGL.

## Acontecimientos
Desde el reloj de las superficies confirmadas (natural y colonial): seleccionar estrella luminosa y, si corresponde, luna de referencia. Los resultados se buscan hacia el futuro, independientemente de la dirección de reproducción. Un resultado válido coloca el reloj en tiempo físico y pausa; si no se localiza, no se modifica el estado temporal. No se añaden horas locales ficticias.

- Amanecer/atardecer: cruce del centro estelar por el horizonte geométrico del observador, no por el relieve o refracción atmosférica.
- Culminación: siguiente máximo local de altura aparente; no se certifican máximos constantes o no resueltos.
- Eclipse: contacto geométrico visible de discos físicos (lunas, anfitrión y estrellas anteriores a la fuente). La búsqueda acotada no incluye eclipses por anillos ni tránsitos de otros planetas, y no garantiza detectar todos los eclipses breves.
- Periapsis/apoapsis: fases medias de Kepler en órbita excéntrica; luna respecto al anfitrión, planeta respecto a su órbita de referencia. Órbita circular: sin ápsides diferenciadas.
- Equinoccio/solsticio: convención reconstruida de 40.6 en referencia simple; no se inventan estaciones de una luna o sistema complejo.
- Fase lunar: siguiente máximo, mínimo o cruce de cuarto de una luna visible geométricamente desde el observador (no garantiza visibilidad sobre horizonte). Máximo/mínimo no implica 100 %/0 % exactos.
- Salida/ocultación del anfitrión: contacto de su limbo con horizonte geométrico desde una luna.

El muestreo adapta el intervalo a los períodos y excentricidades relevantes, con máximo 2.048 pasos de exploración y refinamiento local. «No resuelto» no demuestra inexistencia fuera del intervalo ni entre muestras. La efeméride exhaustiva queda para 40.9. La orientación absoluta no persistida sigue siendo una reconstrucción. No se integran biomas estacionales (40.12).

## Pruebas ejecutadas
- `node scripts/audit-sky-407.cjs`: 32.566 comprobaciones superadas, incluyendo todas las velocidades en ambos sentidos, lecturas simultáneas, modo, salto y restablecimiento, búsqueda de cruces y extremos, casos sin solución, contacto breve sintético, y el adaptador de producción con ejemplos positivos de los doce tipos de evento. Incluye la proyección real HF14 y copia privada de órbitas.
- TypeScript estricto aislado del núcleo temporal y buscador numérico: correcto (tsc 5.8.3 disponible en el entorno).
- Auditorías 40.1, 40.2, 40.3, 40.4, 40.4-HF1, 40.5, 40.6: correctas.
- Anillos 40.5-HF1/HF2, reflexión HF5R5, órbitas HF6, PERF.1, eclipses HF14, horizonte HF16, RINGVIS, STARVIS.SURF.2/HF1 y ARCHFAST4: correctas en CPU.
- `npm run test:architecture`: correcto (6 capas, 1.528 archivos TypeScript de producción).
- Se añade `sky-clock-407.spec.ts` para Vitest. No se ha ejecutado Vitest real ni compilación Angular completa, porque no hay node_modules de Angular/Three.js/Dexie/Vitest/Playwright en este entorno. El intento de tipado global no es concluyente por dependencias ausentes. No se certifica la equivalencia gráfica multivista, el rendimiento real ni el build hasta ejecutarlos en la instalación del proyecto.

## Validación local
Probar la escena 3D de un sistema con varias estrellas y lunas; pausar y abrir la ficha, superficie, mirada libre y vista aérea; regresar sin perder fase. Comprobar avance/retroceso, ciclo visual, ×1 físico, reinicio, eventos alcanzables y eventos no resueltos. Repetir con mundos sincronizados, sistemas compactos y anfitriones anillados. Verificar eclipses, iluminación, planetshine, anillos y ciudades nocturnas. No se necesita reindexación del archivo: no se modifican CT-0, IndexedDB, VIDA, colonias, descubrimientos, datos científicos, terreno, Workers ni cachés de generación.
