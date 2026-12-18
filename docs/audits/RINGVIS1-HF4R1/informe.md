# GENESIS RINGVIS.1-HF4R1 — Restauración de oscuridad durante eclipses totales

Base: archivos de producción de RINGVIS.1-HF4 verificados contra el ZIP incremental entregado. No se inicia 39.9 en este parche.

## Reproducción CPU

- Fuente con transmisión externa explícita cero: HF4 dejaba el disco visible porque consultaba `optical.transmission` en vez de `transmission` (el límite combinado con la transmisión externa). HF4R1 devuelve disco oculto; los halos ya utilizaban la transmisión combinada.
- Anfitrión con radio angular físico 0,01 rad, visual 0,16 rad, fuente a separación 0,1 rad: transmisión física 1, óptica 0. HF4 entregaba ganancia directa 1; HF4R1 entrega 0, también en la transmisión difusa y el atlas de iluminación aérea. Se conservan ambos cálculos de HF14 como diagnóstico.
- En el mismo caso, la aproximación de Lambert con la amplificación de HF11R5 entregaba ganancia de reflexión visual 0,012403807362341404; la corrección por ocultación del anfitrión entrega 0 en ambas luces de planetshine. No modifica la iluminación del propio anfitrión ni el resultado físico de Lambert publicado.

## Decisión de presentación

Se utiliza la menor transmisión de los eclipses físico y visual reconciliado para la iluminación local, no su producto. Se conserva la transmisión anular física una sola vez. No se modifica la proyección HOSTVIS corregida ni se aplica dos veces la transparencia de los anillos al disco. Se mantiene la independencia del horizonte y el tratamiento de los eclipses parciales. La contribución visual amplificada de planetshine se limita por la cobertura del anfitrión por fuente; no se apaga por una ocultación de una luna hermana ni por el horizonte de cámara. Las otras estrellas conservan su contribución. La amplificación se vuelve a calcular solo si hay cobertura por el anfitrión y reflexión visual positiva.

Se conserva el relleno instrumental mínimo ya aprobado (hemisferio 0,0025 y lámpara 0,0015), las luces artificiales y cualquier reflexión orbital independiente existente: oscuridad natural de la fuente eclipsada, no apagado forzado de todos los emisores de la escena. El radio visual sigue siendo el conservador de HF4 para cuerpos achatados; no se modifica geometría, materiales de anillos, escalas, GASVIS, STARVIS, mecánica orbital o propiedades persistidas.

## Validación

- Auditor `audit-ringvis1-hf4.mjs`: 8.842 comprobaciones CPU, incluidos transmisión externa, caso físico/visual discordante, secuencia de 241 instantes en ambos sentidos, planetshine y fuentes independientes. Se cambia la expectativa anterior de mantener luz directa en una totalidad visual, que contradice la nueva especificación. Los tests HF13 y HF15R1 comunicados por el usuario permanecen idénticos a los de la base; no se modifican sus aserciones.
- HF13: 38.871; HF14: 9.653; HF15R1: 2.136; HF16, HF16R2, HF11R4 y N1R1: aprobados en sus auditores CPU/estáticos y dobles de renderizador cuando corresponde.
- RINGVIS.1: 690.085; HF2: 222.236; HF3: 9.724 comprobaciones CPU.
- TypeScript estricto 5.8.3 del núcleo óptico: correcto. Transpilación sintáctica de los tres TS modificados: correcta. Arquitectura: aprobada tras recrear únicamente en el entorno local el directorio vacío `src/app/observation`, ausente en la base ZIP. No se entrega ese ajuste.
- Pendiente: ejecutar Angular/Vitest con Three.js real, build, E2E y reproducir visualmente el caso del usuario. No hay node_modules del proyecto en el entorno de trabajo. Se añade una prueba de integración con consumidor de iluminación real y las luces de planetshine, sin incrementar timeouts.
