# GENESIS 40.7-HF2 — Conservación del encuadre orbital al ampliar la selección superficial

Base: 40.7 + 40.7-HF1. El archivo de producción modificado coincide con el de 40.7 antes del cambio (HF1 no lo modifica).

## Diagnóstico
`onWheel` y los atajos +/= y -/_ ajustaban `cameraDistance` y llamaban siempre a `applyCameraDistance`. Desde 40.7, `previewStellarSources` usa la orientación de `root` y el instante común para proyectar las fuentes. El encuadre diurno T7s se recalculaba al ampliar, con lo que podía contrarrestar el giro manual y mostrar otra cara.

## Corrección
Durante `surfacePickMode39`, el nuevo método común `zoomOrbitalCamera407HF2` escala radialmente la posición de la cámara orbital (su objetivo es el origen), sin volver a orientar el cuerpo ni la cámara. Conserva quaternion, up, objetivo, marcador, límites y factores anteriores. Actualiza la matriz de cámara tras el desplazamiento. No consulta las fuentes de luz. Fuera del selector se conserva el encuadre T7s histórico. Home y los ajustes iniciales conservan el reencuadre explícito. No cambia el zoom de paisajes, ni el reloj, ni las posiciones científicas, ni los datos persistidos.

## Validación
- `node scripts/audit-fiche-zoom-407-hf2.cjs`: 13.234 comprobaciones CPU con métodos reales extraídos y dobles, varios ejes, planetas/lunas, rueda/teclado, límites y encuadre normal.
- `node scripts/auditar-genesis-38bis-t7s-reparacion.spec.cjs`: 43 comprobaciones.
- `node scripts/audit-sky-407.cjs`: 32.636 comprobaciones, incluye 64 específicas de HF1.
- `node scripts/verify-architecture.mjs`: PASS (1.528 archivos TS de producción).
- Nuevo spec Vitest con Three.js real y sin WebGL; pendiente de ejecutar en instalación con dependencias. Se verificó su transpilación sintáctica junto al componente. No se certifica el build de Angular ni la vista gráfica en este entorno.

## Aceptación manual
En ficha de planeta y luna: activar Explorar superficie, arrastrar a otra cara, ampliar/reducir con rueda y teclado, comprobar que el punto sigue en la misma cara. Abrir/cerrar un paisaje y repetir. Home debe permitir restablecer el encuadre. Confirmar que los acontecimientos de HF1 siguen funcionando.
