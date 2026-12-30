# GENESIS 40.13-HF5 — Controles de ficha y acceso polar

Base: 40.13-HF4, reconstruida desde 40.11-HF1-BASE + UI.1 + 40.12 + 40.12-HF1 + 40.13 y sus incrementales HF1/HF2/HF3/HF3R1/HF4. No incorpora 40.14.

## Diagnóstico
La ficha limitaba `root.rotation.x` a ±1,15 rad (±65,89°) y rotaba alrededor de ejes Euler fijos, aunque el encuadre diurno podía orientar la cámara en cualquier dirección. La rueda utilizaba un paso idéntico para cualquier delta, incluido cero, y pasos de aproximación/alejamiento no exactamente recíprocos.

## Cambios
- Rotación de planetas y lunas en la ficha normal y selector geográfico mediante un cuaternión incremental relativo a los ejes derecha/arriba de la cámara; sin límite polar ni acumulación de errores de normalización. Sensibilidad uniforme de 0,0075 rad/píxel CSS. Flechas en los mismos ejes, paso 0,10 rad.
- Se mantiene la transformación de presentación del root (no se cambian pivotes físicos, posiciones orbitales, spin local ni reloj); cámara y encuadre no se modifican al arrastrar.
- Rueda proporcional a su delta: 100 píxeles / 3 líneas / una página = un paso de 1,10. Deltas pequeños se acumulan proporcionalmente; eventos anómalos limitados a cuatro pasos. Delta cero no altera el zoom. Teclado usa 1,10 y su inversa; límites de distancia de ficha y encuadre de megaestaciones intactos.
- Un único puntero activo en la ficha planetaria/lunar; captura del botón principal y liberación al perder foco, cambiar visibilidad o destruir escena. No se añade gesto de pellizco a la ficha orbital. Se mantienen los gestos y la cámara de exploración superficial.
- Vista inicial y restablecimiento diurno, rotación y zoom históricos de cuerpos menores, retorno de exploración y animación independiente de la ficha conservados.
- Sin cambios en shaders, fondo galáctico, auroras, iluminación, eclipses, IndexedDB, geometría o generación científica.

## Comprobaciones ejecutadas
- `node scripts/audit-fiche-zoom-407-hf2.cjs`: 30.490 comprobaciones (métodos de producción extraídos, matemáticas y dobles de cámara). Incluye acceso a ambos polos para 0°, 23,44°, 90°, 135° y 180°, diferentes orientaciones de cámara, selector activo/inactivo, teclado/rueda, límites y captura de puntero.
- `tsc --strict --noEmit --target es2022 --module commonjs src/app/presentation/scientific-body-preview/fiche-controls-4013-hf5.ts`: sin diagnósticos.
- `node scripts/verify-architecture.mjs`: PASS, 1.545 archivos TypeScript de producción.
- Pendiente Vitest con Three.js real y aplicación Angular, comprobación visual en navegador y dispositivos táctiles. La auditoría CPU no certifica el renderizado ni el comportamiento de dispositivos de entrada reales.
