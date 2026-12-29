# GENESIS 40.10 — Brújula geográfica, identificación celeste y trayectorias

Base: 40.9-HF1, reconstruida desde el ZIP de fase 40 y los incrementales aplicados en orden. Los archivos reemplazados se compararon con su última entrega: TS principal de 40.9-HF1, plantilla y estilos de 40.9, motor superficial de LUNARVIS.1-HF5 y su spec de la base (no modificado por incrementales posteriores). No se cambian datos persistentes, geometría, materiales, cámara, ni reloj.

## Alcance
- Brújula y coordenadas de la cámara relativas al marco geográfico de 40.2; singularidades polares y direcciones verticales no se resuelven artificialmente.
- Etiquetas, selección por clic en etiqueta o proximidad al centro visible y selector lateral. Los nombres se limitan a identidades del modelo y catálogo confirmados; centros publicados solo cuando la capa está activada. Máximo 12 etiquetas, prioridad de selección, reducción de superposición. La vista del cielo no se reconstruye.
- Distancia y diámetro angular de referencia, detalles de 40.2/40.5, fracciones de fase geométricas por fuente luminosa confirmada. La distancia física de una megaestación reconstruida no se certifica.
- Centrado y seguimiento reutilizan controles existentes; se permite seguimiento continuo de planetas lejanos. Movimiento manual cancela el seguimiento existente. Las fichas planetarias y lunares usan los mapeos públicos y se abren en otra pestaña; para una estrella se enlaza al sistema científico, no existe aquí una ruta individual. Megaestaciones sin ruta de ficha individual.
- Trayectoria del cuerpo seleccionado, bajo demanda, hasta un período de rotación o intervalo menor para respetar el presupuesto de 97 muestras y evitar submuestreo de órbitas rápidas. Reutiliza el cálculo orbital y de giro de 40.9. Muestras físicas en el marco fijo del observador, proyección óptica de cámara independiente. No realiza una búsqueda por fotograma. No se inventan órbitas para megaestaciones ni rotaciones faltantes. Se invalida si cambia la ubicación.

## Validación efectuada
Auditoría específica CPU/sintaxis/contratos y auditoría 40.9. No se dispone de las dependencias completas del proyecto; la comprobación global tsc no terminó en el límite de ejecución. Pendientes Angular, Vitest y validación WebGL. Las etiquetas usan una aproximación por centro, horizonte y discos cercanos, no lectura de profundidad por píxel (nubes, anillos y oclusión de edificios pueden producir diferencias). La trayectoria es geométrica de referencia sin ocultaciones por relieve/refracción ni magnificación, no una predicción de visibilidad exacta. La búsqueda acotada se ejecuta en el hilo principal al solicitarla, no en un Worker. El muestreo no garantiza resolver contactos rápidos. El modo físico se conserva como referencia incluso en ritmo de exploración.

## Pruebas específicas
`node scripts/audit-sky-orientation-4010.cjs`
`npx ng test --watch=false --include="src/app/presentation/scientific-body-preview/sky-orientation-4010.spec.ts" --include="src/app/presentation/scientific-body-preview/scientific-body-preview.spec.ts" --include="src/app/presentation/scientific-body-preview/scientific-body-preview-surface-hf2-return.spec.ts" --include="src/app/presentation/infrastructure/colsurf-n1-local-night.spec.ts"`
