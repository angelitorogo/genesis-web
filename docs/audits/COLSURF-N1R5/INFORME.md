# GENESIS COLSURF.N1R5 — Reloj astronómico colonial de 30 segundos

## Incidencia
N1R3/R4 impusieron un mínimo de 180 segundos por vuelta y limitaron la velocidad a un máximo de 1/24 días simulados por segundo, por lo que un planeta de rotación muy lenta podía superar los 300 segundos por vuelta. A su vez el reloj de renderizado recortaba todos los fotogramas a 0,1 s simulados, ralentizando más el cielo a baja tasa de FPS.

## Corrección integral (solo representación colonial)
- Cada planeta **con período de rotación físico definido** completa **una vuelta de presentación del cielo cada 30 segundos reales**. No se modifica el período físico del modelo.
- El avance de **días simulados**, que gobierna los cuerpos lunares y el giro de la colonia, es el mismo: `rotationPeriodDays/30` por segundo real.
- El reloj de inspección acumula tiempos desde el `requestAnimationFrame`, sin recortarlos al límite de 0,1 s propio del visor orbital. Usa el tiempo absoluto acumulado respecto a la época de entrada para evitar errores por integración sobre fotogramas.
- La rama de actualización durante la inspección se ejecuta directamente incluso con `autoRotate=false`; la cámara sigue a la colonia y conserva controles.
- Se conserva el encuadre, la etapa de limpieza y reconciliación de fase al salir.
- La animación orbital fuera de la inspección no cambia.
- Se emite `console.debug('[GENESIS COLSURF.N1R5] Reloj colonial', {...})` al entrar y cada cinco segundos de animación con indicador de tiempo, fase, soles, lunas y contexto nocturno.
- Para cuerpos **sin período de rotación físico** no se inventa una duración del día; se conserva el fallback existente y su limitación queda explícita.

## Pruebas incluidas
- Pureza de la transformación de segundos reales a tiempo físico.
- Cuartos de ciclo (7,5 s), media vuelta (15 s) y ciclo completo (30 s).
- Planetas de rotaciones físicas variadas: 4, 24, 318,913 y 2.400 horas.
- Unificación de reloj para luna y rotación.
- Coherencia al generar la misma fase desde pasos de distinta duración.
- Secuencia día/crepúsculo/noche/día y estrellas visibles de noche.
- Auditorías estructurales heredadas actualizadas al contrato N1R5.

## Verificado en el entorno de elaboración
- GENESIS COLSURF.3/.4/.6R1/.6G/.6H/.6I/.6J-HF1–HF4R1, N1/N1R1/N1R2: sin fallos en auditorías estáticas.
- N1R3: 14/14, N1R4: 17/17, N1R5: 22/22.
- Arquitectura: 6 capas, 1321 archivos TypeScript de producción verificados.
- TypeScript: transpilación sintáctica de archivos afectados.

## Pendiente
Pruebas Angular/Vitest, build y verificación de la animación real en WebGL en el repositorio del usuario (entorno de elaboración sin dependencias completas).
