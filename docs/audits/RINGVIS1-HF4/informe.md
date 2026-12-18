# GENESIS RINGVIS.1-HF4 — visibilidad estelar y transmisión anular

## Base y alcance
Reconstrucción de la base `genesis-39.6-BASE.zip` aplicando los incrementales 39.6, HF1–HF9 (incluido HF8-HF1), 39.8, RINGVIS.1–HF3, GASVIS.1–HF3-HF1 y ORBVIS.2-HF1-HF1 en orden. No se reaplican los incrementales en el ZIP de entrega. No se han modificado los generadores científicos, materiales de anillos, modelos de atmósfera, órbitas ni escalas aprobadas.

## Incidencia reproducida en CPU
HF14 utilizaba el ángulo solicitado por la magnificación HF11R2, pero HOSTVIS limitaba ese ángulo para que el volumen de los anillos completos no atravesara el ojo ni los planos de recorte. Una fuente separada 0,35 radianes del anfitrión, con radio angular de estrella 0,01, anfitrión solicitado de 0,7 y anillos de radio 5, quedaba en totalidad matemática aunque el sólido realmente proyectado subtendía menos de 0,2 radianes. Esta discrepancia se reproduce con las funciones de producción. No se dispone de las efemérides concretas de las capturas ni de WebGL para confirmar que sea la única causa de esa incidencia.

## Integración
- Se resuelve la misma proyección del anfitrión antes de HF14 y se reutiliza al colocar la malla. Para planetas oblatos se emplea el radio sólido inscrito, no el radio de sus anillos, para impedir falsos eclipses totales. La silueta no circular exacta y los contactos parciales gráficos los resuelve el compositor existente.
- `hf4OpticalStarState` recalcula la visibilidad cada actualización: el disco solo se suprime por totalidad óptica o por la condición geométrica heredada cuando no hay terreno nativo. El relieve, las mallas opacas y los anillos mantienen sus pases de profundidad y transparencia. No se fuerza la visibilidad a través de un sólido.
- El perfil radial RGBA de RINGVIS.1 se comparte mediante su caché. Se interpola el canal de densidad óptica con el mismo convenio de centros de texel y la función de transmisión de RINGVIS.1. Las separaciones no contienen material. La composición alfa ya existente aplica la atenuación visual del anillo una sola vez; no se multiplica de nuevo el disco, halo o destellos por la transmisión de CPU.
- Se calculan trayectorias finitas por estrella, en radios del anfitrión, y se consultan 48 muestras de área proyectada cuando la fotosfera tiene extensión angular. La contribución física anular es reconstruida, no una propiedad científica medida. La integración física y la visual usan geometrías distintas. Se condiciona el muestreo físico a rayos no bloqueados por sólidos y, para iluminación directa en contactos, por el perfil de relieve. Se conserva el tratamiento de iluminación anterior para fuentes sin calibración o fixtures sin geometría real.
- Se añaden los resultados al diagnóstico existente, con transmisión visual y física anular diferenciadas, región, densidad central, transmisión atmosférica, estado de envío del disco y opacidad del halo antes de composición. La consulta visual de 48 muestras se ejecuta al pedir el diagnóstico (panel de 4 Hz), no en cada fotograma.
- Se mantiene la reflexión del anfitrión a partir de sus luces independientes, la infraestructura, la niebla y el horizonte nativo. No se añaden mallas, texturas, dependencias, Workers, scripts PowerShell ni nuevos pases.

## Pruebas ejecutadas
- `audit-ringvis1-hf4.mjs`: 7.262 comprobaciones. Tiempo de 1.000 consultas de disco CPU: 24,1 y 41,6 ms en dos ejecuciones Node 22.16.0; no incluye GPU, resto de escena ni mide FPS.
- RINGVIS.1: 690.085; HF2: 222.236; HF3: 9.724.
- HF14: 9.653; HF16: 2.449 y 737 comprobaciones adicionales de HF15; HF16R2: 1.856; HF13: 38.871; HF11R4: 65.552; HF15R1: 2.136; HF3: 22; HF4: 27; HF5: 23; N1R1: 18 (según auditor respectivo, mezclan pruebas numéricas, estáticas y dobles de renderizador).
- ORBVIS.1R8: 757; GASVIS.1-HF3: 388; 39.8: 20 (incluye Worker Node); auditor ambiental: 232.054 finales.
- TypeScript estricto 5.8.3: módulos matemáticos HF14 y HF4 sin errores. Transpilación sintáctica de los dos consumidores y spec nuevo sin errores. El proyecto pide TS 6.0.2; no se certifica el typecheck de toda la aplicación.
- Arquitectura: 6 capas, 1.472 archivos TS verificados. El ZIP base no conservaba el directorio vacío `src/app/observation`, recreado solo en el entorno de auditoría.
- El nuevo spec incluye un caso con el consumidor `attachColsurfN1LocalNight`, además de pruebas de intersección, secuencia reversible, muestreo finito y separación física/óptica. Se incluye para Angular/Vitest pero no se ha ejecutado aquí.

## Auditores históricos
Se han actualizado nueve auditores existentes en sus comprobaciones estáticas del nuevo cableado. Cinco ya fallaban en la base reconstruida anterior a HF4 (HF14, HF11R4, HF15R1, HF4, HF5): referencias antiguas al consumidor de iluminación, importación de profundidad orbital ausente en los dobles, huella estelar o navegación actualizadas. Se han contrastado con producción y corregido esos contratos; las comprobaciones numéricas originales permanecen. Los dos dobles de compositor cargan el módulo de profundidad orbital real y sus casos sin raíces orbitales ejercitan la rama sin pase adicional. No se simula una prueba de píxeles.

## Límites / pendientes
- No se ha podido ejecutar Angular, Vitest real, Three.js, build ni E2E: no están instaladas las dependencias del repositorio (Angular, Three.js, Dexie, tslib, etc.). El typecheck completo intentado falla por dependencias ausentes; no se declara correcto.
- El cálculo de transmisión CPU usa el nivel base del perfil, mientras la imagen usa mipmaps de GPU. La silueta oblatada exacta se conserva en WebGL; el eclipse óptico numérico es conservador. La trayectoria exactamente coplanar con un anillo infinitamente fino se marca como paralela, sin inventar espesor ni opacidad. Las transmisiones con muestreo finito son aproximadas y no son fotometría observada.
- Los anillos naturales existentes son reconstrucciones visuales exclusivamente de planetas de envoltura profunda (la fase 25.9 no genera anillos rocosos). El nuevo cálculo anular físico se conecta al anfitrión de la luna cuando hay una representación de anillos y fuente calibrada; no crea anillos nuevos ni modifica la ciencia de mundos rocosos.
- Pendiente validar un ciclo completo en el planeta de las capturas, en avance y retroceso, cambios de altitud, vistas aérea y 360°, superficies con atmósfera, colonias, eclipses parciales, sistemas binarios/triples y FPS en el navegador. El estado de envío del disco no equivale a visibilidad de píxeles; el panel lo indica expresamente.

