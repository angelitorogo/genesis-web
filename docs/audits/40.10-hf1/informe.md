# GENESIS 40.10-HF1 — Panel superficial por secciones y sistema de controles unificado

Base: 40.10. Cambios circunscritos a la plantilla y estilos de ScientificBodyPreview. Se añade una prueba al spec existente, sin cambiar TypeScript de producción.

## Diseño
- Desplegables nativos independientes: navegación (abierta inicialmente), orientación y cielo, reloj y calendario, entorno e infraestructura (si hay datos o controles disponibles), información y diagnósticos, datos del paisaje o de la colonia.
- Nombre real del cuerpo en cabecera, con descripción anterior accesible en el atributo title.
- Resumen de velocidad y pausa del reloj en su cabecera, sin mutar el estado.
- Tamaño común de controles 44 px mínimo, tipografía 0,78 rem; filas de dos columnas alineadas; textos de lectura 0,82 rem, etiquetas 0,75 rem, notas 0,73 rem. Texto largo puede aumentar altura sin recorte. Neutralización local de la antigua regla flex de 150 px en móvil.
- Barra de desplazamiento azul grisáceo, fina, con fallback WebKit y foco visible. Sin modificar cuadrícula del visor ni el canvas.
- Plegar una sección no modifica los estados de la brújula, etiquetas, reloj, calendario ni seguimiento. El calendario conserva su comportamiento anterior: si está calculando, plegar la sección no cancela; el control de cancelación/cierre existente sigue disponible.

## Validación efectuada
- Comparación contra el ZIP 40.10: se conservan todos los manejadores, condiciones, test IDs, bindings de controles, y el contenido fuera del panel. El TS de producción no cambia. Estilos nuevos añadidos a la versión exacta 40.10.
- Auditoría existente `audit-sky-orientation-4010.cjs`: 513 comprobaciones superadas.
- Prueba de diseño aislado en Chromium con CSS real y HTML representativo (no Angular): 60 comprobaciones en 1440×900, 768×1024, 390×844 y 320×700. 38 controles por resolución, todos de 44 px de altura y 12,48 px de fuente con raíz de 16 px. Sin desbordamiento horizontal; el canvas conserva su rectángulo al plegar o desplegar. Apertura con teclado y scroll temático comprobados.
- Nuevo test Angular en `scientific-body-preview.spec.ts`: pendiente de ejecutar en el proyecto con dependencias instaladas. Sintaxis TS del spec comprobada mediante transpileModule; no equivale a compilación Angular ni Vitest.

No se modifica el modelo astronómico, la geometría, los datos persistentes o los cálculos del calendario. No requiere reindexación.
