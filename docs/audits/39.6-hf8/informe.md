# GENESIS 39.6-HF8 — Corrección efectiva del color de las playas

## Causa comprobada en el código
HF7 mezclaba arena únicamente en el color de vértice, un multiplicador del mapa cromático orbital. Esto no sustituye el albedo turquesa. Además, su intervalo seco de -0,34 a 0 unidades del atlas omitía incluso el primer texel terrestre, cuyo centro suele estar en -0,5. El material definitivo se crea en `colvis3-native-terrain-t7i.ts` y sustituye al material inicial del parche.

## Corrección
- Retirada exclusivamente de las dos tintas y la mezcla de vértices añadidas por HF7; se conserva el tratamiento original de HF6.
- Nuevo atributo visual de dos componentes: distancia litoral firmada del atlas existente y elegibilidad. Se interpola en el fragmento; no se modifica ninguna posición, índice, normal, UV o clasificación del agua.
- Cobertura máxima hasta 0,85 unidades del atlas hacia tierra, transición hasta 2,15 unidades. No son metros. Se respeta el borde exterior del parche con una transición. Se conserva textura mineral mediante una modulación escalar acotada; el color de arena sustituye el albedo en vez de multiplicar el color azul. Arena húmeda junto al contacto y seca hacia tierra. La pendiente es un proxy normalizado, no un ángulo físico.
- Se excluyen hielo, volcanismo dominante, pendientes pronunciadas, cauces y áreas construidas mediante máscaras existentes. El material definitivo conserva su prueba de profundidad del lecho, y la arena se aplica antes de la cobertura nival HF6 y de la iluminación. No se modifica la malla de agua, ni sus reflejos, ni el color del mar. Se aplica a exploración libre y superficies coloniales que emplean el parche nativo acuático; no altera las texturas orbitales globales.
- La apariencia es una reconstrucción visual, no una confirmación geológica de depósitos arenosos.

## Validación efectuada
- 3020 comprobaciones aisladas en Node: continuidad, cobertura del primer texel seco, exclusiones, límites y composición simulada de los hooks de material; transpilación sintáctica de los cuatro TypeScript incluidos.
- Auditoría de arquitectura sobre la reconstrucción de la base 39.6 y los ZIP HF1–HF7 más este cambio: correcta (1453 archivos de producción). La carpeta vacía observation se restauró solamente en la extracción de trabajo.
- Revisión del diff frente a HF6 del parche y frente a HF5 del material definitivo: cambios limitados a atributos ópticos y sus hooks. Las operaciones de posiciones, normales, índices, UV, contacto, agua y nieve se mantienen.
- Se incluye un archivo Vitest con pruebas matemáticas y composición del shader real de Three.js. No se han ejecutado Vitest, Angular, build, ni WebGL en este entorno. No se ha reproducido la escena del usuario. La anchura y el color necesitan confirmación visual.
